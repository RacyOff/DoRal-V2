import { readdirSync, readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const defaultContentRoot = fileURLToPath(
  new URL("../../src/content/", import.meta.url),
);

// Routes which do not belong to one content record. Product redirects are
// intentionally not listed here: they are sourced from content legacyRoutes.
const systemRedirects = {
  "/portfolio/": "/reference/",
  "/shop/": "/",
  "/en/shop/": "/en/",
  "/industrium_portfolio_category/industrija/": "/reference/",
  "/industrium_portfolio_category/konstrukcije/": "/reference/",
  "/industrium_portfolio_category/marine/": "/reference/",
  "/industrium_portfolio_category/transport/": "/reference/",
  "/industrium_portfolio_category/konstrukcije/page/2/": "/reference/",
  "/izdelek/intersmooth-7640-hs-spc-test/": "/izdelek/intersmooth-7640-hs-spc/",
  "/product/intersmooth-7640-hs-spc-test/": "/izdelek/intersmooth-7640-hs-spc/",
  "/en/product/intersmooth-7640-hs-spc-copy/":
    "/en/product/intersmooth-7640-hs-spc/",
  ...Object.fromEntries(
    [2, 3, 4, 5, 6].map((page) => [`/shop/page/${page}/`, "/"]),
  ),
  ...Object.fromEntries(
    [1, 2, 3, 4, 5, 6].map((page) => [`/en/shop/page/${page}/`, "/en/"]),
  ),
};

function listJsonFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) return listJsonFiles(path);
    return entry.isFile() && entry.name.endsWith(".json") ? [path] : [];
  });
}

function assertRoutePath(path, label) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/") ||
    path.includes("?") ||
    path.includes("#")
  ) {
    throw new Error(
      `${label} must be an absolute path without query or hash: ${path}`,
    );
  }
}

function addRedirect(redirects, source, destination, origin) {
  assertRoutePath(source, `Redirect source (${origin})`);
  assertRoutePath(destination, `Redirect destination (${origin})`);

  if (source === destination) {
    throw new Error(`Self-referencing legacy redirect in ${origin}: ${source}`);
  }

  const existing = redirects.get(source);
  if (existing && existing !== destination) {
    throw new Error(
      `Conflicting legacy redirect for ${source}: ${existing} and ${destination} (${origin})`,
    );
  }
  redirects.set(source, destination);
}

/**
 * Builds one deterministic redirect map from content-owned legacy routes and
 * the small set of site-wide legacy routes which have no content owner.
 */
export function loadLegacyRedirects({ contentRoot = defaultContentRoot } = {}) {
  const redirects = new Map();

  for (const file of listJsonFiles(contentRoot).sort()) {
    const record = JSON.parse(readFileSync(file, "utf8"));
    for (const route of record.legacyRoutes ?? []) {
      if (route.disposition !== "redirect") continue;
      addRedirect(redirects, route.path, route.redirectTo, file);
    }
  }

  for (const [source, destination] of Object.entries(systemRedirects)) {
    addRedirect(redirects, source, destination, "system redirects");
  }

  for (const [source, destination] of redirects) {
    if (redirects.has(destination)) {
      throw new Error(
        `Legacy redirect chain is not allowed: ${source} -> ${destination} -> ${redirects.get(destination)}`,
      );
    }
  }

  return Object.fromEntries(
    [...redirects.entries()].sort(([a], [b]) => a.localeCompare(b)),
  );
}

export function toAstroRedirects(redirects) {
  return Object.fromEntries(
    Object.entries(redirects).map(([source, destination]) => [
      source,
      { status: 301, destination },
    ]),
  );
}

function escapeApachePattern(path) {
  return path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function renderNetlifyRedirects(redirects) {
  return [
    "# Generated from content legacyRoutes by scripts/lib/legacy-redirects.mjs.",
    "# Do not edit the build artifact manually.",
    ...Object.entries(redirects).map(
      ([source, destination]) => `${source} ${destination} 301!`,
    ),
    "",
  ].join("\n");
}

export function renderApacheRedirects(redirects) {
  return [
    "# Generated from content legacyRoutes by scripts/lib/legacy-redirects.mjs.",
    "# Do not edit the build artifact manually.",
    "<IfModule mod_alias.c>",
    ...Object.entries(redirects).map(
      ([source, destination]) =>
        `  RedirectMatch 301 ^${escapeApachePattern(source)}?$ ${destination}`,
    ),
    "</IfModule>",
    "",
  ].join("\n");
}

/**
 * Astro's static redirect pages provide browser fallback redirects. These
 * generated hosting files preserve real HTTP 301 responses on Apache and on
 * providers which support the Netlify/Cloudflare Pages `_redirects` format.
 */
export function legacyRedirectArtifacts(redirects) {
  return {
    name: "doral-legacy-redirect-artifacts",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        await Promise.all([
          writeFile(
            new URL("_redirects", dir),
            renderNetlifyRedirects(redirects),
          ),
          writeFile(
            new URL(".htaccess", dir),
            renderApacheRedirects(redirects),
          ),
        ]);
      },
    },
  };
}
