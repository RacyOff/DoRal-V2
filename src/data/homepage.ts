import { categoryUrl, referenceUrl } from "@/i18n/utils";
import type { Locale } from "@/types/site";

export interface HomepagePartner {
  name: string;
  logo: string;
  width: number;
  height: number;
  description: string;
}

export interface HomepageWoodRow {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HomepageMetalSector {
  title: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HomepageReference {
  title: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HomepageStat {
  value: string;
  label: string;
}

export interface HomepageContent {
  seoTitle: string;
  seoDescription: string;
  anchorMetal: string;
  anchorPartners: string;
  anchorReferences: string;
  anchorInquiry: string;
  hero: {
    title: string;
    video: string;
    poster: string;
    posterAlt: string;
    leftAction: { label: string; href: string };
    rightAction: { label: string; href: string };
  };
  pillars: readonly string[];
  partnersSection: {
    eyebrow: string;
    title: string;
    items: readonly HomepagePartner[];
  };
  woodRows: readonly HomepageWoodRow[];
  metalSection: {
    eyebrow: string;
    title: string;
    description: string;
    sectors: readonly HomepageMetalSector[];
  };
  aboutSection: {
    eyebrow: string;
    title: string;
    paragraphs: readonly string[];
    anniversaryDisplay: string;
    video: {
      src: string;
      title: string;
    };
  };
  referencesSection: {
    eyebrow: string;
    title: string;
    items: readonly HomepageReference[];
  };
  turnkeySection: {
    eyebrow: string;
    title: string;
    description: string;
    capabilities: readonly string[];
  };
  stats: readonly HomepageStat[];
  inquirySection: {
    eyebrow: string;
    title: string;
    description: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
  };
}

export const homepageContent: Record<Locale, HomepageContent> = {
  sl: {
    seoTitle: "Domov - DO-RAL d.o.o.",
    seoDescription:
      "Svetovanje in prodaja profesionalnih premaznih sistemov za les, kovino, protipožarno zaščito in letalstvo. Več kot 23 let tradicije in 1.000+ zaključenih projektov.",
    anchorMetal: "kovina",
    anchorPartners: "partnerji",
    anchorReferences: "reference",
    anchorInquiry: "povprasevanje",
    hero: {
      title: "Profesionalne barve in premazi",
      video: "/media/home/hero-video.mp4",
      poster: "/media/home/hero-building.jpg",
      posterAlt: "Poslovni objekt DO-RAL d.o.o. v Škofji Loki",
      leftAction: {
        label: "Kovina",
        href: "#kovina",
      },
      rightAction: {
        label: "Les",
        href: categoryUrl("sl", "barve-in-premazi-za-les"),
      },
    },
    pillars: [
      "Rešitve po meri",
      "Stalna zaloga premazov",
      "Fleksibilna dostava",
      "Lastna mešalnica barv",
    ],
    partnersSection: {
      eyebrow: "S kom sodelujemo",
      title: "Sodelujemo s svetovnimi velikani barvnih premazov",
      items: [
        {
          name: "AkzoNobel Aerospace Coatings",
          logo: "/media/partners/akzonobel-aerospace.png",
          width: 1536,
          height: 1024,
          description:
            "AkzoNobel Aerospace Coatings je vodilni svetovni ponudnik visokozmogljivih premazov za komercialno, vojaško in splošno letalstvo. Njihovi certificirani sistemi so zasnovani za zahtevne pogoje, dolgo življenjsko dobo in zanesljivo zaščito letalskih površin. DO-RAL je uradni zastopnik za AkzoNobel Aerospace Coatings ter nudi strokovno podporo pri izbiri ustreznega sistema premazov.",
        },
        {
          name: "International®",
          logo: "/media/partners/international-akzonobel.png",
          width: 2079,
          height: 756,
          description:
            "Ponosni smo, da smo tretji največji uradni distributer in zastopnik blagovne znamke International®, ki je vodilna na področju antikorozivnih industrijskih premazov in premazov za ladijski program. V našem pestrem prodajnem programu najdete tako International® premaze za antikorozijsko in protipožarno zaščito, kot tudi zaščitne in dekorativne premaze za obalne in morske konstrukcije.",
        },
        {
          name: "ADLER",
          logo: "/media/partners/adler.png",
          width: 400,
          height: 120,
          description:
            "Adler je tirolski proizvajalec barv in premazov za les, ki je navdih za svoje izdelke našel v ekstremnih podnebnih razmerah Alp. Svojim strankam že 40 let ponuja inovativne in visokokakovostne rešitve za zaščito lesenih površin, ki so odporne, stabilne in dolgotrajne. Velja za pionirja v vodotesnih okenskih premaznih sistemih in več kot dve tretjini svojih izdelkov izdeluje na vodni osnovi, kar prispeva k varstvu okolja in podnebju.",
        },
        {
          name: "Votteler",
          logo: "/media/partners/votteler.png",
          width: 400,
          height: 120,
          description:
            "Votteler je vodilni razvijalec, proizvajalec in dobavitelj visoko kakovostnih premazov in barv za širok spekter industrij. Njihova najpomembnejša prednost je v izjemni strokovnosti njihovih specialistov, kar se odraža v kakovosti njihovih izdelkov. Svojim strankam po vsem svetu nudijo vrhunsko znanje in podporo ter inovativne in prilagojene rešitve.",
        },
        {
          name: "ICRO",
          logo: "/media/partners/icro.png",
          width: 400,
          height: 120,
          description:
            "ICRO (ita. »Industrie Chimiche Riunite Orobie«) je italijansko podjetje, specializirano za proizvodnjo in dobavo barv ter premaznih sistemov. Z več kot 30-letnimi izkušnjami Icro zagotavlja inovativne rešitve za različne panoge, vključno z avtomobilsko, letalsko in pomorsko industrijo.",
        },
        {
          name: "Solvepi",
          logo: "/media/partners/solvepi.png",
          width: 400,
          height: 120,
          description:
            "Italijansko podjetje Solvepi že od leta 1985 zagotavlja visoko kakovostne izdelke in rešitve na področju topil, razredčil in najrazličnejših brusilnih sredstev.",
        },
        {
          name: "Treet",
          logo: "/media/partners/treet.png",
          width: 2897,
          height: 895,
          description:
            "Finsko podjetje Treet spodbuja trajnostno leseno gradnjo z razvojem in proizvodnjo transparentnih, okolju prijaznih protipožarnih lazur za notranje in zunanje lesene površine.",
        },
      ],
    },
    woodRows: [
      {
        eyebrow: "Barvni premazi za les",
        title: "Ponudba zunanjih premazov za les",
        description:
          "Na les lahko vplivajo številni zunanji dejavniki, zato moramo poskrbeti, da ostane zdrav in atraktivnega videza. Ponujamo vam široko ponudbo lakov in premazov za vse zunanje lesene površine. Z našimi izdelki ADLER bo vaša lesena hiša ostala kot nova.",
        image: "/media/categories/wood-exterior.jpg",
        imageAlt: "Zunanja zaščita lesenih površin s premazi ADLER",
        ctaLabel: "Ponudba",
        ctaHref: categoryUrl("sl", "barve-in-premazi-za-les/zunanji-premazi"),
      },
      {
        eyebrow: "Barvni premazi za les",
        title: "Ponudba notranjih premazov za les",
        description:
          "Leseno pohištvo pričara domače vzdušje v vsakem domu. S pohištvenimi laki ICRO in VOTTELER zagotovimo, da se lesu izboljšajo fizikalne in mehanske lastnosti, pohištvo pa posledično dobi moderen izgled, vi pa slog in barvo, ki ste si jo želeli.",
        image: "/media/categories/wood-interior.jpg",
        imageAlt: "Notranji pohištveni laki ICRO in VOTTELER",
        ctaLabel: "Ponudba",
        ctaHref: categoryUrl("sl", "barve-in-premazi-za-les/notranji-premazi"),
      },
      {
        eyebrow: "Barvni premazi za les",
        title: "Protipožarna lesna zaščita",
        description:
          "Odkrijte ponudbo protipožarnih premazov za notranje in zunanje lesene površine. Izberite ustrezen sistem zaščite glede na svoj projekt in uporabo lesa.",
        image: "/media/categories/wood-fire-protection.jpg",
        imageAlt: "Protipožarno zaščitena lesena fasada Wood Up v Parizu",
        ctaLabel: "Ponudba",
        ctaHref: categoryUrl(
          "sl",
          "barve-in-premazi-za-les/protipozarna-lesna-zascita",
        ),
      },
    ],
    metalSection: {
      eyebrow: "Barvni premazi za kovino",
      title: "Preverite našo ponudbo premazov za kovino",
      description:
        "Vse kovine potrebujejo zaščito, s katero ohranijo nespremenjen videz in želene lastnosti. V našem prodajnem programu proizvajalca INTERNATIONAL najdete antikorozivne in dekorativne premaze za celotno kovinsko industrijo.",
      sectors: [
        {
          title: "Transport, strojegradnja, rudarstvo",
          image: "/media/categories/metal-transport.jpg",
          imageAlt: "Premazi za transport, strojegradnjo in rudarstvo",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl(
            "sl",
            "barve-in-premazi-za-kovino/transport-strojegradnja-rudarstvo",
          ),
        },
        {
          title: "Pasivna protipožarna zaščita",
          image: "/media/categories/metal-fire-protection.jpg",
          imageAlt: "Pasivna protipožarna zaščita jeklenih konstrukcij",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl(
            "sl",
            "barve-in-premazi-za-kovino/pasivna-protipozarna-zascita",
          ),
        },
        {
          title: "Naftna industrija",
          image: "/media/categories/metal-oil-industry.jpg",
          imageAlt: "Premazi za naftno industrijo",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl(
            "sl",
            "barve-in-premazi-za-kovino/naftna-industrija",
          ),
        },
        {
          title: "Ladijski program",
          image: "/media/categories/metal-marine.jpg",
          imageAlt: "Premazi za ladijski program",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl(
            "sl",
            "barve-in-premazi-za-kovino/ladijski-program",
          ),
        },
        {
          title: "Konstrukcije",
          image: "/media/categories/metal-constructions.jpg",
          imageAlt: "Antikorozijski premazi za konstrukcije",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl("sl", "barve-in-premazi-za-kovino/konstrukcije"),
        },
        {
          title: "Energetika",
          image: "/media/categories/metal-energetics.jpg",
          imageAlt: "Premazi za energetiko",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl("sl", "barve-in-premazi-za-kovino/energetika"),
        },
        {
          title: "Aerospace",
          image: "/media/categories/metal-aviation.jpg",
          imageAlt: "Letalo Saab GE Aerospace med letom",
          ctaLabel: "Poglej več",
          ctaHref: categoryUrl(
            "sl",
            "barve-in-premazi-za-kovino/letalski-programi",
          ),
        },
      ],
    },
    aboutSection: {
      eyebrow: "O nas",
      title: "Kdo smo in s čim se ukvarjamo",
      paragraphs: [
        "Naše podjetje se že dobrih 23 let ukvarja s svetovanjem in prodajo profesionalnih premaznih sistemov.",
        "V tem času smo uspešno zaključili že več kot 1.000 projektov in se uveljavili kot eno izmed vodilnih podjetij na področju profesionalnih barv in premazov pri nas.",
      ],
      anniversaryDisplay: "že 23 let",
      video: {
        src: "https://player.vimeo.com/video/830532022?color&autopause=0&loop=0&muted=0&title=1&portrait=0&byline=0&h=3d8aab3f91",
        title: "Predstavitveni video podjetja DO-RAL",
      },
    },
    referencesSection: {
      eyebrow: "Reference",
      title: "Uspešno smo zaključili že več kot 1.000 projektov",
      items: [
        {
          title: "Hotel Bohinj",
          image: "/media/references/hotel-bohinj.jpg",
          imageAlt: "Hotel Bohinj",
          ctaLabel: "Poglej več",
          ctaHref: referenceUrl("sl", "hotel-bohinj"),
        },
        {
          title: "Hotel Soča",
          image: "/media/references/hotel-soca.jpg",
          imageAlt: "Hotel Soča",
          ctaLabel: "Poglej več",
          ctaHref: referenceUrl("sl", "hotel-soca"),
        },
        {
          title: "Okna Lesko",
          image: "/media/references/lesko-windows.jpg",
          imageAlt: "Okna Lesko",
          ctaLabel: "Poglej več",
          ctaHref: referenceUrl("sl", "okna-lesko"),
        },
        {
          title: "Medgeneracijski center Bled",
          image: "/media/references/center-bled.jpg",
          imageAlt: "Medgeneracijski center Bled",
          ctaLabel: "Poglej več",
          ctaHref: referenceUrl("sl", "medgeneracijski-center-bled"),
        },
        {
          title: "Vrata Doors",
          image: "/media/references/doors.jpg",
          imageAlt: "Vrata Doors",
          ctaLabel: "Poglej več",
          ctaHref: referenceUrl("sl", "vrata-doors"),
        },
      ],
    },
    turnkeySection: {
      eyebrow: "OD A DO Ž",
      title: "Projekti »na ključ«",
      description:
        "V našem podjetju vam pomagamo pri izvedbi vašega celotnega projekta. To vključuje pomoč pri izbiri pravega premaza in barvnega odtenka, svetovanje o ustreznem sistemu barvanja, tehnični nadzor nad projektom, skupaj z vso potrebno dokumentacijo, kot so certifikati, tehnični in varnostni listi ter zaključno poročilo, ki ga uredi naš »hišni« FROSIO inšpektor (Level 3).",
      capabilities: [
        "Svetovanje o ustreznem premazu",
        "Izbira ustreznega barvnega odtenka",
        "Tehnična pomoč",
        "Testiranja in poročila",
        "Pomoč pri izbiri primernega izvajalca barvanja",
      ],
    },
    stats: [
      { value: "1000 +", label: "Dokončanih projektov" },
      { value: "23 +", label: "Let tradicije" },
      { value: "10 +", label: "Članov ekipe" },
      { value: "75.000 +", label: "Litrov prodane barve za les v 2024" },
      { value: "220.000 +", label: "Litrov prodane barve za kovino v 2025" },
    ],
    inquirySection: {
      eyebrow: "Kontakt",
      title: "Pošljite povpraševanje",
      description:
        "Stopite v stik z našo ekipo za izbiro premaznega sistema, tehnične liste ali ponudbo za vaš projekt.",
      phoneLabel: "Telefon",
      emailLabel: "E-pošta",
      addressLabel: "DO-RAL trgovina",
    },
  },
  en: {
    seoTitle: "Home - DO-RAL d.o.o.",
    seoDescription:
      "Consulting and supply of professional coating systems for wood, metal, fire protection, and aerospace. Over 23 years of tradition and 1,000+ completed projects.",
    anchorMetal: "metal",
    anchorPartners: "partners",
    anchorReferences: "references",
    anchorInquiry: "inquiry",
    hero: {
      title: "Professional paints and coatings",
      video: "/media/home/hero-video.mp4",
      poster: "/media/home/hero-building.jpg",
      posterAlt: "DO-RAL d.o.o. headquarters in Škofja Loka",
      leftAction: {
        label: "Metal",
        href: "#metal",
      },
      rightAction: {
        label: "Wood",
        href: categoryUrl("en", "paints-and-coatings-for-wood"),
      },
    },
    pillars: [
      "Custom solutions",
      "Permanent stock of coatings",
      "Flexible delivery",
      "Own color machines",
    ],
    partnersSection: {
      eyebrow: "Who we cooperate with",
      title: "We cooperate with global giants of color coatings",
      items: [
        {
          name: "AkzoNobel Aerospace Coatings",
          logo: "/media/partners/akzonobel-aerospace.png",
          width: 1536,
          height: 1024,
          description:
            "AkzoNobel Aerospace Coatings is a leading global supplier of high-performance coatings for commercial, military and general aviation. Its certified systems are designed for demanding conditions, long service life and reliable protection of aircraft surfaces. DO-RAL is the official representative of AkzoNobel Aerospace Coatings and provides professional support in selecting the appropriate coating system.",
        },
        {
          name: "International®",
          logo: "/media/partners/international-akzonobel.png",
          width: 2079,
          height: 756,
          description:
            "In 2018, we proudly became the official distributor and representative of the International® brand, a leader in anti-corrosive industrial and marine coatings. In our varied sales program, you can find both International® coatings for anti-corrosion and fire protection, as well as protective and decorative coatings for coastal and marine structures.",
        },
        {
          name: "ADLER",
          logo: "/media/partners/adler.png",
          width: 400,
          height: 120,
          description:
            "Adler is a Tyrolean manufacturer of paints and coatings for wood, which found inspiration for its products in the extreme climatic conditions of the Alps. For 40 years, it has been offering its customers innovative and high-quality solutions for the protection of wooden surfaces that are resistant, stable and long-lasting. It is considered a pioneer in waterproof window coating systems and more than two-thirds of its products are water-based, which contributes to environmental and climate protection.",
        },
        {
          name: "Votteler",
          logo: "/media/partners/votteler.png",
          width: 400,
          height: 120,
          description:
            "Votteler is a leading developer, manufacturer and supplier of high-quality coatings and paints for a wide range of industries. Their most important advantage is the exceptional expertise of their specialists, which is reflected in the quality of their products. They provide their customers worldwide with superior knowledge and support, as well as innovative and customized solutions.",
        },
        {
          name: "ICRO",
          logo: "/media/partners/icro.png",
          width: 400,
          height: 120,
          description:
            "ICRO (Ital. ‘Industrie Chimiche Riunite Orobie’) is an Italian company specialized in the production and supply of paints and coating systems. With over 30 years of experience, ICRO provides innovative solutions to various industries including automotive, aerospace and marine.",
        },
        {
          name: "Solvepi",
          logo: "/media/partners/solvepi.png",
          width: 400,
          height: 120,
          description:
            "Since 1985, the Italian company Solvepi has been providing high-quality products and solutions in the field of solvents, thinners and a wide variety of abrasives.",
        },
        {
          name: "Treet",
          logo: "/media/partners/treet.png",
          width: 2897,
          height: 895,
          description:
            "Treet promotes sustainable timber construction by developing and manufacturing transparent, environmentally friendly fire-retardant coatings for interior and exterior wooden surfaces.",
        },
      ],
    },
    woodRows: [
      {
        eyebrow: "Coatings for wood",
        title: "Exterior coatings for wood",
        description:
          "Wood can be affected by many external factors, so we must ensure that it remains healthy and attractive. We offer a wide range of varnishes and coatings for all exterior wooden surfaces. Our ADLER products will keep your wooden house looking like new.",
        image: "/media/categories/wood-exterior.jpg",
        imageAlt: "Exterior wood protection with ADLER coatings",
        ctaLabel: "Offer",
        ctaHref: categoryUrl(
          "en",
          "paints-and-coatings-for-wood/external-coatings",
        ),
      },
      {
        eyebrow: "Coatings for wood",
        title: "Interior coatings for wood",
        description:
          "Wooden furniture brings a homely atmosphere to any home. With furniture varnishes ICRO and VOTTELER we ensure that the physical and mechanical properties of the wood are improved, the furniture is given a modern look and you get the style and colour you wanted.",
        image: "/media/categories/wood-interior.jpg",
        imageAlt: "Interior wood furniture coatings ICRO and VOTTELER",
        ctaLabel: "Offer",
        ctaHref: categoryUrl(
          "en",
          "paints-and-coatings-for-wood/internal-coatings",
        ),
      },
      {
        eyebrow: "Coatings for wood",
        title: "Fire protection for wood",
        description:
          "Explore our range of fire protection coatings for interior and exterior wooden surfaces. Choose a coating system suited to your project and the intended use of the wood.",
        image: "/media/categories/wood-fire-protection.jpg",
        imageAlt: "Fire-protected timber facade at Wood Up in Paris",
        ctaLabel: "Offer",
        ctaHref: categoryUrl(
          "en",
          "paints-and-coatings-for-wood/fire-protection-for-wood",
        ),
      },
    ],
    metalSection: {
      eyebrow: "Coatings for metal",
      title: "Check our range of coatings for metal",
      description:
        "All metals need protection to preserve their unchanged appearance and desired properties. In our sales program of the manufacturer INTERNATIONAL, you can find anti-corrosive and decorative coatings for the entire metal industry.",
      sectors: [
        {
          title: "Transport, engineering, mining",
          image: "/media/categories/metal-transport.jpg",
          imageAlt: "Coatings for transport, engineering, and mining",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/transport-mechanical-engineering-mining",
          ),
        },
        {
          title: "Passive fire protection",
          image: "/media/categories/metal-fire-protection.jpg",
          imageAlt: "Passive fire protection for steel structures",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/passive-fire-protection",
          ),
        },
        {
          title: "Oil industry",
          image: "/media/categories/metal-oil-industry.jpg",
          imageAlt: "Coatings for the oil industry",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/oil-industry",
          ),
        },
        {
          title: "Shipping programme",
          image: "/media/categories/metal-marine.jpg",
          imageAlt: "Marine and shipping coatings",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/ship-program",
          ),
        },
        {
          title: "Constructions",
          image: "/media/categories/metal-constructions.jpg",
          imageAlt: "Coatings for steel constructions",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/constructions",
          ),
        },
        {
          title: "Energetics",
          image: "/media/categories/metal-energetics.jpg",
          imageAlt: "Coatings for energetics and wind assets",
          ctaLabel: "See more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/energetics",
          ),
        },
        {
          title: "Aerospace",
          image: "/media/categories/metal-aviation.jpg",
          imageAlt: "GE Aerospace Saab aircraft in flight",
          ctaLabel: "View more",
          ctaHref: categoryUrl(
            "en",
            "paints-and-coatings-for-metal/aviation-programs",
          ),
        },
      ],
    },
    aboutSection: {
      eyebrow: "About us",
      title: "Who we are and what we do",
      paragraphs: [
        "Our company has been dealing with consulting and sales of professional coating systems for more than 23 years.",
        "During this time, we have successfully completed more than 1,000 projects and established ourselves as one of the leading companies in the field of professional paints and coatings in our country.",
      ],
      anniversaryDisplay: "for 23 years",
      video: {
        src: "https://player.vimeo.com/video/830532022?color&autopause=0&loop=0&muted=0&title=1&portrait=0&byline=0&h=3d8aab3f91",
        title: "DO-RAL company presentation video",
      },
    },
    referencesSection: {
      eyebrow: "References",
      title: "We have successfully completed more than 1,000 projects",
      items: [
        {
          title: "Hotel Bohinj",
          image: "/media/references/hotel-bohinj.jpg",
          imageAlt: "Hotel Bohinj",
          ctaLabel: "Details",
          ctaHref: referenceUrl("en", "hotel-bohinj"),
        },
        {
          title: "Hotel Soča",
          image: "/media/references/hotel-soca.jpg",
          imageAlt: "Hotel Soča",
          ctaLabel: "Details",
          ctaHref: referenceUrl("en", "hotel-soca"),
        },
        {
          title: "Lesko Windows",
          image: "/media/references/lesko-windows.jpg",
          imageAlt: "Lesko Windows",
          ctaLabel: "Details",
          ctaHref: referenceUrl("en", "lesko-windows"),
        },
        {
          title: "Intergenerational Center Bled",
          image: "/media/references/center-bled.jpg",
          imageAlt: "Intergenerational Center Bled",
          ctaLabel: "Details",
          ctaHref: referenceUrl("en", "intergenerational-center-bled"),
        },
        {
          title: "Doors “Doors”",
          image: "/media/references/doors.jpg",
          imageAlt: "Doors “Doors”",
          ctaLabel: "Details",
          ctaHref: referenceUrl("en", "doors-doors"),
        },
      ],
    },
    turnkeySection: {
      eyebrow: "FROM A TO Z",
      title: "Turnkey projects",
      description:
        "In our company, we help you implement your entire project. This includes assistance in choosing the right coating and color shade, advice on the appropriate painting system, technical supervision of the project, together with all necessary documentation such as certificates, technical and safety data sheets and a final report prepared by our ‘in-house’ FROSIO inspector (Level 3).",
      capabilities: [
        "Advice on suitable coating",
        "Choosing the right shade",
        "Technical help",
        "Testing and reporting",
        "Help in choosing the right painting contractor",
      ],
    },
    stats: [
      { value: "1000 +", label: "Completed projects" },
      { value: "23 +", label: "Years of tradition" },
      { value: "10 +", label: "Team members" },
      { value: "75,000 +", label: "Liters of wood paint sold in 2024" },
      { value: "220,000 +", label: "Liters of metal paint sold in 2025" },
    ],
    inquirySection: {
      eyebrow: "Contact",
      title: "Send enquiry",
      description:
        "Reach out to our team for coating system advice, technical data sheets, or a tailored project quote.",
      phoneLabel: "Telephone",
      emailLabel: "Email",
      addressLabel: "DO-RAL store",
    },
  },
  hr: {
    seoTitle: "Početna - DO-RAL d.o.o.",
    seoDescription:
      "Savjetovanje i prodaja profesionalnih sustava premaza za drvo, metal, protupožarnu zaštitu i zrakoplovstvo. Više od 23 godina tradicije i više od 1.000 završenih projekata.",
    anchorMetal: "metal",
    anchorPartners: "partneri",
    anchorReferences: "reference",
    anchorInquiry: "upit",
    hero: {
      title: "Profesionalne boje i premazi",
      video: "/media/home/hero-video.mp4",
      poster: "/media/home/hero-building.jpg",
      posterAlt: "Poslovni objekt DO-RAL d.o.o. u Škofjoj Loki",
      leftAction: {
        label: "Metal",
        href: "#metal",
      },
      rightAction: {
        label: "Drvo",
        href: categoryUrl("hr", "paints-and-coatings-for-wood"),
      },
    },
    pillars: [
      "Rješenja po mjeri",
      "Stalna zaliha premaza",
      "Fleksibilna dostava",
      "Vlastiti strojevi za nijansiranje",
    ],
    partnersSection: {
      eyebrow: "S kim surađujemo",
      title: "Surađujemo sa svjetskim liderima u proizvodnji premaza",
      items: [
        {
          name: "AkzoNobel Aerospace Coatings",
          logo: "/media/partners/akzonobel-aerospace.png",
          width: 1536,
          height: 1024,
          description:
            "AkzoNobel Aerospace Coatings vodeći je svjetski dobavljač visokoučinkovitih premaza za komercijalno, vojno i opće zrakoplovstvo. Njegovi certificirani sustavi namijenjeni su zahtjevnim uvjetima, dugom vijeku trajanja i pouzdanoj zaštiti površina zrakoplova. DO-RAL je službeni zastupnik za AkzoNobel Aerospace Coatings i pruža stručnu podršku pri odabiru odgovarajućeg sustava premaza.",
        },
        {
          name: "International®",
          logo: "/media/partners/international-akzonobel.png",
          width: 2079,
          height: 756,
          description:
            "Godine 2018. s ponosom smo postali službeni distributer i zastupnik marke International®, lidera u antikorozivnim premazima za industriju i brodove. U našoj raznovrsnoj ponudi pronaći ćete International® premaze za antikorozivnu i protupožarnu zaštitu te zaštitne i dekorativne premaze za obalne i morske konstrukcije.",
        },
        {
          name: "ADLER",
          logo: "/media/partners/adler.png",
          width: 400,
          height: 120,
          description:
            "Adler je tirolski proizvođač boja i premaza za drvo, nadahnut ekstremnim klimatskim uvjetima Alpa. Već 40 godina kupcima nudi inovativna i kvalitetna rješenja za otpornu, stabilnu i dugotrajnu zaštitu drvenih površina. Smatra se pionirom u vodootpornim sustavima premaza za prozore i više od dvije trećine njegovih proizvoda je na bazi vode, što pridonosi zaštiti okoliša i klime.",
        },
        {
          name: "Votteler",
          logo: "/media/partners/votteler.png",
          width: 400,
          height: 120,
          description:
            "Votteler je vodeći razvijač, proizvođač i dobavljač visokokvalitetnih premaza i boja za širok raspon industrija. Njihova najvažnija prednost je iznimna stručnost njihovih stručnjaka koja se očituje u kvaliteti njihovih proizvoda. Svojim klijentima diljem svijeta pružaju vrhunsko znanje i podršku, kao i inovativna i prilagođena rješenja.",
        },
        {
          name: "ICRO",
          logo: "/media/partners/icro.png",
          width: 400,
          height: 120,
          description:
            "ICRO (tal. ‘Industrie Chimiche Riunite Orobie’) je talijanska tvrtka specijalizirana za proizvodnju i opskrbu bojama i sustavima premaza. S preko 30 godina iskustva, ICRO nudi inovativna rješenja za različite industrije uključujući automobilsku, zrakoplovnu i pomorstvo.",
        },
        {
          name: "Solvepi",
          logo: "/media/partners/solvepi.png",
          width: 400,
          height: 120,
          description:
            "Talijanska tvrtka Solvepi od 1985. godine pruža visokokvalitetne proizvode i rješenja na području otapala, razrjeđivača i raznih abraziva.",
        },
        {
          name: "Treet",
          logo: "/media/partners/treet.png",
          width: 2897,
          height: 895,
          description:
            "Finska tvrtka Treet potiče održivu drvenu gradnju razvojem i proizvodnjom transparentnih, ekološki prihvatljivih protupožarnih lazura za unutarnje i vanjske drvene površine.",
        },
      ],
    },
    woodRows: [
      {
        eyebrow: "Premazi za drvo",
        title: "Vanjski premazi za drvo",
        description:
          "Na drvo utječu brojni vanjski čimbenici, stoga ga treba održavati zdravim i privlačnim. Nudimo širok izbor lakova i premaza za sve vanjske drvene površine. Naši ADLER proizvodi pomoći će da vaša drvena kuća izgleda kao nova.",
        image: "/media/categories/wood-exterior.jpg",
        imageAlt: "Vanjska zaštita drvenih površina premazima ADLER",
        ctaLabel: "Ponuda",
        ctaHref: categoryUrl(
          "hr",
          "paints-and-coatings-for-wood/external-coatings",
        ),
      },
      {
        eyebrow: "Premazi za drvo",
        title: "Unutarnji premazi za drvo",
        description:
          "Drveni namještaj unosi toplinu u svaki dom. Lakovi za namještaj ICRO i VOTTELER poboljšavaju fizikalna i mehanička svojstva drva te daju moderan izgled, stil i boju kakvu ste željeli.",
        image: "/media/categories/wood-interior.jpg",
        imageAlt: "Unutarnji lakovi za namještaj ICRO i VOTTELER",
        ctaLabel: "Ponuda",
        ctaHref: categoryUrl(
          "hr",
          "paints-and-coatings-for-wood/internal-coatings",
        ),
      },
      {
        eyebrow: "Premazi za drvo",
        title: "Protupožarna zaštita drva",
        description:
          "Istražite našu ponudu protupožarnih premaza za unutarnje i vanjske drvene površine. Odaberite sustav premaza prilagođen projektu i namjeni drva.",
        image: "/media/categories/wood-fire-protection.jpg",
        imageAlt: "Protupožarno zaštićena drvena fasada Wood Up u Parizu",
        ctaLabel: "Ponuda",
        ctaHref: categoryUrl(
          "hr",
          "paints-and-coatings-for-wood/fire-protection-for-wood",
        ),
      },
    ],
    metalSection: {
      eyebrow: "Premazi za metal",
      title: "Pogledajte našu ponudu premaza za metal",
      description:
        "Svi metali trebaju zaštitu kako bi zadržali nepromijenjen izgled i željena svojstva. U našoj ponudi proizvođača INTERNATIONAL pronaći ćete antikorozivne i dekorativne premaze za cijelu metalnu industriju.",
      sectors: [
        {
          title: "Transport, strojarstvo i rudarstvo",
          image: "/media/categories/metal-transport.jpg",
          imageAlt: "Premazi za transport, strojarstvo i rudarstvo",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/transport-mechanical-engineering-mining",
          ),
        },
        {
          title: "Pasivna protupožarna zaštita",
          image: "/media/categories/metal-fire-protection.jpg",
          imageAlt: "Pasivna protupožarna zaštita čeličnih konstrukcija",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/passive-fire-protection",
          ),
        },
        {
          title: "Naftna industrija",
          image: "/media/categories/metal-oil-industry.jpg",
          imageAlt: "Premazi za naftnu industriju",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/oil-industry",
          ),
        },
        {
          title: "Brodarski program",
          image: "/media/categories/metal-marine.jpg",
          imageAlt: "Premazi za brodarski program",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/ship-program",
          ),
        },
        {
          title: "Konstrukcije",
          image: "/media/categories/metal-constructions.jpg",
          imageAlt: "Antikorozivni premazi za konstrukcije",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/constructions",
          ),
        },
        {
          title: "Energetika",
          image: "/media/categories/metal-energetics.jpg",
          imageAlt: "Premazi za energetiku",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/energetics",
          ),
        },
        {
          title: "Aerospace",
          image: "/media/categories/metal-aviation.jpg",
          imageAlt: "Zrakoplov Saab GE Aerospace u letu",
          ctaLabel: "Saznajte više",
          ctaHref: categoryUrl(
            "hr",
            "paints-and-coatings-for-metal/aviation-programs",
          ),
        },
      ],
    },
    aboutSection: {
      eyebrow: "O nama",
      title: "Tko smo i što radimo",
      paragraphs: [
        "Naša se tvrtka više od 23 godine bavi savjetovanjem i prodajom profesionalnih sustava premaza.",
        "U tom smo razdoblju uspješno završili više od 1.000 projekata i etablirali se kao jedna od vodećih tvrtki na području profesionalnih boja i premaza u regiji.",
      ],
      anniversaryDisplay: "već 23 godine",
      video: {
        src: "https://player.vimeo.com/video/830532022?color&autopause=0&loop=0&muted=0&title=1&portrait=0&byline=0&h=3d8aab3f91",
        title: "Predstavljanje tvrtke DO-RAL",
      },
    },
    referencesSection: {
      eyebrow: "Reference",
      title: "Uspješno smo završili više od 1.000 projekata",
      items: [
        {
          title: "Hotel Bohinj",
          image: "/media/references/hotel-bohinj.jpg",
          imageAlt: "Hotel Bohinj",
          ctaLabel: "Detalji",
          ctaHref: referenceUrl("hr", "hotel-bohinj"),
        },
        {
          title: "Hotel Soča",
          image: "/media/references/hotel-soca.jpg",
          imageAlt: "Hotel Soča",
          ctaLabel: "Detalji",
          ctaHref: referenceUrl("hr", "hotel-soca"),
        },
        {
          title: "Prozori Lesko",
          image: "/media/references/lesko-windows.jpg",
          imageAlt: "Prozori Lesko",
          ctaLabel: "Detalji",
          ctaHref: referenceUrl("hr", "lesko-windows"),
        },
        {
          title: "Međugeneracijski centar Bled",
          image: "/media/references/center-bled.jpg",
          imageAlt: "Međugeneracijski centar Bled",
          ctaLabel: "Detalji",
          ctaHref: referenceUrl("hr", "intergenerational-center-bled"),
        },
        {
          title: "Vrata Doors",
          image: "/media/references/doors.jpg",
          imageAlt: "Vrata Doors",
          ctaLabel: "Detalji",
          ctaHref: referenceUrl("hr", "doors-doors"),
        },
      ],
    },
    turnkeySection: {
      eyebrow: "OD A DO Ž",
      title: "Projekti po principu ključ u ruke",
      description:
        "U našoj tvrtki pomažemo vam ostvariti cijeli projekt. To uključuje pomoć pri odabiru odgovarajućeg premaza i nijanse, savjetovanje o sustavu bojanja, tehnički nadzor projekta te svu potrebnu dokumentaciju, poput certifikata, tehničkih i sigurnosnih listova te završnog izvješća našeg FROSIO inspektora 3. razine.",
      capabilities: [
        "Savjetovanje o odgovarajućem premazu",
        "Odabir odgovarajuće nijanse",
        "Tehnička podrška",
        "Ispitivanje i izvještavanje",
        "Pomoć pri odabiru odgovarajućeg izvođača",
      ],
    },
    stats: [
      { value: "1000 +", label: "Završenih projekata" },
      { value: "23 +", label: "Godina tradicije" },
      { value: "10 +", label: "Članova tima" },
      { value: "75.000 +", label: "Litara boje za drvo prodano 2024." },
      { value: "220.000 +", label: "Litara boje za metal prodano 2025." },
    ],
    inquirySection: {
      eyebrow: "Kontakt",
      title: "Pošaljite upit",
      description:
        "Obratite se našem timu za savjetovanje pri odabiru sustava premaza, tehničke listove ili ponudu za vaš projekt.",
      phoneLabel: "Telefon",
      emailLabel: "E-pošta",
      addressLabel: "Trgovina DO-RAL",
    },
  },
};
