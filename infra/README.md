# Lightstorm infra

AWS CDK static site: private S3, CloudFront OAC, ACM in `us-east-1`, Route 53 aliases.

Adapted from `jmonaco/ad-rev` (reference only). Differences:

| Item | ad-rev | Lightstorm |
|------|--------|------------|
| Stack id | `MortgageCalculatorSite` | `LightstormSite` |
| Asset path | `../dist` | `../build/prod` |
| SPA 403/404 → `index.html` | yes | **no** (hash SPA; never swallow ads.txt / robots.txt / sitemap.xml / GSC files) |
| Apex vs www | apex→www when `domainName` is `www.*` | apex-first; `includeWww` adds www SAN + **www→apex** |
| Cache | Vite `/assets/` | webpack `/assets/` and `/modules/` |

## Owner deploy (agents must not production-deploy)

Prerequisites: Node 24, `npm run build` at the repo root (grunt writes `build/prod/`), AWS credentials for the deploy account.

CloudFront-only (no custom domain yet):

```bash
cd infra
npm ci
npx cdk deploy
```

After Jacob creates a Route 53 hosted zone for `lightstorm.app` and points Squarespace nameservers at it:

```bash
cd infra
npx cdk deploy -c domainName=lightstorm.app -c hostedZoneName=lightstorm.app -c hostedZoneId=ZXXXXXXXXXXXX -c includeWww=true
```

`.app` is HSTS-preloaded. Omit www from the cert and `https://www.lightstorm.app` hard-fails.

## Owner blockers

1. Route 53 public hosted zone for `lightstorm.app`.
2. Squarespace Domains: NS → that zone.
3. Manual `cdk deploy` with Jacob’s AWS credentials.
4. ACM DNS validation; apex + www on CloudFront.
