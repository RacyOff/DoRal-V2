import type { AlternateLink, Locale } from "@/types/site";

export interface LocalizedRecord {
  locale: Locale;
  translationKey: string;
  slug: string;
  status: "draft" | "review" | "published" | "retired";
  migration: {
    state: "inventory" | "extracted" | "review" | "approved";
  };
  seo: {
    noindex: boolean;
  };
}

export interface LocalizedResolution<T extends LocalizedRecord> {
  record: T;
  sourceLocale: Locale;
  fallbackUsed: boolean;
  availableLocales: Locale[];
  resolvedByLocale: Partial<Record<Locale, T>>;
}

const fallbackOrder: readonly Locale[] = ["sl", "en", "hr"];

export function isIndexableLocalizedRecord(record: LocalizedRecord): boolean {
  return (
    record.status === "published" &&
    record.migration.state === "approved" &&
    !record.seo.noindex
  );
}

export function isBuildRenderableRecord(record: LocalizedRecord): boolean {
  return (
    record.status !== "draft" &&
    record.status !== "retired" &&
    (record.status !== "review" || record.seo.noindex)
  );
}

export function getAvailableLocales<T extends LocalizedRecord>(
  records: readonly T[],
  translationKey: string,
): Locale[] {
  return [
    ...new Set(
      records
        .filter(
          (record) =>
            record.translationKey === translationKey &&
            record.status !== "retired",
        )
        .map((record) => record.locale),
    ),
  ];
}

export function resolveLocalizedRecord<T extends LocalizedRecord>(
  records: readonly T[],
  requestedLocale: Locale,
  translationKey: string,
): LocalizedResolution<T> | undefined {
  const matching = records.filter(
    (record) =>
      record.translationKey === translationKey && record.status !== "retired",
  );
  const resolvedByLocale: Partial<Record<Locale, T>> = {};

  for (const record of matching) {
    resolvedByLocale[record.locale] = record;
  }

  const exact = resolvedByLocale[requestedLocale];
  if (exact) {
    return {
      record: exact,
      sourceLocale: requestedLocale,
      fallbackUsed: false,
      availableLocales: getAvailableLocales(records, translationKey),
      resolvedByLocale,
    };
  }

  const candidates = [requestedLocale, ...fallbackOrder].filter(
    (locale, index, locales) => locales.indexOf(locale) === index,
  );
  for (const locale of candidates) {
    const fallback = resolvedByLocale[locale];
    if (fallback) {
      return {
        record: fallback,
        sourceLocale: locale,
        fallbackUsed: locale !== requestedLocale,
        availableLocales: getAvailableLocales(records, translationKey),
        resolvedByLocale,
      };
    }
  }

  return undefined;
}

export function getLocalizedAlternates<T extends LocalizedRecord>(
  records: readonly T[],
  translationKey: string,
  hrefFor: (record: T) => string,
): AlternateLink[] {
  return records
    .filter(
      (record) =>
        record.translationKey === translationKey && record.status !== "retired",
    )
    .filter(isIndexableLocalizedRecord)
    .map((record) => ({
      locale: record.locale,
      href: hrefFor(record),
    }));
}

/**
 * Returns links for the visible language switcher.
 *
 * Navigation availability is intentionally separate from SEO indexability:
 * review/noindex records can still have buildable preview routes and must not
 * disappear from the language switcher when their localized page exists.
 */
export function getLocalizedNavigationAlternates<T extends LocalizedRecord>(
  records: readonly T[],
  translationKey: string,
  hrefFor: (record: T) => string,
): AlternateLink[] {
  return records
    .filter((record) => record.translationKey === translationKey)
    .filter(isBuildRenderableRecord)
    .map((record) => ({
      locale: record.locale,
      href: hrefFor(record),
    }));
}
