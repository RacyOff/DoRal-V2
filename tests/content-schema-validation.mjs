import assert from "node:assert/strict";

import {
  categorySchema,
  pageSchema,
  productSchema,
  publicationSchema,
  referenceSchema,
  teamMemberSchema,
} from "../src/content-model/schemas.ts";

const base = (kind, locale = "sl") => ({
  entityId: `${kind}:test:${locale}`,
  translationKey: `${kind}:test`,
  locale,
  status: "draft",
  title: "Test",
  slug: `test-${locale}`,
  description: "Test description",
  migration: { state: "inventory" },
  provenance: [],
  legacyRoutes: [],
  seo: { noindex: true },
});

const validRecords = [
  [categorySchema, { ...base("category"), parentKey: null }],
  [
    productSchema,
    {
      ...base("product"),
      summary: "Summary",
      categoryKeys: ["category:test"],
    },
  ],
  [
    referenceSchema,
    { ...base("reference"), sector: "wood" },
  ],
  [
    publicationSchema,
    {
      ...base("publication"),
      document: {
        id: "document:test",
        label: "Test PDF",
        href: "/documents/test.pdf",
        kind: "brochure",
      },
    },
  ],
  [teamMemberSchema, { ...base("team"), role: "Test role" }],
  [
    pageSchema,
    {
      ...base("page"),
      pageType: "general",
      parentKey: null,
      order: 10,
    },
  ],
];

for (const [schema, record] of validRecords) {
  assert(
    schema.safeParse(record).success,
    `Expected a valid ${record.translationKey} record`,
  );
}

assert(
  !productSchema.safeParse({
    ...validRecords[1][1],
    entityId: "product:other:sl",
  }).success,
  "Mismatched localized identity must fail",
);

assert(
  !productSchema.safeParse({
    ...validRecords[1][1],
    status: "published",
  }).success,
  "Unapproved content must not be published",
);

assert(
  !productSchema.safeParse({
    ...validRecords[1][1],
    legacyRoutes: [{ path: "/old/", disposition: "redirect" }],
  }).success,
  "Redirects without a target must fail",
);

assert(
  !productSchema.safeParse({
    ...validRecords[1][1],
    provenance: [
      {
        kind: "v1",
        fields: ["title"],
        observedAt: "2026-12-12T12:00:00.000Z",
      },
    ],
  }).success,
  "V1 provenance without a source path must fail",
);

console.log("Content-schema validation tests passed.");
