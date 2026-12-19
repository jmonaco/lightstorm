import { SitemapStream, streamToPromise } from "sitemap";
import OperationConfig from "../../core/config/OperationConfig.json" with { type: "json" };
import lightstormBrand from "../config/lightstormBrand.json" with { type: "json" };

/**
 * Generates an XML sitemap for all operations and a number of recipes.
 *
 * @author n1474335 [n1474335@gmail.com]
 * @copyright Crown Copyright 2018
 * @license Apache-2.0
 *
 * This file has been modified from the original GCHQ CyberChef source
 * for the Lightstorm fork (https://github.com/jmonaco/lightstorm).
 */

const baseUrl = lightstormBrand.LIGHTSTORM_CANONICAL_URL;

const smStream = new SitemapStream({});

smStream.write({
    url: baseUrl,
    changefreq: "weekly",
    priority: 1.0,
});

for (const op in OperationConfig) {
    smStream.write({
        url: `${baseUrl}?op=${encodeURIComponent(op)}`,
        changeFreq: "yearly",
        priority: 0.5,
    });
}
smStream.end();

streamToPromise(smStream).then(
    (buffer) => console.log(buffer.toString()), // eslint-disable-line no-console
);
