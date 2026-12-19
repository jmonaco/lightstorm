import * as path from "node:path";
import * as cdk from "aws-cdk-lib";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as cloudfront from "aws-cdk-lib/aws-cloudfront";
import * as origins from "aws-cdk-lib/aws-cloudfront-origins";
import * as route53 from "aws-cdk-lib/aws-route53";
import * as targets from "aws-cdk-lib/aws-route53-targets";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
import { Construct } from "constructs";

export interface StaticSiteStackProps extends cdk.StackProps {
    /**
     * Apex hostname (lightstorm.app). When unset, the stack uses CloudFront only.
     * Must equal hostedZoneName; Lightstorm is apex-first (no apex→www redirect).
     */
    domainName?: string;
    /**
     * Route 53 hosted zone id. Required with hostedZoneName when domainName is set.
     */
    hostedZoneId?: string;
    /**
     * Route 53 hosted zone name (lightstorm.app). Required with hostedZoneId
     * when domainName is set.
     */
    hostedZoneName?: string;
    /**
     * Put www.<apex> on the ACM cert, CloudFront aliases, and Route 53, and
     * redirect www→apex. Required for Google .app HSTS: https://www without a
     * cert hard-fails. Default true when a custom domain is set.
     */
    includeWww?: boolean;
}

/**
 * Private S3 origin + CloudFront (OAC, HTTPS). Uploads ../build/prod at deploy time.
 *
 * The workbench is a hash SPA at /. Do not map 403/404 → index.html: that
 * swallows ads.txt, robots.txt, sitemap.xml, and GSC verification files.
 */
export class StaticSiteStack extends cdk.Stack {
    public readonly distributionDomainName: string;
    public readonly siteBucket: s3.Bucket;
    public readonly distribution: cloudfront.Distribution;

    constructor(scope: Construct, id: string, props: StaticSiteStackProps = {}) {
        super(scope, id, props);

        const { domainName, hostedZoneId, hostedZoneName } = props;
        const useCustomDomain = Boolean(domainName);
        const includeWww = props.includeWww !== false;

        if (useCustomDomain && (!hostedZoneId || !hostedZoneName)) {
            throw new Error(
                "Custom domain requires both context values: hostedZoneId and hostedZoneName " +
                    "(plus domainName). Omit domainName to deploy with the CloudFront domain alone.",
            );
        }

        this.siteBucket = new s3.Bucket(this, "SiteBucket", {
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            enforceSSL: true,
            versioned: false,
            removalPolicy: cdk.RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
        });

        let certificate: acm.ICertificate | undefined;
        let zone: route53.IHostedZone | undefined;
        let apexDomain: string | undefined;
        let wwwDomain: string | undefined;
        let cloudFrontAlternateDomains: string[] | undefined;
        let wwwRedirectFunction: cloudfront.Function | undefined;

        if (useCustomDomain && domainName && hostedZoneId && hostedZoneName) {
            zone = route53.HostedZone.fromHostedZoneAttributes(this, "HostedZone", {
                hostedZoneId,
                zoneName: hostedZoneName,
            });

            apexDomain = hostedZoneName.replace(/\.$/, "");
            if (domainName !== apexDomain) {
                throw new Error(
                    "Lightstorm is apex-first. Set domainName to the apex " +
                        `(${apexDomain}), not www. Use includeWww for the www SAN and www→apex redirect.`,
                );
            }

            wwwDomain = `www.${apexDomain}`;
            cloudFrontAlternateDomains = includeWww
                ? [apexDomain, wwwDomain]
                : [apexDomain];

            certificate = new acm.Certificate(this, "SiteCertificate", {
                domainName: apexDomain,
                subjectAlternativeNames: includeWww ? [wwwDomain] : undefined,
                validation: acm.CertificateValidation.fromDns(zone),
            });

            if (includeWww && wwwDomain) {
                const wwwHost = wwwDomain;
                const apexHost = apexDomain;
                wwwRedirectFunction = new cloudfront.Function(
                    this,
                    "WwwToApexRedirect",
                    {
                        code: cloudfront.FunctionCode.fromInline(
                            `
function handler(event) {
  var request = event.request;
  var host = request.headers.host.value;
  if (host !== "${wwwHost}") {
    return request;
  }
  var location = "https://${apexHost}" + request.uri;
  var qs = request.querystring;
  var parts = [];
  for (var key in qs) {
    if (qs[key].multiValue) {
      for (var i = 0; i < qs[key].multiValue.length; i++) {
        parts.push(key + "=" + qs[key].multiValue[i].value);
      }
    } else if (qs[key].value) {
      parts.push(key + "=" + qs[key].value);
    }
  }
  if (parts.length > 0) {
    location += "?" + parts.join("&");
  }
  return {
    statusCode: 301,
    statusDescription: "Moved Permanently",
    headers: { location: { value: location } },
  };
}
                            `.trim(),
                        ),
                    },
                );
            }
        }

        const viewerRequestAssociations = wwwRedirectFunction
            ? [
                  {
                      function: wwwRedirectFunction,
                      eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
                  },
              ]
            : undefined;

        const htmlCachePolicy = new cloudfront.CachePolicy(this, "HtmlCachePolicy", {
            comment: "Brief cache for HTML shell and overlay files",
            defaultTtl: cdk.Duration.minutes(5),
            minTtl: cdk.Duration.seconds(0),
            maxTtl: cdk.Duration.minutes(30),
            cookieBehavior: cloudfront.CacheCookieBehavior.none(),
            headerBehavior: cloudfront.CacheHeaderBehavior.none(),
            queryStringBehavior: cloudfront.CacheQueryStringBehavior.none(),
            enableAcceptEncodingGzip: true,
            enableAcceptEncodingBrotli: true,
        });

        const assetCachePolicy = new cloudfront.CachePolicy(
            this,
            "AssetCachePolicy",
            {
                comment: "Long cache for webpack files under /assets/ and /modules/",
                defaultTtl: cdk.Duration.days(30),
                minTtl: cdk.Duration.days(1),
                maxTtl: cdk.Duration.days(365),
                cookieBehavior: cloudfront.CacheCookieBehavior.none(),
                headerBehavior: cloudfront.CacheHeaderBehavior.none(),
                queryStringBehavior: cloudfront.CacheQueryStringBehavior.none(),
                enableAcceptEncodingGzip: true,
                enableAcceptEncodingBrotli: true,
            },
        );

        const origin = origins.S3BucketOrigin.withOriginAccessControl(
            this.siteBucket,
        );

        const behavior = (
            cachePolicy: cloudfront.ICachePolicy,
        ): cloudfront.BehaviorOptions => ({
            origin,
            viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
            allowedMethods: cloudfront.AllowedMethods.ALLOW_GET_HEAD_OPTIONS,
            cachedMethods: cloudfront.CachedMethods.CACHE_GET_HEAD_OPTIONS,
            compress: true,
            cachePolicy,
            functionAssociations: viewerRequestAssociations,
        });

        // Real objects — never SPA-fallback these paths. Hash SPA at / does not
        // need 403/404 → index.html (that is what served HTML for missing ads.txt).
        const overlayPaths = [
            "ads.txt",
            "robots.txt",
            "sitemap.xml",
            "privacy.html",
            "about.html",
            "contact.html",
            "terms.html",
            "googlee051f0999951d09e.html",
            ".well-known/*",
        ];

        const additionalBehaviors: Record<string, cloudfront.BehaviorOptions> = {
            "assets/*": behavior(assetCachePolicy),
            "modules/*": behavior(assetCachePolicy),
        };
        for (const overlayPath of overlayPaths) {
            additionalBehaviors[overlayPath] = behavior(htmlCachePolicy);
        }

        this.distribution = new cloudfront.Distribution(this, "Distribution", {
            comment: "Lightstorm static site",
            defaultRootObject: "index.html",
            minimumProtocolVersion: certificate
                ? cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021
                : undefined,
            httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
            priceClass: cloudfront.PriceClass.PRICE_CLASS_100,
            domainNames: cloudFrontAlternateDomains,
            certificate,
            defaultBehavior: behavior(htmlCachePolicy),
            additionalBehaviors,
            // Intentionally no errorResponses rewriting 403/404 to /index.html.
        });

        this.distributionDomainName = this.distribution.distributionDomainName;

        if (useCustomDomain && domainName && zone && apexDomain) {
            const cfAlias = route53.RecordTarget.fromAlias(
                new targets.CloudFrontTarget(this.distribution),
            );

            new route53.ARecord(this, "ApexAliasRecord", {
                zone,
                target: cfAlias,
            });
            new route53.AaaaRecord(this, "ApexAliasRecordIpv6", {
                zone,
                target: cfAlias,
            });

            if (includeWww && wwwDomain) {
                new route53.ARecord(this, "WwwAliasRecord", {
                    zone,
                    recordName: wwwDomain,
                    target: cfAlias,
                });
                new route53.AaaaRecord(this, "WwwAliasRecordIpv6", {
                    zone,
                    recordName: wwwDomain,
                    target: cfAlias,
                });
            }
        }

        const siteAssetPath = path.join(__dirname, "..", "..", "build", "prod");

        new s3deploy.BucketDeployment(this, "DeployWebsite", {
            sources: [s3deploy.Source.asset(siteAssetPath)],
            destinationBucket: this.siteBucket,
            distribution: this.distribution,
            distributionPaths: ["/*"],
            memoryLimit: 512,
        });

        new cdk.CfnOutput(this, "CloudFrontDomainName", {
            value: this.distribution.distributionDomainName,
            description:
                "HTTPS site URL host (https://<this>). Always available; use when no custom domain is set.",
        });

        new cdk.CfnOutput(this, "CloudFrontDistributionId", {
            value: this.distribution.distributionId,
            description: "CloudFront distribution id (for cache invalidation)",
        });

        new cdk.CfnOutput(this, "SiteBucketName", {
            value: this.siteBucket.bucketName,
            description: "Private S3 bucket holding build/prod/",
        });

        if (useCustomDomain && domainName) {
            new cdk.CfnOutput(this, "CustomDomainName", {
                value: domainName,
                description: "Custom domain attached to CloudFront",
            });
        }
    }
}
