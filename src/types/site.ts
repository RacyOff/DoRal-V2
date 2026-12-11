export const locales = ["sl", "en", "hr"] as const;

export type Locale = (typeof locales)[number];

export type LocalizedText = Record<Locale, string>;

export interface AlternateLink {
  locale: Locale;
  href: string;
}
