#!/usr/bin/env node
import "source-map-support/register";
import * as cdk from "aws-cdk-lib";
import { StaticSiteStack } from "../lib/static-site-stack";

const app = new cdk.App();

const domainName = app.node.tryGetContext("domainName") as string | undefined;
const hostedZoneId = app.node.tryGetContext("hostedZoneId") as
    | string
    | undefined;
const hostedZoneName = app.node.tryGetContext("hostedZoneName") as
    | string
    | undefined;
const includeWwwContext = app.node.tryGetContext("includeWww");
const includeWww =
    includeWwwContext === undefined ||
    includeWwwContext === "" ||
    includeWwwContext === true ||
    includeWwwContext === "true";

new StaticSiteStack(app, "LightstormSite", {
    env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        // Always us-east-1: CloudFront custom-domain ACM certs must be there.
        region: "us-east-1",
    },
    description: "Lightstorm static site (S3 + CloudFront OAC)",
    domainName: domainName || undefined,
    hostedZoneId: hostedZoneId || undefined,
    hostedZoneName: hostedZoneName || undefined,
    includeWww,
});
