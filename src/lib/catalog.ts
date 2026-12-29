import { getCollection } from "astro:content";

import {
  categorySchema,
  productSchema,
  type Category,
  type Product,
} from "@/content-model/schemas";
import { categoryUrl, homePath, productUrl } from "@/i18n/utils";
import {
  getLocalizedAlternates,
  getLocalizedNavigationAlternates,
  isBuildRenderableRecord,
  resolveLocalizedRecord,
} from "@/i18n/resolver";
import { locales, type AlternateLink, type Locale } from "@/types/site";

export interface CatalogCategory {
  data: Category;
  slugPath: string;
  href: string;
  isStaged: boolean;
}

export interface CatalogProduct {
  data: Product;
  href: string;
  isStaged: boolean;
  sourceLocale?: Locale;
  fallbackUsed?: boolean;
}

export interface CatalogDataset {
  categories: CatalogCategory[];
  products: CatalogProduct[];
  source: "content" | "staging";
}

const stagedCategoryModules = import.meta.glob<Record<string, unknown>>(
  "../../staging/vertical-slice-01/content/categories/*.json",
  { eager: true, import: "default" },
);

const stagedProductModules = import.meta.glob<Record<string, unknown>>(
  "../../staging/vertical-slice-01/content/products/*.json",
  { eager: true, import: "default" },
);

function parseStagedModules<T>(
  modules: Record<string, Record<string, unknown>>,
  schema: { parse: (input: unknown) => T },
): T[] {
  return Object.entries(modules)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, raw]) => schema.parse(raw));
}

let cachedDataset: Promise<CatalogDataset> | undefined;

/**
 * Loads categories and products from Astro Content Collections, falling back
 * to the read-only staging slice while production `src/content/` is empty.
 */
export async function loadCatalog(): Promise<CatalogDataset> {
  if (!cachedDataset) {
    cachedDataset = (async () => {
      const [contentCategories, contentProducts] = await Promise.all([
        getCollection("categories"),
        getCollection("products"),
      ]);

      const usingContent =
        contentCategories.length > 0 || contentProducts.length > 0;

      const rawCategories: Category[] = usingContent
        ? contentCategories.map((entry) => entry.data)
        : parseStagedModules(stagedCategoryModules, categorySchema);

      const rawProducts: Product[] = usingContent
        ? contentProducts.map((entry) => entry.data)
        : parseStagedModules(stagedProductModules, productSchema);

      const byLocaleAndKey = new Map<string, Category>();
      for (const category of rawCategories) {
        byLocaleAndKey.set(
          `${category.locale}:${category.translationKey}`,
          category,
        );
      }

      const buildSlugPath = (category: Category): string => {
        const segments: string[] = [];
        const visited = new Set<string>();
        let current: Category | undefined = category;
        while (current) {
          if (visited.has(current.translationKey)) break;
          visited.add(current.translationKey);
          segments.unshift(current.slug);
          current = current.parentKey
            ? byLocaleAndKey.get(`${category.locale}:${current.parentKey}`)
            : undefined;
        }
        return segments.join("/");
      };

      const categories: CatalogCategory[] = rawCategories.map((data) => {
        const slugPath = buildSlugPath(data);
        return {
          data,
          slugPath,
          href: categoryUrl(data.locale, slugPath),
          isStaged: !usingContent,
        };
      });

      const products: CatalogProduct[] = rawProducts.map((data) => ({
        data,
        href: productUrl(data.locale, data.slug),
        isStaged: !usingContent,
      }));

      return {
        categories,
        products,
        source: usingContent ? "content" : "staging",
      };
    })();
  }
  return cachedDataset;
}

export function getCategoryAlternates(
  categories: CatalogCategory[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedAlternates(
    categories.map((item) => item.data),
    translationKey,
    (record) =>
      categories.find(
        (item) =>
          item.data.translationKey === record.translationKey &&
          item.data.locale === record.locale,
      )?.href ?? categoryUrl(record.locale, record.slug),
  );
}

export function getCategoryLanguageAlternates(
  categories: CatalogCategory[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedNavigationAlternates(
    categories.map((item) => item.data),
    translationKey,
    (record) =>
      categories.find(
        (item) =>
          item.data.translationKey === record.translationKey &&
          item.data.locale === record.locale,
      )?.href ?? categoryUrl(record.locale, record.slug),
  );
}

export function getProductAlternates(
  products: CatalogProduct[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedAlternates(
    products.map((item) => item.data),
    translationKey,
    (record) =>
      products.find(
        (item) =>
          item.data.translationKey === record.translationKey &&
          item.data.locale === record.locale,
      )?.href ?? productUrl(record.locale, record.slug),
  );
}

export function getProductLanguageAlternates(
  products: CatalogProduct[],
  translationKey: string,
): AlternateLink[] {
  const records = products.map((item) => item.data);

  return locales.flatMap((locale) => {
    const resolution = resolveLocalizedRecord(records, locale, translationKey);
    if (!resolution || !isBuildRenderableRecord(resolution.record)) return [];

    return [
      {
        locale,
        href: productUrl(locale, resolution.record.slug),
      },
    ];
  });
}

export function getCategoryBreadcrumbs(
  categories: CatalogCategory[],
  category: CatalogCategory,
  homeLabel: string,
): { label: string; href: string }[] {
  const byKey = new Map(
    categories
      .filter((item) => item.data.locale === category.data.locale)
      .map((item) => [item.data.translationKey, item]),
  );
  const trail: { label: string; href: string }[] = [];
  const visited = new Set<string>();
  let current: CatalogCategory | undefined = category;
  while (current) {
    if (visited.has(current.data.translationKey)) break;
    visited.add(current.data.translationKey);
    trail.unshift({ label: current.data.title, href: current.href });
    current = current.data.parentKey
      ? byKey.get(current.data.parentKey)
      : undefined;
  }
  return [{ label: homeLabel, href: homePath(category.data.locale) }, ...trail];
}

export function getChildCategories(
  categories: CatalogCategory[],
  parentCategory: CatalogCategory,
): CatalogCategory[] {
  return categories
    .filter(
      (item) =>
        item.data.locale === parentCategory.data.locale &&
        item.data.parentKey === parentCategory.data.translationKey,
    )
    .sort((a, b) => a.data.order - b.data.order);
}

const sourceProductOrder: Record<string, readonly string[]> = {
  "category:water-materials-lignovit": [
    "product:lignovit-primo",
    "product:lignovit-lasur",
    "product:lignovit-plus",
    "product:lignovit-spritzfertig-ng",
    "product:lignovit-sperrgrund",
    "product:lignovit-color-stq-1",
    "product:lignovit-ultramatt",
    "product:lignovit-platin",
    "product:lignovit-terra",
    "product:lignovit-protect-system",
    "product:lignovit-interior-uv-100",
  ],
  "category:solvent-materials-pullex": [
    "product:pullex-impragnier-grund",
    "product:pullex-plus-lasur",
    "product:pullex-3-in-1",
    "product:pullex-holzol",
    "product:pullex-silverwood",
    "product:pullex-bodenol",
    "product:pullex-teakol",
  ],
};

export function getCategoryProducts(
  products: CatalogProduct[],
  category: CatalogCategory,
): CatalogProduct[] {
  const categoryProducts = products.filter(
    (item) =>
      item.data.locale === category.data.locale &&
      item.data.categoryKeys.includes(category.data.translationKey),
  );
  const orderedKeys = sourceProductOrder[category.data.translationKey];

  if (!orderedKeys) {
    return categoryProducts.sort((a, b) =>
      a.data.title.localeCompare(b.data.title),
    );
  }

  const orderByKey = new Map(orderedKeys.map((key, index) => [key, index]));
  return categoryProducts.sort((a, b) => {
    const aOrder = orderByKey.get(a.data.translationKey);
    const bOrder = orderByKey.get(b.data.translationKey);
    if (aOrder !== undefined || bOrder !== undefined) {
      return (
        (aOrder ?? Number.MAX_SAFE_INTEGER) -
        (bOrder ?? Number.MAX_SAFE_INTEGER)
      );
    }
    return a.data.title.localeCompare(b.data.title);
  });
}

export function resolveProductImages(
  product: CatalogProduct,
): Product["images"] {
  if (product.data.images.length > 0) return product.data.images;
  if (
    product.isStaged &&
    (product.data.translationKey === "product:pgfa3051" ||
      product.data.translationKey === "product:pgsc5100-a")
  ) {
    return [
      {
        src: "/media/products/icro-acrylic-white.jpg",
        alt: product.data.title,
        width: 1024,
        height: 1024,
      },
    ];
  }
  return [];
}

const stagedCategoryImageMap: Record<string, string> = {
  "category:paints-and-coatings-for-wood":
    "/media/categories/wood-exterior.jpg",
  "category:internal-coatings": "/media/categories/wood-internal.jpg",
  "category:general-use": "/media/categories/wood-general-use.jpg",
  "category:acrylic-coatings": "/media/categories/wood-acrylic.jpg",
};

export function resolveCategoryImage(
  category: CatalogCategory,
): Category["image"] | undefined {
  if (category.data.image) return category.data.image;
  const src = stagedCategoryImageMap[category.data.translationKey];
  if (!src) return undefined;
  return {
    src,
    alt: category.data.title,
    width: 520,
    height: 350,
  };
}

export function inquiryAnchorPath(locale: Locale): string {
  if (locale === "sl") return "/kontakt/#povprasevanje";
  if (locale === "en") return "/en/contact/#inquiry";
  return "/hr/contact/#upit";
}

export async function getCategoryStaticPathsForLocale(locale: Locale) {
  const { categories, products } = await loadCatalog();
  return categories
    .filter(
      (category) =>
        category.data.locale === locale &&
        isBuildRenderableRecord(category.data),
    )
    .map((category) => ({
      params: { slug: category.slugPath },
      props: {
        category,
        subcategories: getChildCategories(categories, category),
        products: getCategoryProducts(products, category),
        alternates: getCategoryAlternates(
          categories,
          category.data.translationKey,
        ),
        languageAlternates: getCategoryLanguageAlternates(
          categories,
          category.data.translationKey,
        ),
        allCategories: categories,
      },
    }));
}

export async function getProductStaticPathsForLocale(locale: Locale) {
  const { categories, products } = await loadCatalog();
  const keys = [
    ...new Set(
      products
        .filter((product) => isBuildRenderableRecord(product.data))
        .map((product) => product.data.translationKey),
    ),
  ];
  return keys
    .map((translationKey) => {
      const resolution = resolveLocalizedRecord(
        products.map((item) => item.data),
        locale,
        translationKey,
      );
      if (!resolution) return undefined;
      const source = resolution.record;
      const product: CatalogProduct = {
        data: source,
        href: productUrl(locale, source.slug),
        isStaged: false,
        sourceLocale: resolution.sourceLocale,
        fallbackUsed: resolution.fallbackUsed,
      };
      let productCategories = categories.filter(
        (cat) =>
          cat.data.locale === locale &&
          source.categoryKeys.includes(cat.data.translationKey),
      );
      if (productCategories.length === 0) {
        productCategories = categories.filter(
          (cat) =>
            cat.data.locale === source.locale &&
            source.categoryKeys.includes(cat.data.translationKey),
        );
      }
      const relatedProducts = source.relatedProductKeys
        .map((relatedKey) =>
          resolveLocalizedRecord(
            products.map((item) => item.data),
            locale,
            relatedKey,
          ),
        )
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
        .map((item) => ({
          data: item.record,
          href: productUrl(locale, item.record.slug),
          isStaged: false,
          sourceLocale: item.sourceLocale,
          fallbackUsed: item.fallbackUsed,
        }));
      return {
        params: { slug: source.slug },
        props: {
          product,
          productCategories,
          relatedProducts,
          alternates: getProductAlternates(
            products,
            product.data.translationKey,
          ),
          languageAlternates: getProductLanguageAlternates(
            products,
            product.data.translationKey,
          ),
          allCategories: categories,
        },
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
}
