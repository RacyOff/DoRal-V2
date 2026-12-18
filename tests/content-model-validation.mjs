import assert from "node:assert/strict";

import { validateContentRecords } from "../scripts/lib/content-model-validation.mjs";

const localized = (collection, translationKey, locale, extra = {}) => ({
  collection,
  file: `${collection}/${translationKey.replace(":", "-")}.${locale}.json`,
  data: {
    translationKey,
    entityId: `${translationKey}:${locale}`,
    locale,
    slug: `${translationKey.split(":")[1]}-${locale}`,
    description: "Test description",
    legacyRoutes: [],
    migration: { state: "inventory" },
    provenance: [],
    ...extra,
  },
});

const locales = ["sl", "en", "hr"];
const validRecords = locales.flatMap((locale) => [
  localized("categories", "category:stoli", locale, { parentKey: null }),
  localized("products", "product:alfa", locale, {
    categoryKeys: ["category:stoli"],
    relatedProductKeys: [],
  }),
]);

assert.deepEqual(validateContentRecords(validRecords), []);

const invalidRecords = [
  localized("categories", "category:a", "sl", { parentKey: "category:b" }),
  localized("categories", "category:b", "sl", { parentKey: "category:a" }),
  localized("products", "product:broken", "sl", {
    entityId: "product:wrong:sl",
    categoryKeys: ["category:missing"],
    relatedProductKeys: ["product:broken"],
    legacyRoutes: [{ path: "/stara-pot/" }],
  }),
  localized("products", "product:second", "sl", {
    categoryKeys: ["category:a"],
    relatedProductKeys: [],
    legacyRoutes: [{ path: "/stara-pot/" }],
    migration: { state: "approved" },
  }),
  localized("pages", "page:bad-source", "sl", {
    provenance: [{ fields: ["missingField"] }],
  }),
  localized("pages", "page:parent", "sl", {
    parentKey: "page:child",
  }),
  localized("pages", "page:child", "sl", {
    parentKey: "page:parent",
  }),
];

const invalidIssues = validateContentRecords(invalidRecords);
const errorCodes = new Set(
  invalidIssues
    .filter((item) => item.severity === "error")
    .map((item) => item.code),
);

for (const expectedCode of [
  "invalid-entity-id",
  "missing-relation-target",
  "self-relation",
  "duplicate-legacy-route",
  "approved-without-provenance",
  "unknown-provenance-field",
  "category-cycle",
  "page-cycle",
]) {
  assert(
    errorCodes.has(expectedCode),
    `Expected validation error ${expectedCode}`,
  );
}

assert(invalidIssues.some((item) => item.code === "missing-translation"));
console.log("Content-model semantic validation tests passed.");
