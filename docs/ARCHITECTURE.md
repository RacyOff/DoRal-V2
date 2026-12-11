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

- one stable internal ID;
- a `translationKey` shared by all language variants;
- explicit `locale`, `slug`, title, and description fields;
- relationships by stable IDs, never by display titles;
- optional legacy URLs handled by the redirect map, not page components.

Each locale is a separate content record. This makes missing translations
visible and lets editors review a language without changing another language.

## Routing

Route generation will use the content record's locale and slug. Central route
helpers own language prefixes. No component should concatenate `/en` or `/hr`
manually.

The eventual route map is a data artifact with these statuses: `canonical`,
`redirect`, `retired`, or `excluded`.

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

## Migration code

One-off extractors live under `scripts/migration/`. They must read from V1 and
write only to V2, be idempotent, retain provenance and diagnostics, stage output
before approved content paths, and never make production rendering depend on V1.

## Testing layers

1. Content schema and relationship validation.
2. Unit tests for locale/route helpers.
3. Build-time checks for SEO, translations, and redirects.
4. Browser smoke tests for navigation, search, forms, and responsive behavior.
