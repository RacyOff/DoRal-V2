import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { load } from "cheerio";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDirectory, "..", "..");
const sourceRoot = path.resolve(projectRoot, "..", "DoRal");
const outputRoot = path.join(projectRoot, "staging", "vertical-slice-01");
const contentRoot = path.join(outputRoot, "content");
const sliceId = "acrylic-coatings";

const categorySources = [
  {
    key: "category:paints-and-coatings-for-wood",
    parentKey: null,
    order: 10,
    sl: {
      route: "/kategorija-izdelka/barve-in-premazi-za-les/",
      file: "src/data/mirrored/kategorija-izdelka__barve-in-premazi-za-les.html",
    },
    en: {
      route: "/en/product-category/paints-and-coatings-for-wood/",
      file: "src/data/mirrored/en__product-category__paints-and-coatings-for-wood.html",
    },
  },
  {
    key: "category:internal-coatings",
    parentKey: "category:paints-and-coatings-for-wood",
    order: 10,
    sl: {
      route: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/",
      file: "src/data/mirrored/kategorija-izdelka__barve-in-premazi-za-les__notranji-premazi.html",
    },
    en: {
      route:
        "/en/product-category/paints-and-coatings-for-wood/internal-coatings/",
      file: "src/data/mirrored/en__product-category__paints-and-coatings-for-wood__internal-coatings.html",
    },
  },
  {
    key: "category:general-use",
    parentKey: "category:internal-coatings",
    order: 10,
    sl: {
      route:
        "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/",
      file: "src/data/mirrored/kategorija-izdelka__barve-in-premazi-za-les__notranji-premazi__splosna-uporaba.html",
    },
    en: {
      route:
        "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/",
      file: "src/data/mirrored/en__product-category__paints-and-coatings-for-wood__internal-coatings__general-use.html",
    },
  },
  {
    key: "category:acrylic-coatings",
    parentKey: "category:general-use",
    order: 10,
    sl: {
      route:
        "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/akrilni-premazi/",
      file: "src/data/mirrored/kategorija-izdelka__barve-in-premazi-za-les__notranji-premazi__splosna-uporaba__akrilni-premazi.html",
    },
    en: {
      route:
        "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/acrylic-coatings/",
      file: "src/data/mirrored/en__product-category__paints-and-coatings-for-wood__internal-coatings__general-use__acrylic-coatings.html",
    },
  },
];

const productSources = [
  {
    key: "product:pgfa3051",
    code: "PGFA3051",
    sl: {
      route: "/izdelek/akrilni-beli-temeljni-lak-pgfa3051/",
      duplicateRoute: "/product/akrilni-beli-temeljni-lak-pgfa3051/",
      file: "src/data/mirrored/izdelek__akrilni-beli-temeljni-lak-pgfa3051.html",
    },
    en: {
      route: "/en/product/acrylic-white-primer-pgfa3051/",
      file: "src/data/mirrored/en__product__acrylic-white-primer-pgfa3051.html",
    },
  },
  {
    key: "product:pgsc5100-a",
    code: "PGSC5100-A",
    sl: {
      route: "/izdelek/akrilni-beli-pokrivni-lak-pgsc5100-a/",
      duplicateRoute: "/product/akrilni-beli-pokrivni-lak-pgsc5100-a/",
      file: "src/data/mirrored/izdelek__akrilni-beli-pokrivni-lak-pgsc5100-a.html",
    },
    en: {
      route: "/en/product/acrylic-white-covering-coat-pgsc5100-a/",
      file: "src/data/mirrored/en__product__acrylic-white-covering-coat-pgsc5100-a.html",
    },
  },
];

const cleanText = (value) => value.replace(/\s+/g, " ").trim();
const slugFromRoute = (route) => route.split("/").filter(Boolean).at(-1);
const absoluteSource = (file) => path.join(sourceRoot, file);
const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const assertSafeRoots = () => {
  const source = `${sourceRoot.toLowerCase()}${path.sep}`;
  const output = `${outputRoot.toLowerCase()}${path.sep}`;
  const project = `${projectRoot.toLowerCase()}${path.sep}`;
  if (output.startsWith(source))
    throw new Error("Staging output must not be inside V1.");
  if (!output.startsWith(project))
    throw new Error("Staging output must stay inside V2.");
};

const readSource = async (file) => {
  const value = await readFile(absoluteSource(file), "utf8");
  return { value, hash: sha256(value) };
};

const parseStringPairs = (source, sourcePath) => {
  const pairs = new Map();
  const pattern = /^\s*\[\s*(["'])(.*?)\1\s*,\s*(["'])(.*?)\3\s*\],?\s*$/gm;
  const decode = (value) =>
    value
      .replaceAll("\\n", "\n")
      .replaceAll("\\r", "\r")
      .replaceAll('\\"', '"')
      .replaceAll("\\'", "'")
      .replaceAll("\\\\", "\\");
  for (const match of source.matchAll(pattern)) {
    pairs.set(decode(match[2]), { value: decode(match[4]), sourcePath });
  }
  return pairs;
};

const parseCategory = (html, expectedRoute) => {
  const $ = load(html);
  const title = cleanText($("title").first().text()).replace(
    /\s+-\s+DO-RAL d\.o\.o\.$/,
    "",
  );
  const archive = $("div[data-elementor-type='product-archive']").first();
  const heading = archive
    .find("h1, h2")
    .filter((_, element) => cleanText($(element).text()) === title)
    .first();
  const description =
    cleanText(
      archive
        .find(".elementor-widget-text-editor .elementor-text-editor")
        .first()
        .text(),
    ) || null;
  const canonical = $("link[rel='canonical']").attr("href");
  if (!title || !heading.length)
    throw new Error(`Could not extract category title ${expectedRoute}`);
  if (
    canonical &&
    new URL(canonical, "https://doral.si").pathname !== expectedRoute
  ) {
    throw new Error(`Unexpected canonical for ${expectedRoute}: ${canonical}`);
  }
  return { title, description };
};

const parseProduct = (html, expectedRoute) => {
  const $ = load(html);
  const title = cleanText($("h1.product_title").first().text());
  const summary = cleanText(
    $(".woocommerce-product-details__short-description").first().text(),
  );
  const description = cleanText(
    $(".opis .elementor-text-editor").first().text(),
  );
  const featureKeys = new Set();
  const features = $(".lastnost-box .elementor-image-box-content")
    .map((_, element) => ({
      label: cleanText($(element).find(".elementor-image-box-title").text()),
      value: cleanText(
        $(element).find(".elementor-image-box-description").text(),
      ),
    }))
    .get()
    .filter(({ label, value }) => {
      const key = `${label}|${value}`;
      if (!label || !value || featureKeys.has(key)) return false;
      featureKeys.add(key);
      return true;
    });
  const assets = [];
  const ogImage = $("meta[property='og:image']").attr("content");
  if (ogImage)
    assets.push({
      kind: "image",
      source: new URL(ogImage, "https://doral.si").pathname,
    });
  $("a[href]").each((_, element) => {
    const href = $(element).attr("href");
    if (href && /\.pdf(?:$|[?#])/i.test(href)) {
      assets.push({
        kind: "document",
        source: new URL(href, "https://doral.si").pathname,
        label: cleanText($(element).text()),
      });
    }
  });
  const canonical = $("link[rel='canonical']").attr("href");
  if (!title || !summary || !description)
    throw new Error(`Could not extract product ${expectedRoute}`);
  if (
    canonical &&
    new URL(canonical, "https://doral.si").pathname !== expectedRoute
  ) {
    throw new Error(`Unexpected canonical for ${expectedRoute}: ${canonical}`);
  }
  return { title, summary, description, features, assets };
};

const provenance = (source, locale, fields, observedAt) => ({
  kind: "v1",
  fields,
  sourcePath: source.file,
  sourceUrl: `https://doral.si${source.route}`,
  sourceLocale: locale,
  observedAt,
});

const baseRecord = ({
  key,
  locale,
  title,
  slug,
  description,
  legacyRoutes,
  sources,
}) => ({
  entityId: `${key}:${locale}`,
  translationKey: key,
  locale,
  status: "review",
  title,
  slug,
  description,
  seo: {
    title,
    ...(description && description.length <= 180 ? { description } : {}),
    noindex: true,
  },
  migration: {
    state: "review",
    note: `First vertical migration slice (${sliceId}); requires human content and route approval.`,
  },
  provenance: sources,
  legacyRoutes,
});

const translatedProvenance = (translation, fields, observedAt) => ({
  kind: "translation",
  fields,
  sourcePath: translation.sourcePath,
  sourceLocale: "en",
  observedAt,
  note: "Imported from V1's generated Croatian mapping; human review required.",
});

const writeJson = async (file, value) => {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, "utf8");
};

assertSafeRoots();
const manifestSource = await readSource("src/data/mirror-manifest.json");
const manifest = JSON.parse(manifestSource.value);
const observedAt = manifest.generatedAt;
const generatedTranslations = await readSource(
  "src/lib/hr-generated-translations.mjs",
);
const sharedTranslations = await readSource("src/lib/internationalization.mjs");
const translations = new Map([
  ...parseStringPairs(
    generatedTranslations.value,
    "src/lib/hr-generated-translations.mjs",
  ),
  ...parseStringPairs(
    sharedTranslations.value,
    "src/lib/internationalization.mjs",
  ),
]);
const sourceFiles = new Map([
  ["src/data/mirror-manifest.json", manifestSource.hash],
  ["src/lib/hr-generated-translations.mjs", generatedTranslations.hash],
  ["src/lib/internationalization.mjs", sharedTranslations.hash],
]);
const records = [];
const assetCandidates = [];
const languageNeutralValues = new Set();
const translationGaps = [];
const findTranslation = (value) => {
  const translation = translations.get(value);
  if (!translation)
    throw new Error(`Missing audited Croatian translation for: ${value}`);
  return translation;
};
const findTranslationOrNeutralMeasure = (value) => {
  const translation = translations.get(value);
  if (translation) return translation;
  if (
    /^\d+(?:[.,]\d+)?\s*(?:l|ml|kg|g|h|min|%)?(?:\s*;\s*\d+(?:[.,]\d+)?\s*(?:l|ml|kg|g|h|min|%)?)*$/i.test(
      value,
    )
  ) {
    languageNeutralValues.add(value);
    return { value, sourcePath: null };
  }
  return null;
};

for (const category of categorySources) {
  const localized = {};
  for (const locale of ["sl", "en"]) {
    const source = category[locale];
    const html = await readSource(source.file);
    sourceFiles.set(source.file, html.hash);
    localized[locale] = parseCategory(html.value, source.route);
    records.push({
      collection: "categories",
      file: `${category.key.split(":")[1]}.${locale}.json`,
      data: {
        ...baseRecord({
          key: category.key,
          locale,
          title: localized[locale].title,
          slug: slugFromRoute(source.route),
          description: localized[locale].description,
          legacyRoutes: [{ path: source.route, disposition: "pending" }],
          sources: [
            provenance(
              source,
              locale,
              [
                "title",
                "slug",
                ...(localized[locale].description ? ["description"] : []),
                "parentKey",
                "order",
                "legacyRoutes",
              ],
              observedAt,
            ),
          ],
        }),
        parentKey: category.parentKey,
        order: category.order,
      },
    });
  }

  const titleTranslation = findTranslation(localized.en.title);
  const descriptionTranslation = localized.en.description
    ? findTranslation(localized.en.description)
    : null;
  const hrRoute = category.en.route.replace(/^\/en\//, "/hr/");
  records.push({
    collection: "categories",
    file: `${category.key.split(":")[1]}.hr.json`,
    data: {
      ...baseRecord({
        key: category.key,
        locale: "hr",
        title: titleTranslation.value,
        slug: slugFromRoute(category.en.route),
        description: descriptionTranslation?.value ?? null,
        legacyRoutes: [{ path: hrRoute, disposition: "pending" }],
        sources: [
          translatedProvenance(titleTranslation, ["title"], observedAt),
          ...(descriptionTranslation
            ? [
                translatedProvenance(
                  descriptionTranslation,
                  ["description"],
                  observedAt,
                ),
              ]
            : []),
          {
            kind: "v1",
            fields: ["slug", "parentKey", "order", "legacyRoutes"],
            sourcePath: "src/pages/[...slug].astro",
            sourceUrl: `https://doral.si${hrRoute}`,
            sourceLocale: "en",
            observedAt,
            note: "V1 generates Croatian paths by replacing the /en/ prefix with /hr/.",
          },
        ],
      }),
      parentKey: category.parentKey,
      order: category.order,
    },
  });
}

for (const product of productSources) {
  const localized = {};
  for (const locale of ["sl", "en"]) {
    const source = product[locale];
    const html = await readSource(source.file);
    sourceFiles.set(source.file, html.hash);
    localized[locale] = parseProduct(html.value, source.route);
    const routes = [{ path: source.route, disposition: "pending" }];
    if (source.duplicateRoute)
      routes.push({ path: source.duplicateRoute, disposition: "pending" });
    records.push({
      collection: "products",
      file: `${product.key.split(":")[1]}.${locale}.json`,
      data: {
        ...baseRecord({
          key: product.key,
          locale,
          title: localized[locale].title,
          slug: slugFromRoute(source.route),
          description: localized[locale].description,
          legacyRoutes: routes,
          sources: [
            provenance(
              source,
              locale,
              [
                "title",
                "slug",
                "description",
                "summary",
                "code",
                "categoryKeys",
                "features",
                "legacyRoutes",
              ],
              observedAt,
            ),
          ],
        }),
        code: product.code,
        categoryKeys: ["category:acrylic-coatings"],
        summary: localized[locale].summary,
        features: localized[locale].features,
        specifications: [],
        images: [],
        documents: [],
        relatedProductKeys: [],
      },
    });

    for (const asset of localized[locale].assets) {
      const sourceFile = path.join("public", asset.source.replace(/^\//, ""));
      let metadata = { exists: false };
      try {
        const fileStat = await stat(absoluteSource(sourceFile));
        const fileValue = await readFile(absoluteSource(sourceFile));
        metadata = {
          exists: true,
          bytes: fileStat.size,
          sha256: sha256(fileValue),
        };
      } catch (error) {
        if (error?.code !== "ENOENT") throw error;
      }
      assetCandidates.push({
        ...asset,
        sourceFile: sourceFile.replaceAll("\\", "/"),
        referencedBy: `${product.key}:${locale}`,
        ...metadata,
      });
    }
  }

  const translatedFields = {
    title: findTranslation(localized.en.title),
    summary: findTranslation(localized.en.summary),
    description: findTranslation(localized.en.description),
  };
  const translatedFeatures = localized.en.features
    .map((feature, index) => {
      const label = translations.get(feature.label);
      const value = findTranslationOrNeutralMeasure(feature.value);
      if (!label || !value) {
        translationGaps.push({
          entityId: `${product.key}:hr`,
          field: `features.${index}`,
          label: feature.label,
          value: feature.value,
          missing: [!label ? "label" : null, !value ? "value" : null].filter(
            Boolean,
          ),
          action:
            "Feature omitted from HR staging record; human translation required.",
        });
        return null;
      }
      return { label: label.value, value: value.value };
    })
    .filter(Boolean);
  const hrRoute = product.en.route.replace(/^\/en\//, "/hr/");
  records.push({
    collection: "products",
    file: `${product.key.split(":")[1]}.hr.json`,
    data: {
      ...baseRecord({
        key: product.key,
        locale: "hr",
        title: translatedFields.title.value,
        slug: slugFromRoute(product.en.route),
        description: translatedFields.description.value,
        legacyRoutes: [{ path: hrRoute, disposition: "pending" }],
        sources: [
          translatedProvenance(translatedFields.title, ["title"], observedAt),
          translatedProvenance(
            translatedFields.summary,
            ["summary"],
            observedAt,
          ),
          translatedProvenance(
            translatedFields.description,
            ["description"],
            observedAt,
          ),
          {
            kind: "translation",
            fields: ["features"],
            sourcePath: "src/lib/hr-generated-translations.mjs",
            sourceLocale: "en",
            observedAt,
            note: "Feature labels and translatable values came from V1 mappings; human review required.",
          },
          {
            kind: "v1",
            fields: ["features"],
            sourcePath: product.en.file,
            sourceUrl: `https://doral.si${product.en.route}`,
            sourceLocale: "en",
            observedAt,
            note: "Language-neutral numeric measure values are retained unchanged.",
          },
          {
            kind: "v1",
            fields: ["slug", "code", "categoryKeys", "legacyRoutes"],
            sourcePath: "src/pages/[...slug].astro",
            sourceUrl: `https://doral.si${hrRoute}`,
            sourceLocale: "en",
            observedAt,
            note: "V1 generates Croatian paths and content from the English route.",
          },
        ],
      }),
      code: product.code,
      categoryKeys: ["category:acrylic-coatings"],
      summary: translatedFields.summary.value,
      features: translatedFeatures,
      specifications: [],
      images: [],
      documents: [],
      relatedProductKeys: [],
    },
  });
}

for (const record of records) {
  await writeJson(
    path.join(contentRoot, record.collection, record.file),
    record.data,
  );
}

const uniqueAssetMap = new Map();
for (const asset of assetCandidates) {
  const key = `${asset.kind}|${asset.source}`;
  const existing = uniqueAssetMap.get(key);
  if (existing) {
    existing.referencedBy.push(asset.referencedBy);
  } else {
    uniqueAssetMap.set(key, {
      ...asset,
      referencedBy: [asset.referencedBy],
    });
  }
}
const uniqueAssets = [...uniqueAssetMap.values()];
await writeJson(path.join(outputRoot, "asset-candidates.json"), {
  schemaVersion: 1,
  copied: false,
  note: "Stage 3 records candidates only. Copying is deferred to the approved asset stage.",
  assets: uniqueAssets,
});

await writeJson(path.join(outputRoot, "EXTRACTION_REPORT.json"), {
  schemaVersion: 1,
  sliceId,
  scope:
    "First vertical migration slice; staging only; no publication or asset copy.",
  sourceRoot,
  outputRoot,
  readOnlyVerification:
    "See READ_ONLY_VERIFICATION.json generated by the PowerShell wrapper.",
  sourceSnapshotObservedAt: observedAt,
  sourceFiles: [...sourceFiles].map(([file, hash]) => ({ file, sha256: hash })),
  records: {
    total: records.length,
    categories: records.filter((record) => record.collection === "categories")
      .length,
    products: records.filter((record) => record.collection === "products")
      .length,
    locales: Object.fromEntries(
      ["sl", "en", "hr"].map((locale) => [
        locale,
        records.filter((record) => record.data.locale === locale).length,
      ]),
    ),
  },
  reviewRequired: [
    "Canonical and redirect dispositions remain pending.",
    "Croatian copy comes from V1 generated mappings and requires human review.",
    "SL and EN product descriptions differ in meaning and require owner review.",
    "Images and documents are candidates only; no asset was copied.",
  ],
  languageNeutralValues: [...languageNeutralValues].sort(),
  translationGaps,
});

console.log(
  JSON.stringify(
    {
      outputRoot,
      records: records.length,
      assetCandidates: uniqueAssets.length,
    },
    null,
    2,
  ),
);
