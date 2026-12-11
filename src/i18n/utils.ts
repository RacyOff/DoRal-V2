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
