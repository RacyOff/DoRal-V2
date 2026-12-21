import { getCollection } from "astro:content";

import type { Reference } from "@/content-model/schemas";
import { referenceIndexUrl, referenceUrl } from "@/i18n/utils";
import type { AlternateLink, Locale } from "@/types/site";
import {
  getLocalizedAlternates,
  isBuildRenderableRecord,
} from "@/i18n/resolver";

export interface ReferenceEntry {
  data: Reference;
  href: string;
}

export async function loadReferences(): Promise<ReferenceEntry[]> {
  const entries = await getCollection("references");

  return entries
    .map((entry) => ({
      data: entry.data,
      href: referenceUrl(entry.data.locale, entry.data.slug),
    }))
    .filter((entry) => isBuildRenderableRecord(entry.data))
    .sort((a, b) => a.data.order - b.data.order);
}

export function getReferenceAlternates(
  references: ReferenceEntry[],
  translationKey: string,
): AlternateLink[] {
  return getLocalizedAlternates(
    references.map((entry) => entry.data),
    translationKey,
    (record) =>
      references.find(
        (entry) =>
          entry.data.translationKey === record.translationKey &&
          entry.data.locale === record.locale,
      )?.href ?? referenceUrl(record.locale, record.slug),
  );
}

export function getReferenceIndexAlternates(): AlternateLink[] {
  return (["sl", "en", "hr"] satisfies Locale[]).map((locale) => ({
    locale,
    href: referenceIndexUrl(locale),
  }));
}

export async function getReferencesForLocale(locale: Locale) {
  const references = await loadReferences();
  return references.filter((entry) => entry.data.locale === locale);
}

export async function getReferenceStaticPathsForLocale(locale: Locale) {
  const references = await loadReferences();

  return references
    .filter((entry) => entry.data.locale === locale)
    .map((reference) => ({
      params: { slug: reference.data.slug },
      props: {
        reference,
        alternates: getReferenceAlternates(
          references,
          reference.data.translationKey,
        ),
      },
    }));
}
