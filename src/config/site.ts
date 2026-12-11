import type { Locale, LocalizedText } from "@/types/site";

export const site = {
  name: "DoRal",
  url: "https://doral.si",
  defaultLocale: "sl" satisfies Locale,
  locales: ["sl", "en", "hr"] as const,
} as const;

export interface NavigationItem {
  label: LocalizedText;
  href: LocalizedText;
}

// Add entries only after their canonical routes are implemented. This keeps
// the foundation free of placeholder links that return 404.
export const navigation: NavigationItem[] = [];
