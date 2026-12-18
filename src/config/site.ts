import { categoryUrl, pageUrl } from "@/i18n/utils";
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

const cat = (locale: Locale, slPath: string, enPath: string) =>
  categoryUrl(locale, locale === "sl" ? slPath : enPath);

const homeAnchor = (locale: Locale, anchor: string) =>
  locale === "sl" ? `/#${anchor}` : `/${locale}/#${anchor}`;

const page = (
  locale: Locale,
  slPath: string,
  enPath: string,
  hrPath = enPath,
) =>
  pageUrl(locale, locale === "sl" ? slPath : locale === "hr" ? hrPath : enPath);

export const mainMenuByLocale: Record<Locale, readonly MenuNode[]> = {
  sl: [
    {
      label: "Barve in premazi",
      href: cat("sl", "barve-in-premazi-za-les", ""),
      children: [
        {
          label: "Les",
          href: cat("sl", "barve-in-premazi-za-les", ""),
          children: [
            {
              label: "Protipožarna lesna zaščita",
              href: cat(
                "sl",
                "barve-in-premazi-za-les/protipozarna-lesna-zascita",
                "",
              ),
              children: [
                {
                  label: "Notranja zaščita",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/protipozarna-lesna-zascita/notranja-protipozarna-lesna-zascita",
                    "",
                  ),
                },
                {
                  label: "Zunanja zaščita",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/protipozarna-lesna-zascita/zunanja-protipozarna-lesna-zascita",
                    "",
                  ),
                },
              ],
            },
            {
              label: "Notranji premazi",
              href: cat("sl", "barve-in-premazi-za-les/notranji-premazi", ""),
              children: [
                {
                  label: "Splošna uporaba",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba",
                    "",
                  ),
                  children: [
                    {
                      label: "Poliuretanski premazi",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/poliuretanski-premazi",
                        "",
                      ),
                    },
                    {
                      label: "Akrilni premazi",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/akrilni-premazi",
                        "",
                      ),
                    },
                    {
                      label: "Vodni premazi",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/vodni-premazi",
                        "",
                      ),
                    },
                    {
                      label: "Topila in dodatki",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/topila-in-dodatki",
                        "",
                      ),
                    },
                    {
                      label: "Mix sistem",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/mix-sistem",
                        "",
                      ),
                    },
                  ],
                },
                {
                  label: "Zahtevne površine",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine",
                    "",
                  ),
                  children: [
                    {
                      label: "Olja",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/olja",
                        "",
                      ),
                    },
                    {
                      label: "Poliuretanski akrilni premazi",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/pu-akrilni-premazi",
                        "",
                      ),
                    },
                    {
                      label: "Specialni produkti",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/specialni-produkti",
                        "",
                      ),
                    },
                  ],
                },
              ],
            },
            {
              label: "Zunanji premazi",
              href: cat("sl", "barve-in-premazi-za-les/zunanji-premazi", ""),
              children: [
                {
                  label: "Okna",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/zunanji-premazi/okna",
                    "",
                  ),
                },
                {
                  label: "Vrata",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/zunanji-premazi/vrata",
                    "",
                  ),
                },
                {
                  label: "Lesene hiše, balkoni, nadstreški in vrtno pohištvo",
                  href: cat(
                    "sl",
                    "barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo",
                    "",
                  ),
                  children: [
                    {
                      label: "Vodni materiali Lignovit",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/vodni-materiali-lignovit",
                        "",
                      ),
                    },
                    {
                      label: "Topilni materiali Pullex",
                      href: cat(
                        "sl",
                        "barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/topilni-materiali-pullex",
                        "",
                      ),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Kovina",
          href: cat("sl", "barve-in-premazi-za-kovino", ""),
          children: [
            {
              label: "Energetika",
              href: cat("sl", "barve-in-premazi-za-kovino/energetika", ""),
            },
            {
              label: "Konstrukcije",
              href: cat("sl", "barve-in-premazi-za-kovino/konstrukcije", ""),
            },
            {
              label: "Naftna industrija",
              href: cat(
                "sl",
                "barve-in-premazi-za-kovino/naftna-industrija",
                "",
              ),
            },
            {
              label: "Pasivna protipožarna zaščita",
              href: cat(
                "sl",
                "barve-in-premazi-za-kovino/pasivna-protipozarna-zascita",
                "",
              ),
            },
            {
              label: "Ladijski program",
              href: cat(
                "sl",
                "barve-in-premazi-za-kovino/ladijski-program",
                "",
              ),
            },
            {
              label: "Letalski program",
              href: cat(
                "sl",
                "barve-in-premazi-za-kovino/letalski-programi",
                "",
              ),
            },
            {
              label: "Transport, strojegradnja, rudarstvo",
              href: cat(
                "sl",
                "barve-in-premazi-za-kovino/transport-strojegradnja-rudarstvo",
                "",
              ),
            },
          ],
        },
      ],
    },
    {
      label: "Brošure in letaki",
      href: page("sl", "brosure-in-letaki", ""),
      children: [
        {
          label: "Les",
          href: page("sl", "brosure-in-letaki/les", ""),
          children: [
            {
              label: "Brošure",
              href: page("sl", "brosure-in-letaki/les/brosure", ""),
            },
            {
              label: "Letaki",
              href: page("sl", "brosure-in-letaki/les/letaki", ""),
            },
            {
              label: "Barvne karte",
              href: page("sl", "brosure-in-letaki/les/barvne-karte", ""),
            },
          ],
        },
        {
          label: "Kovina",
          href: page("sl", "brosure-in-letaki/kovina", ""),
          children: [
            {
              label: "Brošure",
              href: page("sl", "brosure-in-letaki/kovina/brosure", ""),
            },
            {
              label: "Letaki",
              href: page("sl", "brosure-in-letaki/kovina/letaki", ""),
            },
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
      href: cat("en", "", "paints-and-coatings-for-wood"),
      children: [
        {
          label: "Wood",
          href: cat("en", "", "paints-and-coatings-for-wood"),
          children: [
            {
              label: "Fire protection for wood",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-wood/fire-protection-for-wood",
              ),
              children: [
                {
                  label: "Interior protection",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/fire-protection-for-wood/interior-fire-protection-for-wood",
                  ),
                },
                {
                  label: "Exterior protection",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/fire-protection-for-wood/exterior-fire-protection-for-wood",
                  ),
                },
              ],
            },
            {
              label: "Internal coatings",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-wood/internal-coatings",
              ),
              children: [
                {
                  label: "General use",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/internal-coatings/general-use",
                  ),
                  children: [
                    {
                      label: "Acrylic coatings",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/acrylic-coatings",
                      ),
                    },
                    {
                      label: "Water based coatings",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/water-based-coatings",
                      ),
                    },
                    {
                      label: "Polyurethane coatings",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/polyurethane-coatings",
                      ),
                    },
                    {
                      label: "Mix system",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/mix-system",
                      ),
                    },
                    {
                      label: "Solvents and additives",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/solvents-and-additives",
                      ),
                    },
                  ],
                },
                {
                  label: "Challenging surfaces",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces",
                  ),
                  children: [
                    {
                      label: "Oils",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/oils",
                      ),
                    },
                    {
                      label: "Polyurethane acrylic coatings",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/polyurethane-acrylic-coatings",
                      ),
                    },
                    {
                      label: "Special products",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/special-products",
                      ),
                    },
                  ],
                },
              ],
            },
            {
              label: "External coatings",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-wood/external-coatings",
              ),
              children: [
                {
                  label: "Doors",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/doors",
                  ),
                },
                {
                  label: "Windows",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/windows",
                  ),
                },
                {
                  label:
                    "Wooden houses, balconies, canopies and garden furniture",
                  href: cat(
                    "en",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture",
                  ),
                  children: [
                    {
                      label: "Solvent materials Pullex",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/solvent-materials-pullex",
                      ),
                    },
                    {
                      label: "Water materials Lignovit",
                      href: cat(
                        "en",
                        "",
                        "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/water-materials-lignovit",
                      ),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Metal",
          href: cat("en", "", "paints-and-coatings-for-metal"),
          children: [
            {
              label: "Constructions",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-metal/constructions",
              ),
            },
            {
              label: "Energetics",
              href: cat("en", "", "paints-and-coatings-for-metal/energetics"),
            },
            {
              label: "Oil industry",
              href: cat("en", "", "paints-and-coatings-for-metal/oil-industry"),
            },
            {
              label: "Passive fire protection",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-metal/passive-fire-protection",
              ),
            },
            {
              label: "Ship program",
              href: cat("en", "", "paints-and-coatings-for-metal/ship-program"),
            },
            {
              label: "Aviation programs",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-metal/aviation-programs",
              ),
            },
            {
              label: "Transport, mechanical engineering, mining",
              href: cat(
                "en",
                "",
                "paints-and-coatings-for-metal/transport-mechanical-engineering-mining",
              ),
            },
          ],
        },
      ],
    },
    {
      label: "Brochures and flyers",
      href: page("en", "", "brochures-and-flyers"),
      children: [
        {
          label: "Wood",
          href: page("en", "", "brochures-and-flyers/wood"),
          children: [
            {
              label: "Brochures",
              href: page("en", "", "brochures-and-flyers/wood/brochures"),
            },
            {
              label: "Flyers",
              href: page("en", "", "brochures-and-flyers/wood/flyers"),
            },
            {
              label: "Colour charts",
              href: page("en", "", "brochures-and-flyers/wood/colour-charts"),
            },
          ],
        },
        {
          label: "Metal",
          href: page("en", "", "brochures-and-flyers/metal"),
          children: [
            {
              label: "Brochures",
              href: page("en", "", "brochures-and-flyers/metal/brochures"),
            },
            {
              label: "Flyers",
              href: page("en", "", "brochures-and-flyers/metal/flyers"),
            },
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
      href: cat("hr", "", "paints-and-coatings-for-wood"),
      children: [
        {
          label: "Drvo",
          href: cat("hr", "", "paints-and-coatings-for-wood"),
          children: [
            {
              label: "Protupožarna zaštita drva",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-wood/fire-protection-for-wood",
              ),
              children: [
                {
                  label: "Zaštita unutarnjih površina",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/fire-protection-for-wood/interior-fire-protection-for-wood",
                  ),
                },
                {
                  label: "Zaštita vanjskih površina",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/fire-protection-for-wood/exterior-fire-protection-for-wood",
                  ),
                },
              ],
            },
            {
              label: "Unutarnji premazi",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-wood/internal-coatings",
              ),
              children: [
                {
                  label: "Opća uporaba",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/internal-coatings/general-use",
                  ),
                  children: [
                    {
                      label: "Akrilni premazi",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/acrylic-coatings",
                      ),
                    },
                    {
                      label: "Premazi na bazi vode",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/water-based-coatings",
                      ),
                    },
                    {
                      label: "Poliuretanski premazi",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/polyurethane-coatings",
                      ),
                    },
                    {
                      label: "Sustav miješanja",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/mix-system",
                      ),
                    },
                    {
                      label: "Otapala i dodatci",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/general-use/solvents-and-additives",
                      ),
                    },
                  ],
                },
                {
                  label: "Zahtjevne površine",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces",
                  ),
                  children: [
                    {
                      label: "Ulja",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/oils",
                      ),
                    },
                    {
                      label: "Poliuretansko-akrilni premazi",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/polyurethane-acrylic-coatings",
                      ),
                    },
                    {
                      label: "Posebni proizvodi",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/special-products",
                      ),
                    },
                  ],
                },
              ],
            },
            {
              label: "Vanjski premazi",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-wood/external-coatings",
              ),
              children: [
                {
                  label: "Vrata",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/doors",
                  ),
                },
                {
                  label: "Prozori",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/windows",
                  ),
                },
                {
                  label: "Drvene kuće, balkoni, nadstrešnice i vrtni namještaj",
                  href: cat(
                    "hr",
                    "",
                    "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture",
                  ),
                  children: [
                    {
                      label: "Materijali na bazi otapala Pullex",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/solvent-materials-pullex",
                      ),
                    },
                    {
                      label: "Materijali na bazi vode Lignovit",
                      href: cat(
                        "hr",
                        "",
                        "paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/water-materials-lignovit",
                      ),
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Metal",
          href: cat("hr", "", "paints-and-coatings-for-metal"),
          children: [
            {
              label: "Konstrukcije",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-metal/constructions",
              ),
            },
            {
              label: "Energetika",
              href: cat("hr", "", "paints-and-coatings-for-metal/energetics"),
            },
            {
              label: "Naftna industrija",
              href: cat("hr", "", "paints-and-coatings-for-metal/oil-industry"),
            },
            {
              label: "Pasivna protupožarna zaštita",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-metal/passive-fire-protection",
              ),
            },
            {
              label: "Brodarski program",
              href: cat("hr", "", "paints-and-coatings-for-metal/ship-program"),
            },
            {
              label: "Zrakoplovni programi",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-metal/aviation-programs",
              ),
            },
            {
              label: "Transport, strojarstvo i rudarstvo",
              href: cat(
                "hr",
                "",
                "paints-and-coatings-for-metal/transport-mechanical-engineering-mining",
              ),
            },
          ],
        },
      ],
    },
    {
      label: "Brošure i letci",
      href: page("hr", "", "", "brosure-i-letci"),
      children: [
        {
          label: "Drvo",
          href: page("hr", "", "", "brosure-i-letci/drvo"),
          children: [
            {
              label: "Brošure",
              href: page("hr", "", "", "brosure-i-letci/drvo/brosure"),
            },
            {
              label: "Letci",
              href: page("hr", "", "", "brosure-i-letci/drvo/letci"),
            },
            {
              label: "Karte boja",
              href: page("hr", "", "", "brosure-i-letci/drvo/karte-boja"),
            },
          ],
        },
        {
          label: "Metal",
          href: page("hr", "", "", "brosure-i-letci/metal"),
          children: [
            {
              label: "Brošure",
              href: page("hr", "", "", "brosure-i-letci/metal/brosure"),
            },
            {
              label: "Letci",
              href: page("hr", "", "", "brosure-i-letci/metal/letci"),
            },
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
