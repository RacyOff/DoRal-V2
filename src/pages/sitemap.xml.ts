import { getCollection } from "astro:content";

import { isIndexableLocalizedRecord } from "@/i18n/resolver";
import { categoryUrl, pageUrl, productUrl, referenceUrl } from "@/i18n/utils";
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ site }) => {
  const [categories, products, pages, references] = await Promise.all([
    getCollection("categories"),
    getCollection("products"),
    getCollection("pages"),
    getCollection("references"),
  ]);

  const paths = new Set<string>(["/", "/en/", "/hr/", "/reference/", "/en/references/", "/hr/references/", "/kontakt/", "/en/contact/", "/hr/contact/"]);

  for (const entry of categories) {
    if (!isIndexableLocalizedRecord(entry.data)) continue;
    const segments: string[] = [];
    const visited = new Set<string>();
    let current: (typeof categories)[number]["data"] | undefined = entry.data;

    while (current) {
      if (visited.has(current.translationKey)) break;
      visited.add(current.translationKey);
      segments.unshift(current.slug);
      if (!current.parentKey) break;
      const parentKey: string | null = current.parentKey;
      current = categories.find(
        (candidate) =>
          candidate.data.locale === entry.data.locale &&
          candidate.data.translationKey === parentKey,
      )?.data;
    }

    paths.add(categoryUrl(entry.data.locale, segments.join("/")));
  }

  for (const entry of products) {
    if (isIndexableLocalizedRecord(entry.data)) {
      paths.add(productUrl(entry.data.locale, entry.data.slug));
    }
  }

  for (const entry of pages) {
    if (!isIndexableLocalizedRecord(entry.data)) continue;
    const segments: string[] = [];
    const visited = new Set<string>();
    let current: (typeof pages)[number]["data"] | undefined = entry.data;

    while (current) {
      if (visited.has(current.translationKey)) break;
      visited.add(current.translationKey);
      segments.unshift(current.slug);
      if (!current.parentKey) break;
      const parentKey: string | null = current.parentKey;
      current = pages.find(
        (candidate) =>
          candidate.data.locale === entry.data.locale &&
          candidate.data.translationKey === parentKey,
      )?.data;
    }

    paths.add(pageUrl(entry.data.locale, segments.join("/")));
  }

  for (const entry of references) {
    if (isIndexableLocalizedRecord(entry.data)) {
      paths.add(referenceUrl(entry.data.locale, entry.data.slug));
    }
  }

  const origin = site ?? new URL("https://doral.si");
  const urls = [...paths]
    .sort()
    .map(
      (path) =>
        `  <url>\n    <loc>${new URL(path, origin).toString()}</loc>\n  </url>`,
    )
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    },
  );
};
