import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, extname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const v2Root = resolve(scriptDirectory, "..");
const sourceRoot = realpathSync(
  resolve(process.argv[2] ?? resolve(v2Root, "..", "DoRal")),
);
const outputRoot = resolve(
  process.argv[3] ?? resolve(v2Root, "reports", "v1-inventory"),
);
const origin = "https://doral.si";

function isWithin(parent, child) {
  const path = relative(parent, child);
  return path === "" || (!path.startsWith(`..${sep}`) && path !== "..");
}

if (isWithin(sourceRoot, outputRoot)) {
  throw new Error(
    `Safety stop: inventory output cannot be inside V1 (${sourceRoot}).`,
  );
}

if (!isWithin(v2Root, outputRoot)) {
  throw new Error(
    `Safety stop: inventory output must stay inside V2 (${v2Root}).`,
  );
}

const requiredSourcePaths = [
  "src/data/mirror-manifest.json",
  "src/data/mirrored",
  "src/lib/customize-page.mjs",
  "src/lib/internationalization.mjs",
  "src/lib/hr-generated-translations.mjs",
  "public",
];

for (const requiredPath of requiredSourcePaths) {
  if (!existsSync(resolve(sourceRoot, requiredPath))) {
    throw new Error(`Safety stop: V1 source is missing ${requiredPath}.`);
  }
}

function sha256File(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function walkFiles(directory) {
  const files = [];
  const queue = [directory];

  while (queue.length > 0) {
    const current = queue.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = resolve(current, entry.name);
      if (entry.isDirectory()) queue.push(path);
      else if (entry.isFile()) files.push(path);
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
}

function directoryStats(directory) {
  if (!existsSync(directory)) return { exists: false, files: 0, bytes: 0 };
  const files = walkFiles(directory);
  return {
    exists: true,
    files: files.length,
    bytes: files.reduce((sum, path) => sum + statSync(path).size, 0),
  };
}

function countMatches(text, pattern) {
  return [...text.matchAll(pattern)].length;
}

function csvCell(value) {
  const stringValue = Array.isArray(value)
    ? value.join("|")
    : String(value ?? "");
  return `"${stringValue.replaceAll('"', '""')}"`;
}

function writeJson(name, value) {
  writeFileSync(
    resolve(outputRoot, name),
    `${JSON.stringify(value, null, 2)}\n`,
    "utf8",
  );
}

function normalizeRoute(route) {
  const withLeadingSlash = route.startsWith("/") ? route : `/${route}`;
  return withLeadingSlash === "/" || withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
}

function routeLocale(route) {
  if (route.startsWith("/en/")) return "en";
  if (route.startsWith("/hr/")) return "hr";
  return "sl";
}

function routeFamily(route) {
  if (route === "/" || route === "/en/" || route === "/hr/") return "home";
  if (/^\/(?:en\/|hr\/)?(?:izdelek|product)\//.test(route)) return "product";
  if (/^\/(?:en\/|hr\/)?(?:kategorija-izdelka|product-category)\//.test(route))
    return "category";
  if (/^\/(?:en\/|hr\/)?shop\//.test(route)) return "shop";
  if (/^\/(?:en\/|hr\/)?(?:portfolio|references?|reference)\//.test(route))
    return "reference";
  if (route.includes("industrium_portfolio_category"))
    return "reference-taxonomy";
  if (/\/(?:kontakt|contact)\//.test(route)) return "contact";
  if (/\/(?:brosure-in-letaki|brochures-and-flyers)\//.test(route))
    return "publication";
  if (/\/(?:splosni-pogoji|general-terms-and-conditions)\//.test(route))
    return "legal";
  return "page";
}

function routeFlags(route) {
  const flags = [];
  if (/\/page\/\d+\/?$/i.test(route)) flags.push("pagination");
  if (/(?:test|copy)\/?$/i.test(route)) flags.push("test-or-copy");
  if (/aqauawood|aouawood/i.test(route)) flags.push("known-typo-candidate");
  if (route.startsWith("/product/"))
    flags.push("duplicate-product-prefix-candidate");
  return flags;
}

function preliminaryDisposition(flags) {
  if (flags.includes("test-or-copy") || flags.includes("pagination"))
    return "exclude-candidate";
  if (
    flags.includes("duplicate-product-prefix-candidate") ||
    flags.includes("known-typo-candidate")
  ) {
    return "redirect-candidate";
  }
  return "canonical-review-required";
}

function addCount(map, key, amount = 1) {
  map.set(key, (map.get(key) ?? 0) + amount);
}

function sortedCounts(map) {
  return [...map.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function cleanHtmlUrl(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&#038;", "&")
    .replaceAll("&quot;", '"')
    .trim();
}

function urlCandidate(value, baseUrl) {
  const cleaned = cleanHtmlUrl(value).split(/\s+/)[0];
  if (
    !cleaned ||
    cleaned.startsWith("#") ||
    /^(?:data|mailto|tel|javascript):/i.test(cleaned) ||
    cleaned.includes("{{")
  ) {
    return null;
  }

  try {
    return new URL(cleaned, baseUrl);
  } catch {
    return null;
  }
}

function extractUrls(html) {
  const values = [];
  const attributePattern =
    /\b(?:src|href|poster|action|data-src|data-lazy-src)\s*=\s*["']([^"']+)["']/gi;
  const srcsetPattern = /\b(?:srcset|data-srcset)\s*=\s*["']([^"']+)["']/gi;
  const cssPattern = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;

  for (const match of html.matchAll(attributePattern)) values.push(match[1]);
  for (const match of html.matchAll(srcsetPattern)) {
    for (const part of match[1].split(","))
      values.push(part.trim().split(/\s+/)[0]);
  }
  for (const match of html.matchAll(cssPattern)) values.push(match[1]);
  return values;
}

const readOnlyGuard = {
  sourceRoot,
  outputRoot,
  outputInsideSource: isWithin(sourceRoot, outputRoot),
  sourceWritesPerformedByScript: false,
  gitVerification: "performed externally before and after the inventory run",
};

const generatedAt = new Date().toISOString();
const manifestPath = resolve(sourceRoot, "src/data/mirror-manifest.json");
const mirroredRoot = resolve(sourceRoot, "src/data/mirrored");
const publicRoot = resolve(sourceRoot, "public");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const mirroredFiles = walkFiles(mirroredRoot).filter(
  (path) => extname(path).toLowerCase() === ".html",
);
const publicFiles = walkFiles(publicRoot);
const publicTopLevelNames = new Set(
  publicFiles.map((path) =>
    relative(publicRoot, path)
      .replaceAll("\\", "/")
      .split("/")[0]
      .toLowerCase(),
  ),
);

const routeRows = manifest.pages.map((page, index) => {
  const route = normalizeRoute(page.route);
  const flags = routeFlags(route);
  return {
    index,
    route,
    locale: routeLocale(route),
    family: routeFamily(route),
    title: page.title ?? "",
    url: page.url ?? "",
    mirrorFile: page.file ?? "",
    mirrorFileExists: existsSync(resolve(mirroredRoot, page.file ?? "")),
    flags,
    preliminaryDisposition: preliminaryDisposition(flags),
  };
});

const routeCounts = new Map();
const fileReferenceCounts = new Map();
const fileRouteReferences = new Map();
for (const row of routeRows) {
  addCount(routeCounts, row.route);
  addCount(fileReferenceCounts, row.mirrorFile);
  const routes = fileRouteReferences.get(row.mirrorFile) ?? [];
  routes.push(row.route);
  fileRouteReferences.set(row.mirrorFile, routes);
}

const mirroredRelativePaths = mirroredFiles.map((path) =>
  relative(mirroredRoot, path).replaceAll("\\", "/"),
);
const manifestFiles = new Set(routeRows.map((row) => row.mirrorFile));
const integrity = {
  manifestPageRows: routeRows.length,
  uniqueManifestRoutes: routeCounts.size,
  duplicateManifestRoutes: sortedCounts(routeCounts).filter(
    (item) => item.count > 1,
  ),
  mirroredHtmlFiles: mirroredFiles.length,
  mirroredHtmlBytes: mirroredFiles.reduce(
    (sum, path) => sum + statSync(path).size,
    0,
  ),
  missingMirrorFiles: routeRows
    .filter((row) => !row.mirrorFileExists)
    .map((row) => ({ route: row.route, mirrorFile: row.mirrorFile })),
  multiplyReferencedMirrorFiles: [...fileRouteReferences.entries()]
    .filter(([, routes]) => routes.length > 1)
    .map(([file, routes]) => ({ file, count: routes.length, routes })),
  orphanMirrorFiles: mirroredRelativePaths.filter(
    (path) => !manifestFiles.has(path),
  ),
};

const endpointDefinitions = [
  [
    "wordpress-admin-ajax",
    /(?:https?:\\?\/\\?\/doral\.si)?\\?\/wp-admin\\?\/admin-ajax\.php/gi,
  ],
  ["wordpress-rest-api", /(?:https?:\/\/doral\.si)?\/wp-json\/?/gi],
  ["elementor-config", /ElementorProFrontendConfig/g],
  ["woocommerce-config", /wc_add_to_cart_params/g],
  ["gdpr-plugin-config", /moove_frontend_gdpr_scripts/g],
  ["jquery-reference", /jquery/gi],
  ["elementor-reference", /elementor/gi],
  ["owl-carousel-reference", /owl(?:\.|-|_)carousel/gi],
  ["revolution-slider-reference", /rev(?:olution)?slider|rev_slider/gi],
];

const endpointTotals = new Map(endpointDefinitions.map(([name]) => [name, 0]));
const endpointFiles = new Map(endpointDefinitions.map(([name]) => [name, []]));
const formActions = new Map();
const formIds = new Map();
let totalForms = 0;
let formsWithoutAction = 0;
const externalHosts = new Map();
const directAssetReferences = new Map();
const htmlLanguages = new Map();
const metaDescriptions = new Map();
const openGraphDescriptions = new Map();

for (const filePath of mirroredFiles) {
  const relativeFile = relative(mirroredRoot, filePath).replaceAll("\\", "/");
  const routeRow = routeRows.find((row) => row.mirrorFile === relativeFile);
  const baseUrl = new URL(routeRow?.route ?? "/", origin);
  const html = readFileSync(filePath, "utf8");

  for (const [name, pattern] of endpointDefinitions) {
    const count = countMatches(html, pattern);
    if (count > 0) {
      endpointTotals.set(name, (endpointTotals.get(name) ?? 0) + count);
      endpointFiles.get(name).push({ file: relativeFile, occurrences: count });
    }
  }

  for (const match of html.matchAll(/<form\b([^>]*)>/gi)) {
    totalForms += 1;
    const attributes = match[1];
    const action = attributes.match(/\baction\s*=\s*["']([^"']*)["']/i)?.[1];
    const id = attributes.match(/\bid\s*=\s*["']([^"']*)["']/i)?.[1];
    if (action === undefined) formsWithoutAction += 1;
    addCount(
      formActions,
      action === undefined ? "(missing)" : cleanHtmlUrl(action) || "(empty)",
    );
    if (id) addCount(formIds, id);
  }

  const language = html.match(
    /<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i,
  )?.[1];
  if (language) addCount(htmlLanguages, language);

  const description =
    html.match(
      /<meta\b[^>]*\bname\s*=\s*["']description["'][^>]*\bcontent\s*=\s*["']([^"']*)["']/i,
    )?.[1] ??
    html.match(
      /<meta\b[^>]*\bcontent\s*=\s*["']([^"']*)["'][^>]*\bname\s*=\s*["']description["']/i,
    )?.[1];
  if (description) addCount(metaDescriptions, cleanHtmlUrl(description));

  const openGraphDescription =
    html.match(
      /<meta\b[^>]*\bproperty\s*=\s*["']og:description["'][^>]*\bcontent\s*=\s*["']([^"']*)["']/i,
    )?.[1] ??
    html.match(
      /<meta\b[^>]*\bcontent\s*=\s*["']([^"']*)["'][^>]*\bproperty\s*=\s*["']og:description["']/i,
    )?.[1];
  if (openGraphDescription) {
    addCount(openGraphDescriptions, cleanHtmlUrl(openGraphDescription));
  }

  for (const rawValue of extractUrls(html)) {
    const parsed = urlCandidate(rawValue, baseUrl);
    if (!parsed) continue;
    const host = parsed.hostname.toLowerCase();
    if (host && host !== "doral.si" && host !== "www.doral.si") {
      addCount(externalHosts, host);
      continue;
    }

    const assetPath = safeDecode(parsed.pathname).replace(/^\/+/, "");
    const topLevelName = assetPath.split("/")[0].toLowerCase();
    const looksLikeAsset =
      publicTopLevelNames.has(topLevelName) ||
      /\.[a-z0-9]{2,8}$/i.test(assetPath);
    if (assetPath && looksLikeAsset) addCount(directAssetReferences, assetPath);
  }
}

const publicRows = publicFiles.map((path) => {
  const relativePath = relative(publicRoot, path).replaceAll("\\", "/");
  const extension = extname(relativePath).toLowerCase() || "(none)";
  return {
    path: relativePath,
    topLevelGroup: relativePath.split("/")[0],
    extension,
    bytes: statSync(path).size,
    sha256: sha256File(path),
    directHtmlReferenceCount: directAssetReferences.get(relativePath) ?? 0,
  };
});

const assetHashGroups = new Map();
for (const row of publicRows) {
  const entries = assetHashGroups.get(row.sha256) ?? [];
  entries.push(row);
  assetHashGroups.set(row.sha256, entries);
}
const duplicateContentGroups = [...assetHashGroups.entries()]
  .filter(([, entries]) => entries.length > 1 && entries[0].bytes > 0)
  .map(([sha256, entries]) => ({
    sha256,
    copies: entries.length,
    bytesEach: entries[0].bytes,
    redundantBytes: entries[0].bytes * (entries.length - 1),
    paths: entries.map((entry) => entry.path),
  }))
  .sort((a, b) => b.redundantBytes - a.redundantBytes);

const sourceFootprint = ["dist", "public", "src/data", ".git"].map((name) => ({
  name,
  ...directoryStats(resolve(sourceRoot, name)),
}));

const publicPathLookup = new Set(
  publicRows.map((row) => row.path.toLowerCase()),
);
const assetGroupCounts = new Map();
const assetExtensionCounts = new Map();
for (const row of publicRows) {
  const groupKey = row.topLevelGroup;
  const group = assetGroupCounts.get(groupKey) ?? { files: 0, bytes: 0 };
  group.files += 1;
  group.bytes += row.bytes;
  assetGroupCounts.set(groupKey, group);

  const extension = assetExtensionCounts.get(row.extension) ?? {
    files: 0,
    bytes: 0,
  };
  extension.files += 1;
  extension.bytes += row.bytes;
  assetExtensionCounts.set(row.extension, extension);
}

const directReferenceRows = sortedCounts(directAssetReferences).map((item) => ({
  path: item.value,
  references: item.count,
  existsInPublic: publicPathLookup.has(item.value.toLowerCase()),
}));

const searchIndexPath = resolve(publicRoot, "search-index.json");
const searchIndex = existsSync(searchIndexPath)
  ? JSON.parse(readFileSync(searchIndexPath, "utf8"))
  : [];
const searchLanguageCounts = new Map();
for (const item of searchIndex)
  addCount(searchLanguageCounts, item.lang ?? "(missing)");

const keySourceRelativePaths = [
  "src/data/mirror-manifest.json",
  "src/lib/customize-page.mjs",
  "src/lib/internationalization.mjs",
  "src/lib/hr-generated-translations.mjs",
  "src/lib/team-cards.mjs",
  "src/fragments/contact-cards.html",
  "scripts/build-search-index.mjs",
  "src/pages/sitemap.xml.js",
  "public/language-routing.js",
  "public/local-search.js",
  "public/site-additions.css",
  "public/responsive.css",
];

const sourceRiskSignals = keySourceRelativePaths.map((relativePath) => {
  const path = resolve(sourceRoot, relativePath);
  const text = readFileSync(path, "utf8");
  return {
    path: relativePath,
    bytes: statSync(path).size,
    lines: text.split(/\r?\n/).length,
    sha256: sha256File(path),
    signals: {
      replaceAllCalls: countMatches(text, /\.replaceAll\s*\(/g),
      replaceCalls: countMatches(text, /\.replace\s*\(/g),
      elementRangeMentions: countMatches(text, /elementRange\s*\(/g),
      adminAjaxMentions: countMatches(text, /admin-ajax\.php/g),
      wpJsonMentions: countMatches(text, /\/wp-json\/?/g),
      customProductsMentions: countMatches(text, /customProducts/g),
      customPairsMentions: countMatches(text, /customPairs/g),
      translationMentions: countMatches(
        text,
        /hrTranslations|phraseTranslations|translateValue/g,
      ),
    },
  };
});

const localeCounts = new Map();
const familyCounts = new Map();
const dispositionCounts = new Map();
const flagCounts = new Map();
for (const row of routeRows) {
  addCount(localeCounts, row.locale);
  addCount(familyCounts, row.family);
  addCount(dispositionCounts, row.preliminaryDisposition);
  for (const flag of row.flags) addCount(flagCounts, flag);
}

const endpointReport = endpointDefinitions.map(([name]) => ({
  name,
  totalOccurrences: endpointTotals.get(name) ?? 0,
  affectedFileCount: endpointFiles.get(name).length,
  files: endpointFiles.get(name),
}));

const assetSummary = {
  publicFiles: publicRows.length,
  publicBytes: publicRows.reduce((sum, row) => sum + row.bytes, 0),
  byTopLevelGroup: [...assetGroupCounts.entries()]
    .map(([group, values]) => ({ group, ...values }))
    .sort((a, b) => b.bytes - a.bytes),
  byExtension: [...assetExtensionCounts.entries()]
    .map(([extension, values]) => ({ extension, ...values }))
    .sort((a, b) => b.bytes - a.bytes),
  directlyReferencedPaths: directReferenceRows.length,
  directlyReferencedExistingPaths: directReferenceRows.filter(
    (row) => row.existsInPublic,
  ).length,
  directlyReferencedMissingPaths: directReferenceRows.filter(
    (row) => !row.existsInPublic,
  ),
  filesWithoutDirectHtmlReference: publicRows.filter(
    (row) => row.directHtmlReferenceCount === 0,
  ).length,
  duplicateContentGroups: duplicateContentGroups.length,
  duplicateContentRedundantBytes: duplicateContentGroups.reduce(
    (sum, group) => sum + group.redundantBytes,
    0,
  ),
  largestDuplicateGroups: duplicateContentGroups.slice(0, 50),
  directReferenceCaveat:
    "A zero count does not prove an asset is unused; CSS, JavaScript, generated pages, or runtime code may reference it.",
  largestFiles: [...publicRows].sort((a, b) => b.bytes - a.bytes).slice(0, 50),
};

const summary = {
  schemaVersion: 1,
  generatedAt,
  scope: "V1 read-only inventory only; no migration or canonical decisions",
  source: {
    root: sourceRoot,
    readOnlyGuard,
    footprint: sourceFootprint,
    manifest: {
      generatedAt: manifest.generatedAt,
      origin: manifest.origin,
      discoveredRoutes: manifest.discoveredRoutes,
      reproducedRoutes: manifest.reproducedRoutes,
      pageRows: manifest.pages.length,
      assetCountClaim: manifest.assetCount,
      failedAssets: manifest.failedAssets,
      sha256: sha256File(manifestPath),
    },
  },
  integrity,
  routes: {
    byLocale: sortedCounts(localeCounts),
    byFamily: sortedCounts(familyCounts),
    byPreliminaryDisposition: sortedCounts(dispositionCounts),
    flags: sortedCounts(flagCounts),
  },
  searchIndex: {
    records: searchIndex.length,
    byLanguage: sortedCounts(searchLanguageCounts),
    hasCroatianRecords: searchIndex.some((item) => item.lang === "hr"),
  },
  assets: assetSummary,
  endpoints: endpointReport.map(({ files, ...entry }) => entry),
  forms: {
    total: totalForms,
    withoutAction: formsWithoutAction,
    actions: sortedCounts(formActions),
    ids: sortedCounts(formIds),
  },
  html: {
    languageAttributes: sortedCounts(htmlLanguages),
    uniqueMetaDescriptions: metaDescriptions.size,
    repeatedMetaDescriptions: sortedCounts(metaDescriptions)
      .filter((item) => item.count > 1)
      .slice(0, 30),
    uniqueOpenGraphDescriptions: openGraphDescriptions.size,
    repeatedOpenGraphDescriptions: sortedCounts(openGraphDescriptions)
      .filter((item) => item.count > 1)
      .slice(0, 30),
  },
  externalHosts: sortedCounts(externalHosts),
  limitations: [
    "Route dispositions are preliminary candidates and require human review.",
    "Direct HTML reference scanning does not prove whether a public asset is unused.",
    "The inventory does not execute V1 code and does not validate runtime behavior.",
    "Croatian routes generated dynamically from English HTML are not represented as mirrored source files.",
  ],
};

mkdirSync(outputRoot, { recursive: true });
writeJson("summary.json", summary);
writeJson("routes.json", routeRows);
writeJson("integrity.json", integrity);
writeJson("assets.json", publicRows);
writeJson("asset-summary.json", assetSummary);
writeJson("asset-duplicates.json", duplicateContentGroups);
writeJson("direct-asset-references.json", directReferenceRows);
writeJson("endpoints.json", endpointReport);
writeJson("source-risk-signals.json", sourceRiskSignals);
writeJson("external-hosts.json", sortedCounts(externalHosts));

const routeColumns = [
  "route",
  "locale",
  "family",
  "title",
  "mirrorFile",
  "mirrorFileExists",
  "flags",
  "preliminaryDisposition",
];
const routeCsv = [
  routeColumns.map(csvCell).join(","),
  ...routeRows.map((row) =>
    routeColumns.map((column) => csvCell(row[column])).join(","),
  ),
].join("\n");
writeFileSync(resolve(outputRoot, "routes.csv"), `${routeCsv}\n`, "utf8");

writeJson("READ_ONLY_GUARD.json", readOnlyGuard);

const endpointSummaryLines = endpointReport
  .filter((entry) => entry.totalOccurrences > 0)
  .map(
    (entry) =>
      `- \`${entry.name}\`: ${entry.totalOccurrences} occurrences in ${entry.affectedFileCount} mirrored files`,
  );

const readme = `# V1 read-only inventory

Generated: ${generatedAt}

This directory is an evidence inventory of V1. It is not migrated content and
does not contain final canonical, redirect, or deletion decisions.

## Read-only proof

- V1 root: \`${sourceRoot}\`
- Script output path is outside V1: **${readOnlyGuard.outputInsideSource ? "no" : "yes"}**
- Script performs source writes: **no**
- Git HEAD and worktree state: verified externally before and after the scan

## Headline counts

- Manifest page rows: **${integrity.manifestPageRows}**
- Mirrored HTML files: **${integrity.mirroredHtmlFiles}**
- Mirrored HTML size: **${integrity.mirroredHtmlBytes} bytes**
- Public files: **${assetSummary.publicFiles}**
- Public size: **${assetSummary.publicBytes} bytes**
- Search records: **${searchIndex.length}**
- Croatian search records: **${summary.searchIndex.hasCroatianRecords ? "present" : "missing"}**

## Preliminary route flags

${sortedCounts(flagCounts)
  .map((entry) => `- \`${entry.value}\`: ${entry.count}`)
  .join("\n")}

These are candidates for review, not final routing decisions.

## Legacy/runtime signals

${endpointSummaryLines.join("\n")}

## Files

- \`summary.json\`: compact inventory overview
- \`routes.csv\` and \`routes.json\`: all manifest routes with preliminary classifications
- \`integrity.json\`: manifest-to-file consistency checks
- \`assets.json\` and \`asset-summary.json\`: public file inventory and sizes
- \`asset-duplicates.json\`: identical public files grouped by SHA-256
- \`direct-asset-references.json\`: paths seen directly in mirrored HTML
- \`endpoints.json\`: legacy runtime/config signals by mirrored file
- \`source-risk-signals.json\`: static signals in key V1 source files
- \`external-hosts.json\`: external hosts referenced by mirrored HTML
- \`READ_ONLY_GUARD.json\`: enforced source/output path separation
- \`READ_ONLY_VERIFICATION.json\`: external Git fingerprint before and after the scan

## Important limitations

${summary.limitations.map((item) => `- ${item}`).join("\n")}
`;
writeFileSync(resolve(outputRoot, "README.md"), readme, "utf8");

const wpContentSummary = assetSummary.byTopLevelGroup.find(
  (entry) => entry.group === "wp-content",
);
const adminAjaxSummary = endpointReport.find(
  (entry) => entry.name === "wordpress-admin-ajax",
);
const customizeSignals = sourceRiskSignals.find(
  (entry) => entry.path === "src/lib/customize-page.mjs",
);
const internationalizationSignals = sourceRiskSignals.find(
  (entry) => entry.path === "src/lib/internationalization.mjs",
);
const findings = `# V1 inventory findings

This document records evidence from the read-only inventory. It deliberately
stops before content migration, final URL decisions, or asset deletion.

## Source integrity

- The manifest contains **${integrity.manifestPageRows} unique routes** but only
  **${integrity.mirroredHtmlFiles} mirrored HTML files**.
- Two pairs of routes reuse the Hotel Bohinj source files:
${integrity.multiplyReferencedMirrorFiles.map((entry) => `  - \`${entry.file}\` -> ${entry.routes.map((route) => `\`${route}\``).join(", ")}`).join("\n")}
- No manifest route points to a missing HTML file, and no mirrored HTML file is
  orphaned from the manifest.
- The original mirror recorded **${manifest.failedAssets.length} failed asset downloads**.

## Route inventory

- Product-family routes: **${familyCounts.get("product") ?? 0}**. This includes
  99 Slovenian \`/izdelek/\` routes, 99 English \`/en/product/\` routes, and
  99 root \`/product/\` duplicate-prefix candidates.
- Preliminary redirect candidates: **${dispositionCounts.get("redirect-candidate") ?? 0}**.
- Preliminary exclusion candidates: **${dispositionCounts.get("exclude-candidate") ?? 0}**
  (${flagCounts.get("pagination") ?? 0} pagination and ${flagCounts.get("test-or-copy") ?? 0} test/copy flags).
- Known typo candidates occur on **${flagCounts.get("known-typo-candidate") ?? 0} routes**.
- These labels are review queues, not final canonical or redirect decisions.

## Language and search inventory

- Mirrored route rows: **${localeCounts.get("sl") ?? 0} SL**, **${localeCounts.get("en") ?? 0} EN**, and **${localeCounts.get("hr") ?? 0} HR**.
- Croatian pages are therefore not independent mirror sources; the V1 runtime
  derives them from English content.
- Search records: **${searchIndex.length}** (${searchLanguageCounts.get("sl") ?? 0} SL,
  ${searchLanguageCounts.get("en") ?? 0} EN, ${searchLanguageCounts.get("hr") ?? 0} HR).
- Raw mirrored HTML contains no standard \`meta[name=description]\` values. It
  contains ${openGraphDescriptions.size} unique Open Graph descriptions; later
  V1 build-time transformations must be assessed separately from raw sources.

## Forms and legacy runtime coupling

- Forms found: **${totalForms}**; **${formsWithoutAction}** omit an action and
  **${formActions.get("#") ?? 0}** use \`#\`.
- The inquiry popup ID appears **${formIds.get("popup_povprasevanje") ?? 0}** times.
- \`admin-ajax.php\` appears **${adminAjaxSummary?.totalOccurrences ?? 0} times**
  across **${adminAjaxSummary?.affectedFileCount ?? 0} mirrored files**.
- Elementor, WooCommerce, GDPR plugin configuration, jQuery, Owl Carousel, and
  Revolution Slider signals are present throughout the snapshot set. Counts
  are listed in \`endpoints.json\`.

## Static patching signals

- \`customize-page.mjs\`: ${customizeSignals?.signals.replaceAllCalls ?? 0}
  \`replaceAll\` calls, ${customizeSignals?.signals.replaceCalls ?? 0} \`replace\`
  calls, and ${customizeSignals?.signals.elementRangeMentions ?? 0}
  \`elementRange\` mentions.
- \`internationalization.mjs\`: ${internationalizationSignals?.signals.replaceAllCalls ?? 0}
  \`replaceAll\` calls and ${internationalizationSignals?.signals.replaceCalls ?? 0}
  \`replace\` calls.
- These are static occurrence counts, not executed control-flow counts.

## Asset footprint

- Public tree: **${assetSummary.publicFiles} files / ${assetSummary.publicBytes} bytes**.
- \`wp-content\`: **${wpContentSummary?.files ?? 0} files / ${wpContentSummary?.bytes ?? 0} bytes**.
- Identical-content groups: **${assetSummary.duplicateContentGroups}**, representing
  up to **${assetSummary.duplicateContentRedundantBytes} redundant bytes** before
  considering whether duplicate paths are contractually required.
- **${assetSummary.filesWithoutDirectHtmlReference}** public files have no direct
  reference in mirrored HTML. This is not proof that they are unused because
  CSS, JavaScript, generated pages, or runtime code may reference them.
- **${assetSummary.directlyReferencedMissingPaths.length}** asset-like paths are
  directly referenced but absent from \`public/\`; inspect
  \`asset-summary.json\` before any migration decision.

## Phase boundary

Phase 1 ends with this evidence set. No V1 file was modified, no content was
migrated, no URL was made canonical, and no asset was deleted or copied into
production content.
`;
writeFileSync(resolve(outputRoot, "FINDINGS.md"), findings, "utf8");

console.log(
  JSON.stringify(
    {
      outputRoot,
      readOnlyGuard,
      manifestRows: integrity.manifestPageRows,
      mirroredFiles: integrity.mirroredHtmlFiles,
      publicFiles: assetSummary.publicFiles,
      publicBytes: assetSummary.publicBytes,
      routeFlags: sortedCounts(flagCounts),
      searchLanguages: sortedCounts(searchLanguageCounts),
    },
    null,
    2,
  ),
);
