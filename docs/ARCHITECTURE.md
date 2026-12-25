# Architecture rules

## Dependency direction

```text
pages -> layouts/domain components -> shared components
              |                         |
              +---- content/config -----+
```

Pages compose features but contain no duplicated navigation, SEO logic, or
large content objects. Components may read typed configuration and content;
content must never import UI components.

## Content model

Every translatable entity has:

- one globally unique localized `entityId` (`<translationKey>:<locale>`);
- a `translationKey` shared by all language variants;
- explicit `locale`, `slug`, title, and description fields;
- relationships by stable translation keys, never by display titles;
- migration state and auditable V1 provenance;
- legacy routes with an explicit, reviewable disposition.

Each locale is a separate content record. This makes missing translations
visible and lets editors review a language without changing another language.
There is no implicit locale fallback for production content.

The supported collections are `products`, `categories`, `references`,
`publications`, `team`, and `pages`. Astro/Zod validates each record; the
semantic validator checks relationships across records:

```sh
npm run validate:content
```

The complete contract and examples live in `docs/CONTENT_MODEL.md`.

## Routing

Route generation will use the content record's locale and slug. Central route
helpers own language prefixes. No component should concatenate `/en` or `/hr`
manually.

Category and general-page hierarchies use the same `parentKey` and `order`
pattern. Their routes are assembled from the parent chain, breadcrumbs are
derived from the same data, and divider pages share `DividerCards.astro` for a
consistent two-card or multi-card layout. Product categories retain their
localized category prefixes, while general pages keep clean paths such as
`/brosure-in-letaki/`.

Terminal brochure, flyer, and colour-chart pages set a `documentFilter` on the
page record. The route loader derives their cards from product and publication
content, classifies the existing document links, removes duplicate downloads,
and resolves the matching generated cover image. This keeps all three locales
on one publication template without maintaining card lists in page components.

The route map is a data artifact with these statuses: `pending`,
`canonical`, `redirect`, `retired`, or `excluded`. Inventory candidates remain
`pending` until a reviewed decision is recorded.

Reviewed `redirect` entries are executable configuration, not documentation.
`scripts/lib/legacy-redirects.mjs` reads them from every content collection at
build time, merges the small set of site-wide routes which have no content
owner, rejects conflicts and redirect chains, and feeds one redirect map to
Astro. A static build emits browser fallback pages plus `_redirects` and
`.htaccess` rules, so compatible hosts return real permanent HTTP redirects.

## SEO

`BaseLayout.astro` owns document-level SEO. A route must provide a title,
description, canonical path, and known language alternatives. Domain templates
provide domain-specific JSON-LD. Generic code must never overwrite a unique
description with a site-wide sentence.

## Styling and JavaScript

Global CSS contains tokens, reset/base rules, and truly shared layout helpers.
Components scope their own styles. Avoid `!important`, selector hashes, and
dependencies on generated DOM structure.

Astro ships HTML by default. Add client JavaScript only for a real interaction,
prefer small framework-free modules, and document why hydration is needed.

The home-page enquiry form posts to the same-origin `/api/inquiry.php` endpoint.
Production hosting must execute PHP and provide a working outbound `mail()`
transport. If that endpoint is unavailable, the small form script preserves the
entered data in a prepared email to `info@doral.si` instead of sending it to a
third-party form service.

Privacy preferences are stored locally under `doral-privacy-v1`. Essential
site functions never depend on consent; optional external media (currently
Google Maps) is loaded only after explicit permission and can be disabled again
from the footer privacy settings.

## Migration code

One-off extractors live under `scripts/migration/`. They must read from V1 and
write only to V2, be idempotent, retain provenance and diagnostics, stage output
before approved content paths, and never make production rendering depend on V1.

## Testing layers

1. Content schema and relationship validation.
2. Unit tests for locale/route helpers.
3. Build-time checks for SEO, translations, and redirects.
4. Browser smoke tests for navigation, search, forms, and responsive behavior.
