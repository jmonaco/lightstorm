# Lightstorm — project context

**Owner:** Jacob Monaco  
**Last updated:** 19 Dec 2026 (America/Los_Angeles)  
**Product decision:** **Option A — full fork** of [GCHQ CyberChef](https://github.com/gchq/CyberChef). Not a new Vite/React app. Not Option B.

## Production URL

- Canonical: `https://lightstorm.app/` (Google `.app`, HSTS-preloaded)
- Apex-first. Do not redirect apex → www.
- `www.lightstorm.app`: include on the ACM certificate and redirect **www → apex**. Until Route 53 + Squarespace NS + ACM are live, `https://www` will **hard-fail** in browsers.
- `lightstorm.com` is taken; not a launch dependency.
- Agents must **not** production-deploy. Jacob deploys with his AWS credentials.

## Upstream pin (production baseline)

Recorded and confirmed **on this fork** (`jmonaco/lightstorm`):

| Field | Value |
|-------|--------|
| Tag | `v11.7.0` (annotated; present on this fork) |
| Commit | `2380912b8dc8bff57db7bee5826f03ce1ea9cbba` (“Bump version to v11.7.0 (#3000)”) |
| Tag object | `de20b73014936b8ce2c2f1f164e1450f4d11c15b` → that commit |
| engines | Node `>=24 <27` (`.nvmrc` is `24`) |
| Dev | `npm start` → `grunt dev` |
| Prod | `npm run build` → `grunt prod` → `build/prod/` |
| Bundler | Keep grunt + webpack in month one. Do not rewrite. |

Confirm locally:

```bash
git rev-parse 'v11.7.0^{commit}'
# 2380912b8dc8bff57db7bee5826f03ce1ea9cbba
```

The fork’s `master` at first Lightstorm session was **ahead** of this pin (commits after v11.7.0 on upstream `master`). Do **not** blindly track `master`/`main`. Review each upstream release before moving the pin. Next pin bump is an explicit decision, not automatic.

## Brand

- Public product name: **Lightstorm** only.
- Do not use “CyberChef”, GCHQ, chef, or kitchen in the product title, logo, `og:site_name`, or ads positioning.
- Footer: unofficial fork, Apache-2.0 + Crown attribution, link to the official build: `https://gchq.github.io/CyberChef/`.
- Brand tokens live in **one** file: `src/web/config/lightstormBrand.json` (`LIGHTSTORM_*` keys) so a rename is possible.
- No mortgage / homeloanmonthly links. No film/VFX or Flash-Player visual tropes.

## Layout

```
src/                      # upstream; Lightstorm chrome on the web UI
tests/                    # keep upstream; Lightstorm fixtures over time
build/prod/               # grunt production output → S3 sync source
infra/                    # CDK static site (ad-rev shape, stack id LightstormSite)
lightstorm-overlay/       # ads.txt, robots.txt, legal HTML → copied into build/prod
docs/
  project-context.md      # this file
  lightstorm-project-brief.md
```

## Overlay and routing

CyberChef/Lightstorm workbench is a **hash SPA** at `/` (`#recipe=…&input=…`). Recipe data is not a server path.

`lightstorm-overlay/` is copied into `build/prod/` after the grunt webpack build. These must be **real objects** (never SPA HTML fallback):

- `/ads.txt`
- `/robots.txt`
- `/sitemap.xml`
- `/privacy.html`, `/about.html`, `/contact.html`, `/terms.html`
- Google Search Console HTML verification files (drop into the overlay when issued)
- `/.well-known/*`

The CDK stack does **not** map CloudFront 403/404 → `index.html`. Hash routing does not need that rewrite; that pattern is what swallowed `ads.txt` on ad-rev.

Future tools: paths on the apex (`https://lightstorm.app/<tool>/`), not subdomains. Each tool needs its own objects (or a prefix behavior). Workbench stays at `/`.

## Privacy

- No Lightstorm server that reads bake payloads. Do not add bake/recipe logging.
- Disclose network-egress operations in privacy copy (and they already appear in the download modal):
  1. HTTP Request
  2. DNS over HTTPS (Google or Cloudflare)
  3. Show on map (map tiles)
- Do not ship GCHQ’s Google Analytics snippet (`src/web/static/ga.html`). Analytics: none until ads require it.

## Deploy (owner only)

Shape copied from `jmonaco/ad-rev` `infra/` (read-only snapshot), adapted:

- Private S3 + CloudFront OAC + ACM (us-east-1) + Route 53 aliases
- Stack id: `LightstormSite` (not `MortgageCalculatorSite`)
- `BucketDeployment` source: `../build/prod` (not `../dist`)
- Context when the hosted zone exists: `domainName=lightstorm.app` `hostedZoneName=lightstorm.app` `hostedZoneId=<zone>` (apex-first; `includeWww=true` adds www SAN + www→apex)

### Owner blockers (agents cannot finish production URL)

1. Route 53 public hosted zone for `lightstorm.app` (likely account `322623369756`, `us-east-1`, unless isolated).
2. Squarespace Domains: point nameservers at that zone **after** it exists.
3. Manual `cdk deploy` from `infra/` with Jacob’s AWS credentials (agents are read-only on AWS).
4. ACM DNS validation in that zone; apex + www on CloudFront.

Do not wait on DNS to skip local fork work. First functional check may use the CloudFront default hostname.

## License

- Retain `LICENSE` (Apache-2.0) and `NOTICE` (Crown Copyright + Lightstorm).
- Mark modified source files (Apache §4).
- No trademark license for “CyberChef” or GCHQ names as the product brand.

## Related

- Full brief: `docs/lightstorm-project-brief.md`
- Ad-rev is **reference only**, not this app. Do not modify `jmonaco/ad-rev`.
