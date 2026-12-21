import { locales, type Locale } from "@/types/site";

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export function localeFromPath(pathname: string): Locale {
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  return firstSegment === "en" || firstSegment === "hr" ? firstSegment : "sl";
}

export function homePath(locale: Locale): string {
  return locale === "sl" ? "/" : `/${locale}/`;
}

export function htmlLanguage(locale: Locale): string {
  return locale === "sl" ? "sl-SI" : locale === "hr" ? "hr-HR" : "en";
}

export function categoryBasePath(locale: Locale): string {
  if (locale === "sl") return "/kategorija-izdelka";
  return `/${locale}/product-category`;
}

export function productBasePath(locale: Locale): string {
  if (locale === "sl") return "/izdelek";
  return `/${locale}/product`;
}

export function categoryUrl(locale: Locale, slugPath: string): string {
  const normalized = slugPath.replace(/^\/+|\/+$/g, "");
  return `${categoryBasePath(locale)}/${normalized}/`;
}

export function productUrl(locale: Locale, slug: string): string {
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  return `${productBasePath(locale)}/${normalized}/`;
}

export function referenceUrl(locale: Locale, slug: string): string {
  const normalized = slug.replace(/^\/+|\/+$/g, "");
  const localePrefix = locale === "sl" ? "" : `/${locale}`;
  return `${localePrefix}/portfolio/${normalized}/`;
}

export function referenceIndexUrl(locale: Locale): string {
  if (locale === "sl") return "/reference/";
  return locale === "en" ? "/en/references/" : "/hr/references/";
}

export function contactUrl(locale: Locale): string {
  if (locale === "sl") return "/kontakt/";
  return `/${locale}/contact/`;
}

export function pageUrl(locale: Locale, slugPath: string): string {
  const normalized = slugPath.replace(/^\/+|\/+$/g, "");
  const localePrefix = locale === "sl" ? "" : `/${locale}`;
  return `${localePrefix}/${normalized}/`;
}
