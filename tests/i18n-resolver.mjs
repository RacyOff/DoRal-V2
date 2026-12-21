import assert from "node:assert/strict";

import {
  getLocalizedAlternates,
  getLocalizedNavigationAlternates,
  isBuildRenderableRecord,
  resolveLocalizedRecord,
} from "../src/i18n/resolver.ts";

const record = (locale, status = "published", noindex = false) => ({
  locale,
  translationKey: "product:test",
  slug: `test-${locale}`,
  status,
  migration: {
    state: status === "published" ? "approved" : "review",
  },
  seo: { noindex },
});

const sl = record("sl");
const en = record("en");
const hrDraft = record("hr", "draft");

const fallback = resolveLocalizedRecord([sl, en], "hr", "product:test");
assert(fallback);
assert.equal(fallback.sourceLocale, "sl");
assert.equal(fallback.fallbackUsed, true);

const exact = resolveLocalizedRecord([sl, hrDraft], "hr", "product:test");
assert(exact);
assert.equal(exact.sourceLocale, "hr");
assert.equal(exact.fallbackUsed, false);

const alternates = getLocalizedAlternates(
  [sl, en, hrDraft],
  "product:test",
  (item) => `/${item.locale}/product/${item.slug}/`,
);
assert.deepEqual(
  alternates.map((item) => item.locale),
  ["sl", "en"],
);

const review = record("hr", "review", true);
const navigationAlternates = getLocalizedNavigationAlternates(
  [sl, en, review],
  "product:test",
  (item) => `/${item.locale}/product/${item.slug}/`,
);
assert.deepEqual(
  navigationAlternates.map((item) => item.locale),
  ["sl", "en", "hr"],
);

const missing = resolveLocalizedRecord([sl], "hr", "product:missing");
assert.equal(missing, undefined);

assert.equal(isBuildRenderableRecord(record("sl", "draft")), false);
assert.equal(isBuildRenderableRecord(record("sl", "review", true)), true);
assert.equal(isBuildRenderableRecord(record("sl", "review", false)), false);
assert.equal(isBuildRenderableRecord(record("sl", "published", false)), true);

console.log("Localized resolver tests passed.");
