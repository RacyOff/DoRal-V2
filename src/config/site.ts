import { categoryUrl } from "@/i18n/utils";
import type { Locale, LocalizedText } from "@/types/site";

export const site = {
  name: "DO-RAL",
  legalName: "DO-RAL d.o.o.",
  url: "https://doral.si",
  defaultLocale: "sl" satisfies Locale,
  locales: ["sl", "en", "hr"] as const,
  contact: {
    phoneDisplay: "059 335 340",
    phoneHref: "tel:+38659335340",
    email: "info@doral.si",
    street: "Kidričeva cesta 94",
    postalCity: "4220 Škofja Loka",
    country: {
      sl: "Slovenija",
      en: "Slovenia",
      hr: "Slovenija",
    } satisfies LocalizedText,
    facebookUrl: "https://www.facebook.com/doral.barve/",
  },
} as const;

export interface MenuNode {
  label: string;
  href: string;
  children?: readonly MenuNode[];
}

const woodRoot = (locale: Locale) =>
  categoryUrl(
    locale,
    locale === "sl"
      ? "barve-in-premazi-za-les"
      : "paints-and-coatings-for-wood",
  );

const woodInternal = (locale: Locale) =>
  categoryUrl(
    locale,
    locale === "sl"
      ? "barve-in-premazi-za-les/notranji-premazi"
      : "paints-and-coatings-for-wood/internal-coatings",
  );

const woodGeneralUse = (locale: Locale) =>
  categoryUrl(
    locale,
    locale === "sl"
      ? "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba"
      : "paints-and-coatings-for-wood/internal-coatings/general-use",
  );

const woodAcrylic = (locale: Locale) =>
  categoryUrl(
    locale,
    locale === "sl"
      ? "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/akrilni-premazi"
      : "paints-and-coatings-for-wood/internal-coatings/general-use/acrylic-coatings",
  );

const homeAnchor = (locale: Locale, anchor: string) =>
  locale === "sl" ? `/#${anchor}` : `/${locale}/#${anchor}`;

export const mainMenuByLocale: Record<Locale, readonly MenuNode[]> = {
  sl: [
    {
      label: "Barve in premazi",
      href: woodRoot("sl"),
      children: [
        {
          label: "Les",
          href: woodRoot("sl"),
          children: [
            {
              label: "Protipožarna lesna zaščita",
              href: homeAnchor("sl", "povprasevanje"),
              children: [
                {
                  label: "Notranja zaščita",
                  href: homeAnchor("sl", "povprasevanje"),
                },
                {
                  label: "Zunanja zaščita",
                  href: homeAnchor("sl", "povprasevanje"),
                },
              ],
            },
            {
              label: "Notranji premazi",
              href: woodInternal("sl"),
              children: [
                {
                  label: "Splošna uporaba",
                  href: woodGeneralUse("sl"),
                  children: [
                    {
                      label: "Poliuretanski premazi",
                      href: woodGeneralUse("sl"),
                    },
                    { label: "Akrilni premazi", href: woodAcrylic("sl") },
                    { label: "Vodni premazi", href: woodGeneralUse("sl") },
                    { label: "Topila in dodatki", href: woodGeneralUse("sl") },
                    { label: "Mix sistem", href: woodGeneralUse("sl") },
                  ],
                },
                {
                  label: "Zahtevne površine",
                  href: woodInternal("sl"),
                  children: [
                    { label: "Olja", href: woodInternal("sl") },
                    {
                      label: "Poliuretanski akrilni premazi",
                      href: woodInternal("sl"),
                    },
                    { label: "Specialni produkti", href: woodInternal("sl") },
                  ],
                },
              ],
            },
            {
              label: "Zunanji premazi",
              href: woodRoot("sl"),
              children: [
                { label: "Okna", href: woodRoot("sl") },
                { label: "Vrata", href: woodRoot("sl") },
                {
                  label: "Lesene hiše, balkoni, nadstreški in vrtno pohištvo",
                  href: woodRoot("sl"),
                  children: [
                    { label: "Vodni materiali Lignovit", href: woodRoot("sl") },
                    { label: "Topilni materiali Pullex", href: woodRoot("sl") },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Kovina",
          href: homeAnchor("sl", "kovina"),
          children: [
            { label: "Energetika", href: homeAnchor("sl", "kovina") },
            { label: "Konstrukcije", href: homeAnchor("sl", "kovina") },
            { label: "Naftna industrija", href: homeAnchor("sl", "kovina") },
            {
              label: "Pasivna protipožarna zaščita",
              href: homeAnchor("sl", "kovina"),
            },
            { label: "Ladijski program", href: homeAnchor("sl", "kovina") },
            { label: "Letalski program", href: homeAnchor("sl", "kovina") },
            {
              label: "Transport, strojegradnja, rudarstvo",
              href: homeAnchor("sl", "kovina"),
            },
          ],
        },
      ],
    },
    {
      label: "Brošure in letaki",
      href: homeAnchor("sl", "partnerji"),
      children: [
        {
          label: "Les",
          href: woodRoot("sl"),
          children: [
            { label: "Brošure", href: homeAnchor("sl", "partnerji") },
            { label: "Letaki", href: homeAnchor("sl", "partnerji") },
            { label: "Barvne karte", href: homeAnchor("sl", "partnerji") },
          ],
        },
        {
          label: "Kovina",
          href: homeAnchor("sl", "kovina"),
          children: [
            { label: "Brošure", href: homeAnchor("sl", "kovina") },
            { label: "Letaki", href: homeAnchor("sl", "kovina") },
          ],
        },
      ],
    },
    {
      label: "Reference",
      href: homeAnchor("sl", "reference"),
      children: [
        { label: "Les", href: homeAnchor("sl", "reference") },
        { label: "Kovina", href: homeAnchor("sl", "reference") },
      ],
    },
    {
      label: "Kontakt",
      href: homeAnchor("sl", "povprasevanje"),
    },
  ],
  en: [
    {
      label: "Paints and coatings",
      href: woodRoot("en"),
      children: [
        {
          label: "Wood",
          href: woodRoot("en"),
          children: [
            {
              label: "Fire protection for wood",
              href: homeAnchor("en", "inquiry"),
              children: [
                {
                  label: "Interior protection",
                  href: homeAnchor("en", "inquiry"),
                },
                {
                  label: "Exterior protection",
                  href: homeAnchor("en", "inquiry"),
                },
              ],
            },
            {
              label: "Internal coatings",
              href: woodInternal("en"),
              children: [
                {
                  label: "General use",
                  href: woodGeneralUse("en"),
                  children: [
                    { label: "Acrylic coatings", href: woodAcrylic("en") },
                    {
                      label: "Water based coatings",
                      href: woodGeneralUse("en"),
                    },
                    {
                      label: "Polyurethane coatings",
                      href: woodGeneralUse("en"),
                    },
                    { label: "Mix system", href: woodGeneralUse("en") },
                    {
                      label: "Solvents and additives",
                      href: woodGeneralUse("en"),
                    },
                  ],
                },
                {
                  label: "Challenging surfaces",
                  href: woodInternal("en"),
                  children: [
                    { label: "Oils", href: woodInternal("en") },
                    {
                      label: "Polyurethane acrylic coatings",
                      href: woodInternal("en"),
                    },
                    { label: "Special products", href: woodInternal("en") },
                  ],
                },
              ],
            },
            {
              label: "External coatings",
              href: woodRoot("en"),
              children: [
                { label: "Doors", href: woodRoot("en") },
                { label: "Windows", href: woodRoot("en") },
                {
                  label:
                    "Wooden houses, balconies, canopies and garden furniture",
                  href: woodRoot("en"),
                  children: [
                    { label: "Solvent materials Pullex", href: woodRoot("en") },
                    { label: "Water materials Lignovit", href: woodRoot("en") },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Metal",
          href: homeAnchor("en", "metal"),
          children: [
            { label: "Constructions", href: homeAnchor("en", "metal") },
            { label: "Energetics", href: homeAnchor("en", "metal") },
            { label: "Oil industry", href: homeAnchor("en", "metal") },
            {
              label: "Passive fire protection",
              href: homeAnchor("en", "metal"),
            },
            { label: "Ship program", href: homeAnchor("en", "metal") },
            { label: "Aviation programs", href: homeAnchor("en", "metal") },
            {
              label: "Transport, mechanical engineering, mining",
              href: homeAnchor("en", "metal"),
            },
          ],
        },
      ],
    },
    {
      label: "Brochures and flyers",
      href: homeAnchor("en", "partners"),
      children: [
        {
          label: "Wood",
          href: woodRoot("en"),
          children: [
            { label: "Brochures", href: homeAnchor("en", "partners") },
            { label: "Flyers", href: homeAnchor("en", "partners") },
            { label: "Colour charts", href: homeAnchor("en", "partners") },
          ],
        },
        {
          label: "Metal",
          href: homeAnchor("en", "metal"),
          children: [
            { label: "Brochures", href: homeAnchor("en", "metal") },
            { label: "Flyers", href: homeAnchor("en", "metal") },
          ],
        },
      ],
    },
    {
      label: "References",
      href: homeAnchor("en", "references"),
      children: [
        { label: "Wood", href: homeAnchor("en", "references") },
        { label: "Metal", href: homeAnchor("en", "references") },
      ],
    },
    {
      label: "Contact",
      href: homeAnchor("en", "inquiry"),
    },
  ],
  hr: [
    {
      label: "Boje i premazi",
      href: woodRoot("hr"),
      children: [
        {
          label: "Drvo",
          href: woodRoot("hr"),
          children: [
            {
              label: "Protupožarna zaštita drva",
              href: homeAnchor("hr", "upit"),
              children: [
                {
                  label: "Zaštita unutarnjih površina",
                  href: homeAnchor("hr", "upit"),
                },
                {
                  label: "Zaštita vanjskih površina",
                  href: homeAnchor("hr", "upit"),
                },
              ],
            },
            {
              label: "Unutarnji premazi",
              href: woodInternal("hr"),
              children: [
                {
                  label: "Opća uporaba",
                  href: woodGeneralUse("hr"),
                  children: [
                    { label: "Akrilni premazi", href: woodAcrylic("hr") },
                    {
                      label: "Premazi na bazi vode",
                      href: woodGeneralUse("hr"),
                    },
                    {
                      label: "Poliuretanski premazi",
                      href: woodGeneralUse("hr"),
                    },
                    { label: "Sustav miješanja", href: woodGeneralUse("hr") },
                    { label: "Otapala i dodatci", href: woodGeneralUse("hr") },
                  ],
                },
                {
                  label: "Zahtjevne površine",
                  href: woodInternal("hr"),
                  children: [
                    { label: "Ulja", href: woodInternal("hr") },
                    {
                      label: "Poliuretansko-akrilni premazi",
                      href: woodInternal("hr"),
                    },
                    { label: "Posebni proizvodi", href: woodInternal("hr") },
                  ],
                },
              ],
            },
            {
              label: "Vanjski premazi",
              href: woodRoot("hr"),
              children: [
                { label: "Vrata", href: woodRoot("hr") },
                { label: "Prozori", href: woodRoot("hr") },
                {
                  label: "Drvene kuće, balkoni, nadstrešnice i vrtni namještaj",
                  href: woodRoot("hr"),
                  children: [
                    {
                      label: "Materijali na bazi otapala Pullex",
                      href: woodRoot("hr"),
                    },
                    {
                      label: "Materijali na bazi vode Lignovit",
                      href: woodRoot("hr"),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Metal",
          href: homeAnchor("hr", "metal"),
          children: [
            { label: "Konstrukcije", href: homeAnchor("hr", "metal") },
            { label: "Energetika", href: homeAnchor("hr", "metal") },
            { label: "Naftna industrija", href: homeAnchor("hr", "metal") },
            {
              label: "Pasivna protupožarna zaštita",
              href: homeAnchor("hr", "metal"),
            },
            { label: "Brodarski program", href: homeAnchor("hr", "metal") },
            { label: "Zrakoplovni programi", href: homeAnchor("hr", "metal") },
            {
              label: "Transport, strojarstvo i rudarstvo",
              href: homeAnchor("hr", "metal"),
            },
          ],
        },
      ],
    },
    {
      label: "Brošure i letci",
      href: homeAnchor("hr", "partneri"),
      children: [
        {
          label: "Drvo",
          href: woodRoot("hr"),
          children: [
            { label: "Brošure", href: homeAnchor("hr", "partneri") },
            { label: "Letci", href: homeAnchor("hr", "partneri") },
            { label: "Karte boja", href: homeAnchor("hr", "partneri") },
          ],
        },
        {
          label: "Metal",
          href: homeAnchor("hr", "metal"),
          children: [
            { label: "Brošure", href: homeAnchor("hr", "metal") },
            { label: "Letci", href: homeAnchor("hr", "metal") },
          ],
        },
      ],
    },
    {
      label: "Reference",
      href: homeAnchor("hr", "reference"),
      children: [
        { label: "Drvo", href: homeAnchor("hr", "reference") },
        { label: "Metal", href: homeAnchor("hr", "reference") },
      ],
    },
    {
      label: "Kontakt",
      href: homeAnchor("hr", "upit"),
    },
  ],
};

export interface NavigationItem {
  label: LocalizedText;
  href: LocalizedText;
}

export const navigation: NavigationItem[] = mainMenuByLocale.sl.map(
  (slItem, index) => ({
    label: {
      sl: slItem.label,
      en: mainMenuByLocale.en[index]?.label ?? slItem.label,
      hr: mainMenuByLocale.hr[index]?.label ?? slItem.label,
    },
    href: {
      sl: slItem.href,
      en: mainMenuByLocale.en[index]?.href ?? slItem.href,
      hr: mainMenuByLocale.hr[index]?.href ?? slItem.href,
    },
  }),
);
