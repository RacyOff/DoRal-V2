# V1 read-only inventory

Generated: 2026-12-12T16:35:32.241Z

This directory is an evidence inventory of V1. It is not migrated content and
does not contain final canonical, redirect, or deletion decisions.

## Read-only proof

- V1 root: `C:\Users\HP\Downloads\DoRal`
- Script output path is outside V1: **yes**
- Script performs source writes: **no**
- Git HEAD and worktree state: verified externally before and after the scan

## Headline counts

- Manifest page rows: **412**
- Mirrored HTML files: **410**
- Mirrored HTML size: **183731640 bytes**
- Public files: **2032**
- Public size: **528802039 bytes**
- Search records: **206**
- Croatian search records: **missing**

## Preliminary route flags

- `duplicate-product-prefix-candidate`: 99
- `pagination`: 12
- `known-typo-candidate`: 6
- `test-or-copy`: 3

These are candidates for review, not final routing decisions.

## Legacy/runtime signals

- `wordpress-admin-ajax`: 2050 occurrences in 410 mirrored files
- `wordpress-rest-api`: 1859 occurrences in 410 mirrored files
- `elementor-config`: 410 occurrences in 410 mirrored files
- `woocommerce-config`: 410 occurrences in 410 mirrored files
- `gdpr-plugin-config`: 410 occurrences in 410 mirrored files
- `jquery-reference`: 8111 occurrences in 410 mirrored files
- `elementor-reference`: 376300 occurrences in 410 mirrored files
- `owl-carousel-reference`: 2052 occurrences in 410 mirrored files
- `revolution-slider-reference`: 1262 occurrences in 410 mirrored files

## Files

- `summary.json`: compact inventory overview
- `routes.csv` and `routes.json`: all manifest routes with preliminary classifications
- `integrity.json`: manifest-to-file consistency checks
- `assets.json` and `asset-summary.json`: public file inventory and sizes
- `asset-duplicates.json`: identical public files grouped by SHA-256
- `direct-asset-references.json`: paths seen directly in mirrored HTML
- `endpoints.json`: legacy runtime/config signals by mirrored file
- `source-risk-signals.json`: static signals in key V1 source files
- `external-hosts.json`: external hosts referenced by mirrored HTML
- `READ_ONLY_GUARD.json`: enforced source/output path separation
- `READ_ONLY_VERIFICATION.json`: external Git fingerprint before and after the scan

## Important limitations

- Route dispositions are preliminary candidates and require human review.
- Direct HTML reference scanning does not prove whether a public asset is unused.
- The inventory does not execute V1 code and does not validate runtime behavior.
- Croatian routes generated dynamically from English HTML are not represented as mirrored source files.
