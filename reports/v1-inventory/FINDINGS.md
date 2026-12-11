# V1 inventory findings

This document records evidence from the read-only inventory. It deliberately
stops before content migration, final URL decisions, or asset deletion.

## Source integrity

- The manifest contains **412 unique routes** but only
  **410 mirrored HTML files**.
- Two pairs of routes reuse the Hotel Bohinj source files:
  - `portfolio__hotel-bohinj.html` -> `/portfolio/hotel-bohinj/`, `/portfolio/sportna-dvorana-rakican/`
  - `en__portfolio__hotel-bohinj.html` -> `/en/portfolio/hotel-bohinj/`, `/en/portfolio/rakican-sports-hall/`
- No manifest route points to a missing HTML file, and no mirrored HTML file is
  orphaned from the manifest.
- The original mirror recorded **7 failed asset downloads**.

## Route inventory

- Product-family routes: **297**. This includes
  99 Slovenian `/izdelek/` routes, 99 English `/en/product/` routes, and
  99 root `/product/` duplicate-prefix candidates.
- Preliminary redirect candidates: **102**.
- Preliminary exclusion candidates: **15**
  (12 pagination and 3 test/copy flags).
- Known typo candidates occur on **6 routes**.
- These labels are review queues, not final canonical or redirect decisions.

## Language and search inventory

- Mirrored route rows: **258 SL**, **154 EN**, and **0 HR**.
- Croatian pages are therefore not independent mirror sources; the V1 runtime
  derives them from English content.
- Search records: **206** (103 SL,
  103 EN, 0 HR).
- Raw mirrored HTML contains no standard `meta[name=description]` values. It
  contains 227 unique Open Graph descriptions; later
  V1 build-time transformations must be assessed separately from raw sources.

## Forms and legacy runtime coupling

- Forms found: **846**; **436** omit an action and
  **410** use `#`.
- The inquiry popup ID appears **423** times.
- `admin-ajax.php` appears **2050 times**
  across **410 mirrored files**.
- Elementor, WooCommerce, GDPR plugin configuration, jQuery, Owl Carousel, and
  Revolution Slider signals are present throughout the snapshot set. Counts
  are listed in `endpoints.json`.

## Static patching signals

- `customize-page.mjs`: 48
  `replaceAll` calls, 139 `replace`
  calls, and 30
  `elementRange` mentions.
- `internationalization.mjs`: 19
  `replaceAll` calls and 16
  `replace` calls.
- These are static occurrence counts, not executed control-flow counts.

## Asset footprint

- Public tree: **2032 files / 528802039 bytes**.
- `wp-content`: **1818 files / 440968383 bytes**.
- Identical-content groups: **178**, representing
  up to **97182290 redundant bytes** before
  considering whether duplicate paths are contractually required.
- **253** public files have no direct
  reference in mirrored HTML. This is not proof that they are unused because
  CSS, JavaScript, generated pages, or runtime code may reference them.
- **9** asset-like paths are
  directly referenced but absent from `public/`; inspect
  `asset-summary.json` before any migration decision.

## Phase boundary

Phase 1 ends with this evidence set. No V1 file was modified, no content was
migrated, no URL was made canonical, and no asset was deleted or copied into
production content.
