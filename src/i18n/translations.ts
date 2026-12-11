import type { Locale } from "@/types/site";

export const ui = {
  sl: {
    skipToContent: "Preskoči na vsebino",
    menu: "Meni",
    languages: "Jeziki",
    foundationLabel: "DoRal V2",
    title: "Čista osnova za novo spletno mesto",
    intro:
      "Astro arhitektura je pripravljena za postopno, podatkovno vodeno migracijo brez WordPress in Elementor odvisnosti.",
    planLink: "Oglej si temelje",
    pillars: [
      "En vir podatkov",
      "Tri eksplicitne vsebine",
      "Lahek statični izpis",
    ],
    footer: "Nova Astro arhitektura v pripravi.",
  },
  en: {
    skipToContent: "Skip to content",
    menu: "Menu",
    languages: "Languages",
    foundationLabel: "DoRal V2",
    title: "A clean foundation for the new website",
    intro:
      "The Astro architecture is ready for an incremental, data-driven migration without WordPress or Elementor dependencies.",
    planLink: "Explore the foundation",
    pillars: [
      "One data source",
      "Three explicit locales",
      "Lightweight static output",
    ],
    footer: "The new Astro architecture is in progress.",
  },
  hr: {
    skipToContent: "Preskoči na sadržaj",
    menu: "Izbornik",
    languages: "Jezici",
    foundationLabel: "DoRal V2",
    title: "Čisti temelj za novu web-stranicu",
    intro:
      "Astro arhitektura spremna je za postupnu migraciju vođenu podacima, bez ovisnosti o WordPressu i Elementoru.",
    planLink: "Istraži temelje",
    pillars: [
      "Jedan izvor podataka",
      "Tri eksplicitna jezika",
      "Lagan statički izlaz",
    ],
    footer: "Nova Astro arhitektura je u pripremi.",
  },
} as const satisfies Record<Locale, Record<string, string | readonly string[]>>;
