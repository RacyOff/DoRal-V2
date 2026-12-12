# DoRal V2

Clean Astro foundation for the ground-up rebuild of `doral.si`.

V1 (`../DoRal`) is a read-only migration source. Do not copy its mirrored
WordPress HTML, Elementor CSS, jQuery, or build-time string replacement logic
into this project.

## Start locally

```bash
npm install
npm run dev
```

Useful commands:

```bash
npm run inventory:v1
npm run extract:vertical-slice
npm run test:content-model
npm run test:vertical-slice
npm run validate:content
npm run validate:vertical-slice
npm run check
npm run build
npm run preview
```

## Documentation

- [Rebuild plan](docs/REBUILD_PLAN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Structured content model](docs/CONTENT_MODEL.md)

## Current scope

This repository contains the V2 foundation, the completed V1 read-only
inventory, the stage 2 structured content contract, and the first stage 3
vertical slice in a review-only staging area. Production content collections
remain empty. Asset migration and production page templates intentionally come
later in the plan.
