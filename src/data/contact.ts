import type { Locale } from "@/types/site";

export interface ContactPerson {
  name: string;
  role: Record<Locale, string>;
  phone: string;
  phoneHref: string;
  email: string;
}

export const contactTeam: ContactPerson[] = [
  {
    name: "Dominik Zupan",
    role: { sl: "direktor", en: "Director", hr: "direktor" },
    phone: "041 270 273",
    phoneHref: "tel:+38641270273",
    email: "dominik.zupan@doral.si",
  },
  {
    name: "Herman Kopač",
    role: {
      sl: "komercialno-tehnični predstavnik",
      en: "Commercial and technical representative",
      hr: "komercijalno-tehnički predstavnik",
    },
    phone: "040 561 600",
    phoneHref: "tel:+38640561600",
    email: "herman.kopac@doral.si",
  },
  {
    name: "Nina Kovač",
    role: {
      sl: "skrbnik kupcev za kovino, administracija",
      en: "Customer support for metal coatings, administration",
      hr: "podrška kupcima za metal, administracija",
    },
    phone: "040 343 601",
    phoneHref: "tel:+38640343601",
    email: "nina.kovac@doral.si",
  },
  {
    name: "Špela Ferlan",
    role: {
      sl: "skrbnik kupcev za les, administracija",
      en: "Customer support for wood coatings, administration",
      hr: "podrška kupcima za drvo, administracija",
    },
    phone: "040 812 412",
    phoneHref: "tel:+38640812412",
    email: "spela.ferlan@doral.si",
  },
  {
    name: "Luka Kurnik",
    role: {
      sl: "tehnična podpora – premazi za les",
      en: "Technical support for wood coatings",
      hr: "tehnička podrška – premazi za drvo",
    },
    phone: "040 417 100",
    phoneHref: "tel:+38640417100",
    email: "luka.kurnik@doral.si",
  },
  {
    name: "Klemen Štremfelj",
    role: {
      sl: "vodja tehnologije barv za les",
      en: "Head of wood coating technology",
      hr: "voditelj tehnologije boja za drvo",
    },
    phone: "040 812 412",
    phoneHref: "tel:+38640812412",
    email: "klemen.stremfelj@doral.si",
  },
  {
    name: "Viktor Gerdun",
    role: {
      sl: "tehnologija – kovina",
      en: "Metal coating technology",
      hr: "tehnologija – metal",
    },
    phone: "051 666 105",
    phoneHref: "tel:+38651666105",
    email: "viktor.gerdun@doral.si",
  },
  {
    name: "Skladišče",
    role: {
      sl: "Robert Valant, Blaž Kusetić",
      en: "Robert Valant, Blaž Kusetić",
      hr: "Robert Valant, Blaž Kusetić",
    },
    phone: "040 343 601",
    phoneHref: "tel:+38640343601",
    email: "skladisce@doral.si",
  },
];

export const contactCopy = {
  sl: {
    title: "Kontakt",
    description:
      "Stopite v stik z ekipo DO-RAL. Z veseljem vam pomagamo pri izbiri barv, premazov in tehničnih rešitev.",
    heroTitle: "Tukaj smo za vas.",
    heroText:
      "Pokličite nas, pišite izbranemu strokovnjaku ali nas obiščite v Škofji Loki.",
    callUs: "Pokličite nas",
    emailUs: "Pišite nam",
    quickEyebrow: "Kontakt",
    quickTitle: "Tukaj smo za vas.",
    phoneLabel: "Telefon",
    shopLabel: "DO-RAL trgovina",
    emailLabel: "E-pošta",
    teamEyebrow: "Naša ekipa",
    teamTitle: "Spoznajte našo ekipo.",
    teamText:
      "Za hitrejši odgovor se obrnite neposredno na sodelavca za vaše področje.",
    companyEyebrow: "O nas",
    companyTitle: "Podatki o podjetju",
    headquarters: "Sedež podjetja",
    branch: "PE (trgovina, skladišče)",
    vat: "Davčna št.",
    registration: "Matična št.",
    years: "Več kot 23 let znanja, izkušenj in zanesljivih rešitev.",
    mapTitle: "Lokacija podjetja DO-RAL v Škofji Loki",
  },
  en: {
    title: "Contact",
    description:
      "Contact the DO-RAL team. We are happy to help you choose paints, coatings and technical solutions.",
    heroTitle: "Let’s connect your project with the right solution.",
    heroText: "Call us, email the right specialist or visit us in Škofja Loka.",
    callUs: "Call us",
    emailUs: "Email us",
    quickEyebrow: "Contact",
    quickTitle: "We are here for you.",
    phoneLabel: "Telephone",
    shopLabel: "DO-RAL shop",
    emailLabel: "Email",
    teamEyebrow: "Our team",
    teamTitle: "Meet our team.",
    teamText:
      "For a faster answer, contact the specialist for your field directly.",
    companyEyebrow: "About us",
    companyTitle: "Company details",
    headquarters: "Registered office",
    branch: "Branch (shop, warehouse)",
    vat: "VAT number",
    registration: "Registration number",
    years:
      "More than 23 years of knowledge, experience and dependable solutions.",
    mapTitle: "Location of DO-RAL in Škofja Loka",
  },
  hr: {
    title: "Kontakt",
    description:
      "Kontaktirajte tim DO-RAL. Rado ćemo vam pomoći pri odabiru boja, premaza i tehničkih rješenja.",
    heroTitle: "Povežimo vaš projekt s pravim rješenjem.",
    heroText:
      "Nazovite nas, pišite odgovarajućem stručnjaku ili nas posjetite u Škofjoj Loki.",
    callUs: "Nazovite nas",
    emailUs: "Pišite nam",
    quickEyebrow: "Kontakt",
    quickTitle: "Tu smo za vas.",
    phoneLabel: "Telefon",
    shopLabel: "DO-RAL trgovina",
    emailLabel: "E-pošta",
    teamEyebrow: "Naš tim",
    teamTitle: "Upoznajte naš tim.",
    teamText: "Za brži odgovor obratite se izravno suradniku za vaše područje.",
    companyEyebrow: "O nama",
    companyTitle: "Podaci o tvrtki",
    headquarters: "Sjedište tvrtke",
    branch: "Poslovna jedinica (trgovina, skladište)",
    vat: "Porezni broj",
    registration: "Matični broj",
    years: "Više od 23 godine znanja, iskustva i pouzdanih rješenja.",
    mapTitle: "Lokacija tvrtke DO-RAL u Škofjoj Loki",
  },
} as const satisfies Record<Locale, Record<string, string>>;
