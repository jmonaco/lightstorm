# Post-deploy checklist (owner)

**For:** Jacob Monaco after a successful `cdk deploy LightstormSite`  
**Canonical URL:** `https://lightstorm.app/`  
**Agents must not production-deploy.** Use your AWS credentials on your laptop, not the Cloud Agent read-only role.

This checklist assumes DNS is already on Route 53 and the stack was deployed with domain context (see deploy commands below). For full go-live context (hosted zone, Squarespace NS, DNSSEC), see the Project **lightstorm.app go-live** runbook in the Lightstorm Project store (`docs/lightstorm-app-golive.md`); this repo’s [`docs/project-context.md`](project-context.md) has the same deploy shape and owner blockers.

## 1. Confirm CDK deploy finished

- CDK exited without rollback; CloudFront distribution status is **Deployed**.
- ACM certificate for `lightstorm.app` (+ `www` if `includeWww=true`) shows **Issued** in `us-east-1`.
- No unexpected changeset items (wrong bucket, wrong aliases).

Deploy commands (from repo root on `master`, with `ZONE_ID` set):

```bash
git pull origin master
npm ci
npm run build
test -f build/prod/index.html && test -f build/prod/ads.txt

cd infra
npm ci
npx cdk deploy LightstormSite \
  -c domainName=lightstorm.app \
  -c hostedZoneName=lightstorm.app \
  -c hostedZoneId="$ZONE_ID" \
  -c includeWww=true
```

## 2. Run HTTP smoke checks

Pick one:

1. **GitHub Actions:** repo → Actions → **Production smoke** → **Run workflow** (`.github/workflows/prod-smoke.yml`).
2. **Local script** (same checks as the workflow):

   ```bash
   bash scripts/prod-smoke.sh
   ```

3. **Manual spot checks** if you prefer curl only:

   ```bash
   curl -sSI https://lightstorm.app/ | head
   curl -sSI https://www.lightstorm.app/ | head
   curl -sS https://lightstorm.app/ads.txt
   ```

The smoke suite verifies homepage title and CloudFront headers, www→apex 301, `ads.txt` publisher line, static overlay pages (not SPA shell), and Google HTML verification.

## 3. Optional browser spot check

- Open `https://lightstorm.app/` — Lightstorm workbench loads; footer shows unofficial fork / Apache-2.0 / link to official CyberChef.
- Open `https://lightstorm.app/privacy.html` — privacy copy, not the workbench shell.
- `https://www.lightstorm.app/` redirects to apex.

## 4. Search Console and AdSense (unchanged by deploy)

- **Do not remove** the Google Search Console **DNS TXT** verification record in Route 53 when updating other records.
- `ads.txt` at `https://lightstorm.app/ads.txt` should still list `google.com, pub-6893560521705321, …` after deploy (overlay copied from `lightstorm-overlay/`).
- **AdSense script / ad tags in the app are not required for this deploy** — that ships in a separate PR when you are ready for ads on the workbench.

## 5. If smoke fails

- Compare failing URL to `lightstorm-overlay/` and `build/prod/` before sync — overlay files must be real S3 objects (no SPA 403/404 fallback to `index.html`).
- Re-run `npm run build` and `cdk deploy` if the bucket content is stale.
- Check CloudFront behavior and Route 53 A/AAAA aliases point at the distribution from this stack, not Squarespace.

## Related

- [`docs/project-context.md`](project-context.md) — production URL, overlay paths, deploy context keys
- [`docs/lightstorm-project-brief.md`](lightstorm-project-brief.md) — product scope