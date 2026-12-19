# Lightstorm — project brief

Use this document to start a **new Cursor Project** and a **new git repository**. Do not add this product to `jmonaco/ad-rev` or to `homeloanmonthly.com`.

**Owner:** Jacob Monaco  
**Last updated:** 19 Dec 2026 (America/Los_Angeles)  
**Canonical URL:** `https://lightstorm.app/`  
**Working name:** Lightstorm  
**Product decision:** **Option A — full fork** of [GCHQ CyberChef](https://github.com/gchq/CyberChef), rebrand and host at Lightstorm. Goal: full operation/recipe/bake/magic parity with a pinned upstream version.

**Commit this file** into `jmonaco/lightstorm` as `docs/lightstorm-project-brief.md` when the repo exists. Do not rely on the Ad Revenue store path in a new Project.

---

## 1. What to create in Cursor

1. New **Project** named **Lightstorm** (not Ad Revenue / ad-rev).
2. **GitHub repo from upstream:** fork **`gchq/CyberChef`** → **`jmonaco/lightstorm`** (keep history). Do **not** create an empty repo or a new Vite/React app.
3. **Cloud Agent environment:** Node **24** (CyberChef engines: `>=24 <27`). Enough memory for `grunt` prod builds. Not the ad-rev Vite/Node 22 environment as-is.
4. First Project message: paste **this entire brief** + **§12 Kickoff prompt** (after fork exists).
5. Grant the Lightstorm Project **read access** to **`jmonaco/ad-rev`** for CDK reference, **or** copy `infra/` into the Lightstorm repo once.

Do **not** reuse the mortgage calculator CloudFront distribution, AdSense site row, Search Console property, or `VITE_*` values.

| Repo visibility | Notes |
|-----------------|--------|
| **Public** | Recommended for trust (users paste secrets into the workbench). |
| **Private** | Allowed under Apache-2.0; still keep LICENSE/NOTICE and attribution in the shipped site. |

---

## 2. Product

Lightstorm is a **neutral multi-tool hub** whose first surface is a **rebranded CyberChef workbench** at the apex (hash-based app; see §6).

- Input/output, recipes, bake, Magic, file load, encodings — same behavior as the pinned CyberChef release.
- **Full parity** with that pin: operation catalog, recipe model, bake, Magic (with documented exceptions in §5).
- **Share links** use CyberChef’s hash format (`#recipe=…&input=…`), not path-based recipe URLs.

**First path (optional hub label):** workbench at **`/`** for v1; when a second tool ships, use paths such as `https://lightstorm.app/<tool>/` (not `tool.lightstorm.app`).

**Positioning:** Developer **data utility** — encoding, compression, crypto, forensics helpers. Not a “hacking/cracking” product. Not official GCHQ/CyberChef.

**Naming:** Product name is **Lightstorm** only. Do **not** use “CyberChef”, GCHQ, chef, or kitchen in the product title, logo, `og:site_name`, or ads positioning. Footer: *Based on GCHQ CyberChef* (Apache-2.0); **not affiliated**; link official build: `https://gchq.github.io/CyberChef/`.

**Hub rule:** Tools live as **paths on one apex**, not subdomains.

**Links to homeloanmonthly:** Optional **one-way** from mortgage site → “More tools” later. **No** mortgage calculator link in Lightstorm chrome (keeps hub neutral).

**Tone / visual:** Precise, fast, capable. Drama only in the wordmark if desired — **no** film/VFX system, Avatar/cyan storm palettes, or lightning-bolt-in-circle (Flash Player echo). No Adobe Flash nostalgia chrome.

---

## 3. Brand and domain

| Item | Decision |
|------|----------|
| Brand | Lightstorm |
| Domain | **`lightstorm.app`** (registered by Jacob; registrar: **Squarespace Domains**) |
| Primary host | **`https://lightstorm.app/`** (apex-first) |
| `www` | **Either** add `www.lightstorm.app` as a CloudFront alias + redirect www→apex in M1, **or** document that www is intentionally unsupported. **`.app` is HSTS-preloaded:** `https://www` without a cert **hard-fails** in browsers. |
| `.com` | **`lightstorm.com` is taken** (studio-related parking). Do not buy, 301, or negotiate as a launch dependency. Users who type `.com` will not reach Lightstorm. |
| Mortgage | `https://www.homeloanmonthly.com/` stays separate forever. |

**`.app` implications**

- HTTPS only from day one in real browsers. ACM certificate required before pointing NS at production CloudFront.
- First functional check may use the **CloudFront default hostname**; custom domain is production, not a lab shortcut.

**Name collision (accept in writing)**

- **Lightstorm Entertainment** and related marks (**LIGHTSTORM**, **LIGHTSTORM VISION**, etc.) in entertainment and software classes. This product is a utility in a different positioning; still avoid studio lookalikes.
- Do not mimic **lightstorm.net** (telecom), **lightstorm.ai** (FX), or film branding.
- Brand-tokenize (`LIGHTSTORM_*` in one config file) so rename is possible if a C&D arrives.

---

## 4. License — Option A (locked)

**Upstream CyberChef** is **Apache License 2.0** with **Crown Copyright** notices (`LICENSE`, `package.json`). It is **not** GNU AGPL-3.0.

**Jacob’s decision:** **Full fork, rebrand, host at Lightstorm (Option A).**

### Obligations

- Retain `LICENSE`, copyright/NOTICE, and Apache 2.0 attribution in repo and site footer.
- Mark **modified** files if you change them (Apache §4).
- **No trademark license** for “CyberChef” or GCHQ names in the **product** brand (Apache §6).
- GCHQ maintainers have stated forks may include advertising ([CyberChef #2095](https://github.com/gchq/CyberChef/issues/2095)); community trust still matters (avoid `cyberchef.org`-style confusion).

### What Apache allows

- Private repo, public repo, AdSense, proprietary **added** files (e.g. `infra/`, legal pages, ad shell), as long as Apache terms are met on the GCHQ-derived code.

### Option B (not chosen)

Original small toolbox — out of scope unless Jacob explicitly reverses this decision.

---

## 5. What “full CyberChef parity” means

**Pin** a specific CyberChef **tag or commit** at first production baseline. Record it in `docs/project-context.md`. Do not blindly track `main` without review.

| Area | Bar |
|------|-----|
| Operations | Same names, args, and results as pinned CyberChef for **deterministic** ops; catalog spreadsheet op id → status. |
| Recipes | Same composition; import/export CyberChef recipe JSON and hash URLs. |
| Bake | Same output as CyberChef on a **fixture corpus** for deterministic ops. |
| Magic | Heuristic; document known differences vs upstream. |
| I/O | Match pinned release for text, files, encodings, render paths. |
| Deep links | **`#recipe=`** hash format (not History API paths for the workbench). |
| A11y / mobile | Usable without drag-only; desktop primary. |

**Documented parity exceptions** (do not treat as regressions without explicit decision):

- Magic autodetect variance  
- PRNG / UUID / TOTP / Get Time / Sleep / clock ops  
- OCR and other nondeterministic paths  
- **Network egress ops** (see §6): HTTP Request, DNS over HTTPS, Show on map  

**v1 ship bar for Option A:** Rebranded fork with pinned version, Lightstorm chrome, deploy pipeline, legal pages — **not** a 20-operation greenfield app.

---

## 6. Architecture

### Fork overlay (required)

```
lightstorm/                 # fork of gchq/CyberChef @ pinned tag
  src/                      # upstream; rebrand web UI
  tests/                    # keep upstream; add Lightstorm fixtures over time
  build/prod/               # grunt production output → S3 sync source
  infra/                    # new: CDK static site (ad-rev shape)
  lightstorm-overlay/       # ads.txt, robots.txt, privacy.html, GSC verify files
                            # → copied into build/prod before deploy
  docs/
    project-context.md      # pin, domain, Option A, deploy notes
```

- **Do not** rewrite webpack/grunt in month one.  
- **Disable/remove** upstream GitHub Pages deploy workflow when adding Lightstorm deploy.  
- **Do not** use Vite `dist/` or ad-rev’s front-end layout.

**Build:** `npm run build` (grunt) → deploy **`build/prod/`**.  
**Node:** 24–26 per upstream `package.json`. Set `NODE_OPTIONS` if prod build OOMs.

### Static hosting (copy from ad-rev, adapt)

- **S3** private bucket + **CloudFront OAC** + **ACM** (us-east-1) + **Route 53** aliases.  
- Reference: `jmonaco/ad-rev` → `infra/lib/static-site-stack.ts`.  
- **CDK context for apex-only:** `domainName=lightstorm.app` and `hostedZoneName=lightstorm.app` → **no** apex→www redirect (ad-rev only redirects when `domainName` is `www.`).  
- Rename stack id from `MortgageCalculatorSite`; point `BucketDeployment` at **`../build/prod`**, not `../dist`.  
- Cache behaviors: hashed webpack bundles are **not** Vite `assets/*`; follow upstream filenames.

### Routing, SPA fallback, real files

CyberChef is a **hash SPA** at `/`. Recipe data lives in the URL **fragment**, not server paths.

Still ship **real S3 objects** (never SPA HTML) for:

- `/ads.txt`  
- `/robots.txt`  
- `/sitemap.xml`  
- Privacy / terms / about / contact (HTML or routes that serve static HTML)  
- Google Search Console HTML verification file  
- Future second tools at **`/<tool>/`** (optional prefix behavior; hash workbench stays at `/`)

CloudFront **403/404 → index.html** must **not** apply to the paths above (ad-rev lesson: missing `ads.txt` served SPA HTML). Prefer explicit behaviors or a function that never rewrites `/ads.txt`, `/robots.txt`, `/.well-known/*`.

### Client-side processing (default)

No Lightstorm server that reads bake payloads.

**Upstream ops that egress** (must appear in privacy copy):

1. HTTP Request  
2. DNS over HTTPS (Google/Cloudflare)  
3. Show on map (map tiles)  

AdSense / analytics (if added) are additional third parties. Hash URLs keep typical input off server access logs; do not move recipes to query strings without reviewing logging impact.

### Ads / build-time config

- Public AdSense **client id** only at build time (env var); same publisher account **may** add a **new site** for `lightstorm.app`.  
- No committed secrets beyond normal public ad ids.

---

## 7. Monetization and legal pages

- **AdSense:** New **site row** for `lightstorm.app`. Reuse `ca-pub-6893560521705321` only if Google allows on the same publisher account.  
- **Do not apply** at M1 hello-world. Ship rebranded workbench, **about**, **contact**, **privacy**, **terms**, then apply.  
- **Policy risk:** AdSense “dishonest behavior / hacking or cracking” — position as **developer utility**; keep ads off recipe controls and bake output. Start with **one** slot.  
- **ads.txt:** Real line for the pub id; **static file**, not placeholder swallowed by SPA fallback.  
- **Footer:** Apache 2.0 + Crown attribution, unofficial-fork notice, link to official CyberChef. **Not** an AGPL “corresponding source” offer.  
- **Privacy:** No logging of bake input/recipes. Disclose egress ops (§6) and ad/analytics cookies when live.  
- Cookie banner only when required by ads/analytics; no user login.

---

## 8. Relationship to Ad Revenue / homeloanmonthly

| | homeloanmonthly | Lightstorm |
|--|-----------------|------------|
| Repo | `jmonaco/ad-rev` | `jmonaco/lightstorm` (CyberChef fork) |
| Cursor Project | Ad Revenue | **Lightstorm** |
| Domain | `www.homeloanmonthly.com` | `lightstorm.app` |
| Build | Vite → `dist/` | Grunt → `build/prod/` |
| Ads / GSC | Existing property | **New** site + property |

Reuse: deploy ritual (build → `cdk deploy` from `infra/`), ads.txt discipline, privacy tone adapted for a dev tool.

Do not: shared CloudFront, mortgage routes on Lightstorm, reciprocal mortgage footer, mixing env files.

---

## 9. Out of scope (until Jacob asks)

- `lightstorm.com` or defensive buys beyond optional check of other TLDs  
- Subdomains per tool  
- Rewriting CyberChef’s bundler in v1  
- Option B original toolbox  
- Accounts, cloud-saved recipes, server-side bake  
- Merging into ad-rev  
- Using “CyberChef” as the public product name  
- Native app / extension as v1 deliverable  

---

## 10. Owner work vs agent work

### Jacob (owner) — before agents commit infra

1. ~~Register `lightstorm.app`~~ **Done** (Squarespace Domains).  
2. **Fork** `gchq/CyberChef` → `jmonaco/lightstorm`; attach to Lightstorm Cursor Project.  
3. **Read access** to `jmonaco/ad-rev` for CDK (or provide `infra/` snapshot).  
4. Paste **full brief** into new Project + commit to `docs/` in Lightstorm repo.

### Jacob — parallel / before production URL

5. **Route 53** public hosted zone for `lightstorm.app` in deploy account (likely same as homeloanmonthly: `322623369756`, `us-east-1`, unless isolated).  
6. **Squarespace Domains:** point nameservers to Route 53 **after** zone exists.  
7. **Manual `cdk deploy`** with owner AWS credentials (Lightstorm agents read-only on AWS, same as ad-rev).  
8. **ACM** via DNS validation in that zone; apex (+ optional www) on CloudFront.  

### Jacob — after HTTPS on apex

9. **Search Console:** URL-prefix property `https://lightstorm.app`; DNS TXT or HTML file (real object, not SPA). Submit sitemap with absolute `https://lightstorm.app/…` URLs.  
10. **AdSense:** Add site, verify `ads.txt`, wait for review.

### Agents

- Rebrand, overlay, `infra/`, fixture/CI program, docs, PRs.  
- **No** domain purchases, **no** production deploy, **no** waiting on DNS as an excuse to skip local fork work.  
- Session 1 ends with **owner blocker list** if deploy creds or zone are missing.

---

## 11. Milestones

**M0 — Foundation**  
Fork exists; Node 24 env; Option A recorded in `docs/project-context.md`; pinned CyberChef tag; full brief in repo.

**M1 — Deployable artifact**  
Local `npm start` / prod build works. CDK uploads `build/prod`. **CloudFront URL** serves rebranded workbench. Overlay: privacy stub, robots, **real** `ads.txt` path (can use pub line when ready). **Not** “hello-world instead of fork.”

**M2 — Production domain**  
`https://lightstorm.app` on ACM; NS live; www plan executed; egress + unofficial-fork footer.

**M3 — Pin maintenance**  
Catalog vs pinned upstream; deterministic fixture CI; gap list; merge policy for upstream releases.

**M4 — Discovery + ads**  
GSC verified; sitemap; AdSense site added after content/policy pages; ads live without covering recipe UI.

**M5 — Hub-ready**  
Document path convention for tool #2; optional HLM → Lightstorm link only.

---

## 12. Kickoff prompt (new Lightstorm Project)

Paste **after** the fork exists and this full brief is in the same message.

```text
You are working in jmonaco/lightstorm — a fork of gchq/CyberChef (Apache-2.0 + Crown Copyright), rebranded as Lightstorm.

Read docs/lightstorm-project-brief.md in this repo (and the full brief in this chat if needed). Jacob chose Option A: full fork, not a new Vite app.

Non-negotiables:
- Production target: https://lightstorm.app/ (Google .app, HSTS). Apex-first; plan www on cert or accept broken www.
- Product name: Lightstorm only — not “CyberChef” in title/logo/og:site_name. Footer: unofficial fork, Apache attribution, link https://gchq.github.io/CyberChef/
- Keep grunt/webpack; deploy build/prod/; Node 24. Do not rewrite the bundler in month one.
- Add infra/ CDK like jmonaco/ad-rev (read that repo if granted): S3+CloudFront+ACM+Route53; asset path build/prod; never SPA-fallback ads.txt, robots.txt, sitemap.xml, GSC verify files.
- Pin upstream CyberChef version in docs/project-context.md.
- No mortgage links on Lightstorm. No film/VFX or Flash-Player visual tropes.
- Privacy: no bake logging; disclose HTTP Request, DoH, and Show on map egress.
- Future tools: paths on apex, not subdomains. Workbench stays hash SPA at /.

First session:
1. Record pin + Option A in docs/project-context.md.
2. Rebrand entry HTML/title/chrome to Lightstorm; keep Apache LICENSE/NOTICE.
3. Add lightstorm-overlay/ → build/prod copy step; infra/ stub; README for npm start and build.
4. Stop with owner blockers (Route 53, cdk deploy) — do not production-deploy without Jacob.

Owner: Jacob Monaco. Ad-rev is reference only, not this app.
```

---

## 13. Success criteria (first ship)

- `https://lightstorm.app/` (or CloudFront URL pre-cutover) runs the **forked** workbench with Lightstorm branding.  
- Pinned CyberChef version documented; deterministic ops match upstream on fixture corpus.  
- Apache + unofficial-fork footer; no CyberChef product name.  
- `ads.txt` / robots / privacy served as real objects.  
- Jacob can deploy with manual AWS flow; agents do not hold deploy keys.

---

## 14. Open questions (do not block M0–M1)

- Public vs private repo (recommend public).  
- Exact CyberChef pin (tag vs SHA).  
- `www` SAN + redirect vs apex-only.  
- Whether to disable HTTP Request / DoH / Show on map on the public build (default: keep, disclose).  
- One vs multiple ad units after approval.  
- Analytics: none until ads require it (recommended).

---

## 15. Risks Jacob accepts (not legal advice)

- Lightstorm Entertainment / crowded “Lightstorm” marks — possible rename.  
- `.app` without `.com` — type-in and confusion traffic lost.  
- Unofficial CyberChef fork with ads — trust and policy scrutiny.  
- Apache allows the fork; **CyberChef** name and GCHQ branding do not.
