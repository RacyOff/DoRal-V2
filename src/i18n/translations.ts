import type { Locale } from "@/types/site";

export const ui = {
  sl: {
    skipToContent: "Preskoči na vsebino",
    homeLabel: "Domov",
    menu: "Meni",
    languages: "Jeziki",
    breadcrumbs: "Drobtinice",
    storeTitle: "DO-RAL d.o.o.",
    phoneLabel: "Telefon",
    emailLabel: "E-pošta",
    quickLinksTitle: "Glavni meni",
    contactTitle: "Kontakt",
    followUsTitle: "Sledite nam",
    certificationsLabel: "Znaki bonitetne odličnosti",
    certificationAlts: [
      "AAA srebrna odličnost 2021",
      "AAA srebrna odličnost 2022",
      "AAA zlata odličnost 2023",
      "AAA zlata odličnost 2024",
      "AAA platinasta odličnost 2025",
    ],
    footerTagline:
      "Svetovanje in prodaja profesionalnih premaznih sistemov za les, kovino in letalstvo.",
    rightsReserved: "Vse pravice pridržane.",
    carousel: {
      previous: "Prejšnji",
      next: "Naslednji",
      slideLabel: "Partner",
    },
    catalog: {
      home: "Domov",
      subcategories: "Podkategorije",
      products: "Izdelki v kategoriji",
      emptyProducts:
        "V tej nadrejeni kategoriji izdelki pripadajo podkategorijam spodaj.",
      viewCategory: "Poglej več",
      viewProduct: "Podrobnosti",
      codeLabel: "Šifra",
      categoriesLabel: "Kategorija",
      featuresTitle: "Ključne lastnosti",
      specsTitle: "Tehnični podatki",
      descriptionTitle: "Opis izdelka",
      documentsTitle: "Dokumentacija",
      usesTitle: "Uporaba",
      importantTitle: "Pomembno:",
      relatedTitle: "Sorodni izdelki",
      inquiryCta: "Pošljite povpraševanje",
      stagingNotice:
        "Vsebina tega sklopa je v fazi pregleda pred končno objavo (vertikalni sklop 01: akrilni premazi).",
      missingCopyNotice:
        "Opis kategorije je v pripravi in čaka na uredniško potrditev.",
      hrGapsNotice:
        "Nekatere tehnične lastnosti še čakajo na pregledan hrvaški prevod.",
      fallbackNotice:
        "Celoten prevod tega izdelka še ni objavljen. Prikazuje se izvorni jezik.",
    },
  },
  en: {
    skipToContent: "Skip to content",
    homeLabel: "Home",
    menu: "Menu",
    languages: "Languages",
    breadcrumbs: "Breadcrumb",
    storeTitle: "DO-RAL d.o.o.",
    phoneLabel: "Phone",
    emailLabel: "Email",
    quickLinksTitle: "Main menu",
    contactTitle: "Contact",
    followUsTitle: "Follow us",
    certificationsLabel: "Creditworthiness certificates",
    certificationAlts: [
      "AAA Silver Creditworthiness 2021",
      "AAA Silver Creditworthiness 2022",
      "AAA Gold Creditworthiness 2023",
      "AAA Gold Creditworthiness 2024",
      "AAA Platinum Creditworthiness 2025",
    ],
    footerTagline:
      "Consulting and supply of professional coating systems for wood, metal, and aerospace.",
    rightsReserved: "All rights reserved.",
    carousel: {
      previous: "Previous",
      next: "Next",
      slideLabel: "Partner",
    },
    catalog: {
      home: "Home",
      subcategories: "Subcategories",
      products: "Products in this category",
      emptyProducts:
        "Products in this branch are organized inside the subcategories below.",
      viewCategory: "View more",
      viewProduct: "View more",
      codeLabel: "Code",
      categoriesLabel: "Category",
      featuresTitle: "Key properties",
      specsTitle: "Technical specifications",
      descriptionTitle: "Product description",
      documentsTitle: "Documentation",
      usesTitle: "Uses",
      importantTitle: "Important:",
      relatedTitle: "Related products",
      inquiryCta: "Send enquiry",
      stagingNotice:
        "This slice is currently in pre-publication review (Vertical Slice 01: acrylic coatings).",
      missingCopyNotice:
        "Category description is pending editorial review before publication.",
      hrGapsNotice:
        "Some technical features are awaiting reviewed Croatian translation.",
      fallbackNotice:
        "The complete translation of this product has not been published. The source language is shown.",
    },
  },
  hr: {
    skipToContent: "Preskoči na sadržaj",
    homeLabel: "Početna",
    menu: "Izbornik",
    languages: "Jezici",
    breadcrumbs: "Putanja",
    storeTitle: "DO-RAL d.o.o.",
    phoneLabel: "Telefon",
    emailLabel: "E-pošta",
    quickLinksTitle: "Glavni izbornik",
    contactTitle: "Kontakt",
    followUsTitle: "Pratite nas",
    certificationsLabel: "Certifikati bonitetne izvrsnosti",
    certificationAlts: [
      "AAA srebrna bonitetna izvrsnost 2021",
      "AAA srebrna bonitetna izvrsnost 2022",
      "AAA zlatna bonitetna izvrsnost 2023",
      "AAA zlatna bonitetna izvrsnost 2024",
      "AAA platinasta bonitetna izvrsnost 2025",
    ],
    footerTagline:
      "Savjetovanje i prodaja profesionalnih premaznih sustava za drvo, metal i zrakoplovstvo.",
    rightsReserved: "Sva prava pridržana.",
    carousel: {
      previous: "Prethodno",
      next: "Sljedeće",
      slideLabel: "Partner",
    },
    catalog: {
      home: "Početna",
      subcategories: "Potkategorije",
      products: "Proizvodi u kategoriji",
      emptyProducts:
        "Proizvodi ove grane nalaze se u potkategorijama u nastavku.",
      viewCategory: "Saznajte više",
      viewProduct: "Detalji",
      codeLabel: "Šifra",
      categoriesLabel: "Kategorija",
      featuresTitle: "Ključne značajke",
      specsTitle: "Tehnički podatci",
      descriptionTitle: "Opis proizvoda",
      documentsTitle: "Dokumentacija",
      usesTitle: "Primjena",
      importantTitle: "Važno:",
      relatedTitle: "Povezani proizvodi",
      inquiryCta: "Pošaljite upit",
      stagingNotice:
        "Sadržaj ovog sklopa nalazi se u fazi pregleda prije objave (vertikalni sklop 01: akrilni premazi).",
      missingCopyNotice:
        "Opis kategorije je u pripremi i čeka uredničku potvrdu.",
      hrGapsNotice:
        "Pojedine tehničke značajke još čekaju pregledan hrvatski prijevod.",
      fallbackNotice:
        "Cjelovit prijevod ovog proizvoda još nije objavljen. Prikazuje se izvorni jezik.",
    },
  },
} as const satisfies Record<Locale, Record<string, unknown>>;
