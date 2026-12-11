# DoRal V2 rebuild plan

## 1. Goal and boundaries

V2 is a clean Astro rebuild, not another layer on top of the frozen WordPress
mirror. V1 is a read-only source for facts, copy, media, PDFs, routes, and
visual reference.

Non-negotiable boundaries:

- never modify V1;
- never ship mirrored WordPress/Elementor HTML in V2;
- never copy Elementor CSS, jQuery, plugin globals, or regex patching into V2;
- store SL, EN, and HR content explicitly instead of translating rendered HTML;
- derive listings, search, sitemap, hreflang, and related content from one data
  source;
- keep every migration step reviewable and reversible.

## 2. Target architecture

```text
src/
  components/       reusable UI, grouped by domain
  config/           site identity and route definitions
  content/          products, categories, references, publications, team
  i18n/             UI translations and locale helpers
  layouts/          shared document shells and SEO
  pages/            thin route entry points only
  styles/           global tokens and shared styles
  content.config.ts collection schemas and validation
public/              only approved, referenced static assets
scripts/migration/   one-off, idempotent extraction and audit scripts
tests/               route, content, SEO, and browser checks
```

Languages use stable URL prefixes:

- Slovenian: `/...`
- English: `/en/...`
- Croatian: `/hr/...`

The root remains the Slovenian homepage. Language switching uses explicit
links and never redirects visitors or crawlers based on browser language.

## 3. Delivery phases

### Phase 0 — foundation (implemented now)

- Astro static project with strict TypeScript;
- shared `BaseLayout`, header, footer, and language switcher;
- central site/navigation configuration;
- SL/EN/HR UI dictionary and locale helpers;
- validated Content Collection schemas;
- responsive design tokens and accessible starter pages;
- architecture and migration rules documented.

Exit check: `npm run check` and `npm run build` pass with no V1 dependency.

### Phase 1 — inventory and extraction

1. Export a route inventory from V1's mirror manifest.
2. Classify every route as canonical, redirect, duplicate, test, pagination,
   or retired.
3. Extract products, categories, references, publications, team members, and
   shared company data into intermediate JSON.
4. Record provenance for every field (`source file`, `source URL`, language,
   extraction date) so migrated content can be audited.
5. Generate a report for missing or suspicious translations. Never silently
   fall back from HR to EN in production content.

Exit check: data counts and route inventory are reviewed before content is
copied into V2 collections.

### Phase 2 — asset migration

1. Build a reference list from approved structured content.
2. Copy only referenced originals from V1.
3. Normalize filenames, dimensions, alt text, and ownership/source notes.
4. Generate modern image variants during the V2 build where useful.
5. Keep PDFs as documents with metadata; do not bury links in page HTML.

Exit check: no WordPress plugin/theme folders and no unreferenced thumbnail
families exist in V2.

### Phase 3 — core shell and design system

- confirm brand colors, font licensing, spacing, and breakpoint rules;
- finish header/mega-menu, search entry point, footer, cookie consent, and
  inquiry dialog;
- add reusable primitives for buttons, cards, media, breadcrumbs, tables,
  downloads, and galleries;
- choose and implement the real form endpoint with validation, spam protection,
  privacy copy, success/failure states, and delivery monitoring.

Decision gate: form backend and consent/analytics policy require owner approval
before implementation.

### Phase 4 — page templates

Implement in this order so the most reused patterns arrive first:

1. category and product detail;
2. home;
3. references overview and detail;
4. publications/brochures;
5. contact and team;
6. legal pages;
7. search results.

Route files stay thin. Layout and domain components own rendering; collections
own content.

### Phase 5 — generated outputs and legacy compatibility

- generate canonical sitemap entries from approved routes only;
- generate reciprocal SL/EN/HR hreflang links from translation groups;
- generate a search index from titles, summaries, codes, and categories;
- generate redirect rules from the reviewed route map;
- add Product, BreadcrumbList, and Organization structured data where valid.

No test/copy URLs, shop pagination snapshots, or duplicate `/product/` and
`/izdelek/` pages belong in the sitemap.

### Phase 6 — QA and cutover

- schema validation and translation completeness checks;
- link, canonical, hreflang, sitemap, redirect, and structured-data tests;
- keyboard and screen-reader smoke tests;
- responsive browser tests for SL/EN/HR;
- form delivery test in the production-like environment;
- performance budget for JS, CSS, images, and page weight;
- final URL-by-URL comparison against the V1 inventory.

Cut over only when every public V1 URL has an intentional V2 `200`, permanent
redirect, or reviewed `410` outcome.

## 4. Recommended work slices

Each slice should include data, UI, generated outputs, and tests for one domain.
For example, migrate one complete product category before bulk-migrating the
catalog. This exposes schema and template problems while changes are still
cheap.

Suggested first vertical slice:

1. one category;
2. two representative products;
3. all three languages;
4. PDFs and images;
5. category listing, product page, search record, sitemap entry, hreflang, and
   redirects;
6. automated checks.

After the slice is approved, run the same pipeline over the remaining catalog.

## 5. Definition of done

- V1 remains unchanged and is not required to run or build V2.
- Production output contains no scraped WordPress HTML, Elementor, jQuery, or
  dead WordPress endpoints.
- A product is added or changed in one validated content record.
- Category pages, related products, search, sitemap, hreflang, and structured
  data update from that record.
- SL, EN, and HR pages contain explicit reviewed content.
- All legacy URLs have reviewed outcomes.
- Forms work end-to-end and failures are visible.
- Accessibility, SEO, and performance budgets pass in CI.

## 6. Explicitly deferred from the foundation

The current scaffold does not migrate V1 content, select a CMS, select a form
provider, copy assets, create production redirects, or reproduce the final
visual design. Those decisions belong to the relevant phases above and should
not be guessed during setup.
