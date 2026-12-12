# Vertical migration slice 01 — acrylic coatings

## Boundary

This is the first controlled extraction through the stage 2 content contract.
It is staging evidence, not published V2 content. V1 was read only throughout;
the extraction wrapper records its Git fingerprint before and after each run.
No image or document was copied, no legacy route was declared canonical, and no
record was moved into `src/content/`.

## Slice contents

The slice contains one complete category chain and two representative products:

- Paints and coatings for wood;
- Internal coatings;
- General use;
- Acrylic coatings;
- PGFA3051 acrylic white primer;
- PGSC5100-A acrylic white enamel.

Each entity has explicit SL, EN, and HR records: 12 category records and six
product records, 18 total. All records are `review`, `migration.state: review`,
and `seo.noindex: true`. All legacy route dispositions remain `pending`.

## Evidence and safeguards

- SL and EN fields are parsed semantically from six product/category snapshot
  pairs using Cheerio, not patched into rendered HTML.
- Croatian copy is read from V1 translation mappings. It is never silently
  replaced with English when a mapping is absent.
- Every source snapshot and translation module has a SHA-256 hash in
  `staging/vertical-slice-01/EXTRACTION_REPORT.json`.
- Field-level provenance identifies the source path, URL, source locale, and
  V1 snapshot observation time.
- The PowerShell wrapper refuses to run on a dirty V1 worktree and fails if the
  V1 commit, status, or tracked-file count changes.

## Review findings

1. The three parent category levels have no descriptive copy in V1. Their nine
   localized records use `description: null`; validation emits nine warnings,
   and the schema prevents publication without reviewed copy.
2. The leaf Acrylic coatings category has sourced descriptions in SL and EN and
   a mapped HR version.
3. Four Croatian feature rows are omitted because V1 lacks exact mappings for
   `Diluent` or code-bearing values. The gaps are listed in the extraction
   report; no English fallback is used.
4. `5 l; 25 l` is retained as a verified language-neutral measure.
5. The SL and EN long descriptions for both products are not literal
   translations and differ in detail. A content owner must decide which facts
   are authoritative before approval.
6. Both products reference the same 1,024 × 1,024 source image. No PDF link is
   present in these four product snapshots. The single image is only an asset
   candidate and remains in V1.
7. Slovenian `/product/` duplicates and all canonical/redirect outcomes remain
   pending until the route-review gate.

## Exit gate

The technical extraction gate passes when the extractor, schema validator,
semantic validator, slice tests, Astro check, and build pass while V1 remains
unchanged. Promotion into production collections remains blocked until:

- category copy and SL/EN product fact differences are reviewed;
- the four HR technical feature gaps are translated and approved;
- legacy canonical and redirect outcomes are approved;
- the selected image receives a V2 filename and reviewed localized alt text in
  the later asset-migration stage.
