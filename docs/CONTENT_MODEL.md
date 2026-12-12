# DoRal V2 structured content model

## Scope and stage boundary

This is the contract for rebuild stage 2. It defines how approved information
will enter V2; it does not extract, copy, or publish V1 content. V1 remains a
read-only evidence source. The production directories under `src/content/` are
intentionally empty until controlled extraction and human review begin.

Stage 1 is a sufficient input for this model because its rerunnable evidence set
accounts for routes, mirror files, public assets, source languages, runtime
coupling, and known integrity exceptions. It is not sufficient for automatic
publication: route candidates, absent HR sources, suspicious translations, and
the two reused reference snapshots still require review.

## Collections

| Collection     | Purpose                                                   | Important relationships              |
| -------------- | --------------------------------------------------------- | ------------------------------------ |
| `categories`   | Product hierarchy and category landing data               | `parentKey`                          |
| `products`     | Product facts, features, specifications, media, downloads | `categoryKeys`, `relatedProductKeys` |
| `references`   | Completed projects and galleries                          | `categoryKeys`, `productKeys`        |
| `publications` | Catalogues, brochures, and other downloads                | `categoryKeys`, `productKeys`        |
| `team`         | People and contact roles                                  | none                                 |
| `pages`        | Home, contact, legal, and general editorial pages         | controlled content sections          |

Collection schemas are defined in `src/content-model/schemas.ts` and registered
in `src/content.config.ts`.

## Identity and translations

Each language variant is its own JSON record:

- `translationKey` identifies the same conceptual entity in every language,
  for example `product:alfa`;
- `entityId` identifies one localized record and must equal
  `<translationKey>:<locale>`, for example `product:alfa:sl`;
- `locale` is exactly `sl`, `en`, or `hr`;
- `slug` is unique inside one collection and locale;
- relationships store translation keys so they remain stable when titles or
  localized slugs change.

V1 contains hierarchy-only category pages without descriptive copy. Their
staged `description` is explicitly `null` and produces a review warning; a
category cannot be published until reviewed descriptive copy is provided.

Missing language variants produce a validator warning. Rendering must never
silently replace missing HR content with EN or SL content.

## Lifecycle and provenance

`status` controls presentation intent: `draft`, `review`, `published`, or
`retired`. `migration.state` controls evidence review: `inventory`, `extracted`,
`review`, or `approved`.

A record cannot be `published` before migration is `approved`. An approved
migration record must contain at least one `provenance` item. Each item lists
the concrete record fields it supports, its V1 source path, optional source URL
and source locale, observation timestamp, and an optional note. Provenance can
also identify later editorial or translation work; a `v1` provenance item
always requires its read-only source path. This preserves field-level auditability
without making V2 runtime-dependent on V1.

## Legacy routes

Legacy paths are structured records, not free-form redirect code. Their allowed
dispositions are:

- `pending`: inventory evidence awaiting a decision;
- `canonical`: the path remains canonical;
- `redirect`: requires an explicit `redirectTo` path;
- `retired`: reviewed removal, eventually served as an intentional `410`;
- `excluded`: test, copy, pagination, or other non-public inventory evidence.

The same legacy path cannot belong to two content records. The 102 preliminary
redirect candidates, 15 exclusion candidates, and six typo candidates from
stage 1 remain `pending` until separately reviewed.

## Media and documents

Images carry a V2 path, localized alt text, intrinsic width and height, and an
optional credit. Documents have a stable document ID, visible label, V2 path,
kind, optional language, MIME type, and optional byte size. These fields do not
authorize copying assets; stage 4 will copy only files referenced by approved
records.

## Page structure

Editorial pages use a limited set of typed sections (`richText`, `media`, and
`callout`) instead of raw WordPress/Elementor HTML. New section types should be
added only when a real repeated design requirement exists. This keeps content
dynamic without turning JSON into an unvalidated page builder.

## Validation gates

Astro/Zod checks record-level shape and business rules. The semantic validator
then checks the complete dataset for:

- duplicate entity IDs, locale variants, slugs, and legacy paths;
- missing category, product, related-product, and parent targets;
- self-relations and category hierarchy cycles;
- conflicting localized category parents;
- approved records without provenance;
- missing explicit SL, EN, or HR variants.

Run the gates with:

```sh
npm run test:content-model
npm run validate:content
npm run check
npm run build
```

The tests use isolated in-memory fixtures. No illustrative or synthetic record
is placed in the production content directories.

## Example record (illustrative only)

```json
{
  "entityId": "product:alfa:sl",
  "translationKey": "product:alfa",
  "locale": "sl",
  "status": "draft",
  "title": "Primer izdelka",
  "slug": "primer-izdelka",
  "description": "Kratek preverjen opis.",
  "summary": "Povzetek za kartice in iskanje.",
  "categoryKeys": ["category:primer"],
  "migration": { "state": "inventory" },
  "provenance": [],
  "legacyRoutes": [
    { "path": "/izdelek/primer-izdelka/", "disposition": "pending" }
  ],
  "seo": { "noindex": true },
  "features": [],
  "specifications": [],
  "images": [],
  "documents": [],
  "relatedProductKeys": []
}
```

This example is deliberately a draft with a pending route. Real records enter
the model only through the controlled extraction and review stage.
