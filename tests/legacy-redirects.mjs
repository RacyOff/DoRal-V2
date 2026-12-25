import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  loadLegacyRedirects,
  renderApacheRedirects,
  renderNetlifyRedirects,
  toAstroRedirects,
} from "../scripts/lib/legacy-redirects.mjs";

const redirects = loadLegacyRedirects();
const entries = Object.entries(redirects);

assert.equal(
  entries.length,
  124,
  "all 124 remaining missing V1 routes redirect",
);
assert.equal(
  Object.keys(toAstroRedirects(redirects)).length,
  entries.length,
  "Astro receives every redirect",
);

for (const [source, destination] of entries) {
  assert.match(
    source,
    /^\/.+\/$/,
    `source has a normalized trailing slash: ${source}`,
  );
  assert.match(
    destination,
    /^\/(?:.*\/)?$/,
    `destination is a local normalized path: ${destination}`,
  );
  assert.notEqual(
    source,
    destination,
    `redirect is not self-referencing: ${source}`,
  );
  assert.ok(!redirects[destination], `redirect has no chain: ${source}`);
}

assert.equal(redirects["/portfolio/"], "/reference/");
assert.equal(redirects["/shop/page/6/"], "/");
assert.equal(redirects["/en/shop/page/1/"], "/en/");
assert.equal(
  redirects["/izdelek/aouawood-fineline/"],
  "/izdelek/aquawood-fineline/",
);
assert.equal(
  redirects["/product/475-hs/"],
  "/izdelek/475-hs/",
  "content-owned legacy redirects are loaded dynamically",
);

const netlifyRules = renderNetlifyRedirects(redirects);
const apacheRules = renderApacheRedirects(redirects);
for (const [source, destination] of entries) {
  assert.ok(netlifyRules.includes(`${source} ${destination} 301!`));
  assert.ok(apacheRules.includes(`RedirectMatch 301 ^${source}`));
}

if (existsSync("dist")) {
  const v1Routes = JSON.parse(
    readFileSync("reports/v1-inventory/routes.json", "utf8"),
  );
  const unresolved = v1Routes.filter(({ route }) => {
    if (redirects[route]) return false;
    const relative =
      route === "/" ? "index.html" : `${route.slice(1)}index.html`;
    return !existsSync(join("dist", relative));
  });
  assert.deepEqual(
    unresolved.map(({ route }) => route),
    [],
    "every inventoried V1 URL has a built canonical page or a permanent redirect",
  );
}

console.log(`Validated ${entries.length} permanent legacy redirects.`);
