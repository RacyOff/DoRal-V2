import { getCollection } from "astro:content";

import type {
  Category,
  Page,
  Product,
  Publication,
} from "@/content-model/schemas";
import publicationCatalogData from "@/data/publication-catalog.json";
import { homePath, pageUrl } from "@/i18n/utils";
import type { AlternateLink, Locale } from "@/types/site";
import {
  getLocalizedAlternates,
  getLocalizedNavigationAlternates,
  isBuildRenderableRecord,
} from "@/i18n/resolver";

export interface SitePageEntry {
  data: Page;
  slugPath: string;
  href: string;
}

export interface PageDocumentCard {
  title: string;
  href: string;
  image: string;
  download?: boolean;
}

const publicationCatalog = publicationCatalogData as Record<
  Locale | "shared",
  Record<string, PageDocumentCard[]>
>;

type DocumentType = NonNullable<Page["documentFilter"]>["type"];

function documentType(document: Product["documents"][number]): DocumentType {
  const filename = document.href.split("/").at(-1) ?? "";
  if (/(^|[-_])letak(?:[-_.]|$)/i.test(filename)) return "flyer";
  if (/brochure|brosura|brošura/i.test(filename)) return "brochure";
  if (/^(letak|flyer)/i.test(document.label)) return "flyer";
  if (/barvna karta|colour chart|color chart/i.test(document.label)) {
    return "colour-chart";
  }
  return "brochure";
}

function coverPath(href: string): string {
  const filename = href.split("/").at(-1) ?? "document.pdf";
  return `/media/publications/${filename.replace(/\.pdf$/i, ".webp")}`;
}

function documentPrefix(locale: Locale, type: DocumentType): string {
  const prefixes = {
    sl: {
      brochure: "Brošura",
      flyer: "Letak",
      "colour-chart": "Barvna karta",
    },
    en: {
      brochure: "Brochure",
      flyer: "Flyer",
      "colour-chart": "Colour chart",
    },
    hr: {
      brochure: "Brošura",
      flyer: "Letak",
      "colour-chart": "Karta boja",
    },
  };
  return prefixes[locale][type];
}

function buildCategoryRootResolver(categories: Category[]) {
  const byLocaleAndKey = new Map(
    categories.map((category) => [
      `${category.locale}:${category.translationKey}`,
      category,
    ]),
  );

  return (locale: Locale, categoryKey: string): string | undefined => {
    const visited = new Set<string>();
    let current = byLocaleAndKey.get(`${locale}:${categoryKey}`);
    while (current?.parentKey && !visited.has(current.translationKey)) {
      visited.add(current.translationKey);
      current = byLocaleAndKey.get(`${locale}:${current.parentKey}`);
    }
    return current?.translationKey;
  };
}

function getDocumentCards(
  page: Page,
  categories: Category[],
  products: Product[],
  publications: Publication[],
): PageDocumentCard[] {
  const exactCards = publicationCatalog[page.locale]?.[page.translationKey];
  if (exactCards) {
    return [
      ...exactCards,
      ...(publicationCatalog.shared[page.translationKey] ?? []),
    ];
  }

  const filter = page.documentFilter;
  if (!filter) return [];
  const filterTypes = [filter.type, ...(filter.additionalTypes ?? [])];

  const resolveRoot = buildCategoryRootResolver(categories);
  const rootKey =
    filter.sector === "wood"
      ? "category:paints-and-coatings-for-wood"
      : "category:paints-and-coatings-for-metal";
  const cards = new Map<string, PageDocumentCard>();
  const belongsToSector = (locale: Locale, categoryKeys: string[]) =>
    categoryKeys.some((key) => resolveRoot(locale, key) === rootKey);

  for (const product of products) {
    if (
      product.locale !== page.locale ||
      !belongsToSector(product.locale, product.categoryKeys)
    ) {
      continue;
    }

    for (const document of product.documents) {
      if (
        document.kind !== "brochure" ||
        !filterTypes.includes(documentType(document))
      ) {
        continue;
      }

      cards.set(document.href, {
        title: `${documentPrefix(page.locale, filter.type)} ${product.title}`,
        href: document.href,
        image: coverPath(document.href),
      });
    }
  }

  for (const publication of publications) {
    if (
      publication.locale !== page.locale ||
      !belongsToSector(publication.locale, publication.categoryKeys) ||
      !filterTypes.includes(documentType(publication.document))
    ) {
      continue;
    }

    cards.set(publication.document.href, {
      title: publication.title,
      href: publication.document.href,
      image: publication.cover?.src ?? coverPath(publication.document.href),
    });
  }

  return [...cards.values()].sort((a, b) => a.title.localeCompare(b.title));
}

async function loadPages(): Promise<SitePageEntry[]> {
  const entries = await getCollection("pages");
  const byLocaleAndKey = new Map<string, Page>();

  for (const entry of entries) {
    byLocaleAndKey.set(
      `${entry.data.locale}:${entry.data.translationKey}`,
      entry.data,
    );
  }

  const buildSlugPath = (page: Page): string => {
    const segments: string[] = [];
    const visited = new Set<string>();
    let current: Page | undefined = page;

    while (current) {
      if (visited.has(current.translationKey)) break;
      visited.add(current.translationKey);
      segments.unshift(current.slug);
      current = current.parentKey
        ? byLocaleAndKey.get(`${page.locale}:${current.parentKey}`)
        : undefined;
    }

    return segments.join("/");
  };

  return entries.map((entry) => {
    const slugPath = buildSlugPath(entry.data);
    return {
      data: entry.data,
      slugPath,
      href: pageUrl(entry.data.locale, slugPath),
    };
  });
}

export function getPageAlternates(
  pages: SitePageEntry[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedAlternates(
    pages.map((page) => page.data),
    translationKey,
    (record) =>
      pages.find(
        (page) =>
          page.data.translationKey === record.translationKey &&
          page.data.locale === record.locale,
      )?.href ?? pageUrl(record.locale, record.slug),
  );
}

export function getPageLanguageAlternates(
  pages: SitePageEntry[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedNavigationAlternates(
    pages.map((page) => page.data),
    translationKey,
    (record) =>
      pages.find(
        (page) =>
          page.data.translationKey === record.translationKey &&
          page.data.locale === record.locale,
      )?.href ?? pageUrl(record.locale, record.slug),
  );
}

export function getPageBreadcrumbs(
  pages: SitePageEntry[],
  page: SitePageEntry,
  homeLabel: string,
): { label: string; href: string }[] {
  const byKey = new Map(
    pages
      .filter((candidate) => candidate.data.locale === page.data.locale)
      .map((candidate) => [candidate.data.translationKey, candidate]),
  );
  const trail: { label: string; href: string }[] = [];
  const visited = new Set<string>();
  let current: SitePageEntry | undefined = page;

  while (current) {
    if (visited.has(current.data.translationKey)) break;
    visited.add(current.data.translationKey);
    trail.unshift({
      label: current.data.navigationTitle ?? current.data.title,
      href: current.href,
    });
    current = current.data.parentKey
      ? byKey.get(current.data.parentKey)
      : undefined;
  }

  return [{ label: homeLabel, href: homePath(page.data.locale) }, ...trail];
}

export function getChildPages(
  pages: SitePageEntry[],
  parent: SitePageEntry,
): SitePageEntry[] {
  return pages
    .filter(
      (page) =>
        page.data.locale === parent.data.locale &&
        page.data.parentKey === parent.data.translationKey &&
        !page.data.navigationHidden,
    )
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getPageStaticPathsForLocale(locale: Locale) {
  const [pages, categoryEntries, productEntries, publicationEntries] =
    await Promise.all([
      loadPages(),
      getCollection("categories"),
      getCollection("products"),
      getCollection("publications"),
    ]);
  const categories = categoryEntries.map((entry) => entry.data);
  const products = productEntries.map((entry) => entry.data);
  const publications = publicationEntries.map((entry) => entry.data);
  return pages
    .filter(
      (page) =>
        page.data.locale === locale && isBuildRenderableRecord(page.data),
    )
    .map((page) => ({
      params: { slug: page.slugPath },
      props: {
        page,
        childPages: getChildPages(pages, page),
        documents: getDocumentCards(
          page.data,
          categories,
          products,
          publications,
        ),
        alternates: getPageAlternates(pages, page.data.translationKey),
        languageAlternates: getPageLanguageAlternates(
          pages,
          page.data.translationKey,
        ),
        allPages: pages,
      },
    }));
}
