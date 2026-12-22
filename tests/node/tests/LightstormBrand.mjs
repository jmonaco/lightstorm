/**
 * Lightstorm brand and overlay checks.
 *
 * @copyright 2026 Jacob Monaco
 * @license Apache-2.0
 */

import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "assert";

import TestRegister from "../../lib/TestRegister.mjs";
import it from "../assertionHandler.mjs";
import brand from "../../../src/web/config/lightstormBrand.json" with { type: "json" };

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

TestRegister.addApiTests([
    it("Lightstorm brand tokens: product name is Lightstorm, not CyberChef", () => {
        assert.equal(brand.LIGHTSTORM_PRODUCT_NAME, "Lightstorm");
        assert.equal(brand.LIGHTSTORM_OG_SITE_NAME, "Lightstorm");
        assert.equal(brand.LIGHTSTORM_CANONICAL_URL, "https://lightstorm.app/");
        assert.equal(brand.LIGHTSTORM_UPSTREAM_PIN_TAG, "v11.7.0");
        assert.equal(
            brand.LIGHTSTORM_UPSTREAM_PIN_COMMIT,
            "2380912b8dc8bff57db7bee5826f03ce1ea9cbba",
        );
        assert.equal(
            brand.LIGHTSTORM_UPSTREAM_URL,
            "https://gchq.github.io/CyberChef/",
        );
        assert.notStrictEqual(brand.LIGHTSTORM_PRODUCT_NAME, "CyberChef");
        assert.notStrictEqual(brand.LIGHTSTORM_OG_SITE_NAME, "CyberChef");
    }),

    it("Lightstorm entry HTML uses brand tokens for title and og:site_name", () => {
        const index = fs.readFileSync(
            path.join(repoRoot, "src/web/html/index.html"),
            "utf8",
        );
        assert.match(index, /property="og:site_name"/);
        assert.match(index, /htmlWebpackPlugin\.options\.brand\.LIGHTSTORM_PRODUCT_NAME/);
        assert.match(index, /htmlWebpackPlugin\.options\.brand\.LIGHTSTORM_OG_SITE_NAME/);
        assert.match(index, /id="site-footer"/);
        assert.doesNotMatch(index, /<title>CyberChef<\/title>/);
        assert.doesNotMatch(index, /homeloanmonthly/i);
        assert.doesNotMatch(index, /CyberChef has a contextual help feature/);
        assert.doesNotMatch(index, /queries people have about CyberChef/);
    }),

    it("Lightstorm overlay ships real static files and egress privacy copy", () => {
        const overlayDir = path.join(repoRoot, "lightstorm-overlay");
        for (const name of [
            "ads.txt",
            "robots.txt",
            "privacy.html",
            "about.html",
            "contact.html",
            "terms.html",
            "googlee051f0999951d09e.html",
        ]) {
            assert.ok(
                fs.existsSync(path.join(overlayDir, name)),
                `missing overlay file ${name}`,
            );
        }
        const privacy = fs.readFileSync(path.join(overlayDir, "privacy.html"), "utf8");
        assert.match(privacy, /HTTP Request/);
        assert.match(privacy, /DNS over HTTPS/);
        assert.match(privacy, /Show on map/);
        assert.doesNotMatch(privacy, /homeloanmonthly/i);
        assert.doesNotMatch(privacy, /mortgage/i);
        const ads = fs.readFileSync(path.join(overlayDir, "ads.txt"), "utf8");
        assert.match(ads, /google\.com,/);
        const gsc = fs.readFileSync(
            path.join(overlayDir, "googlee051f0999951d09e.html"),
            "utf8",
        );
        assert.equal(
            gsc.trim(),
            "google-site-verification: googlee051f0999951d09e.html",
        );
        const stack = fs.readFileSync(
            path.join(repoRoot, "infra/lib/static-site-stack.ts"),
            "utf8",
        );
        assert.match(stack, /"googlee051f0999951d09e\.html"/);
    }),
]);
