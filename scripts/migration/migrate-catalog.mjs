import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import {
  copyFile,
  mkdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { load } from "cheerio";

import {
  categorySchema,
  productSchema,
} from "../../src/content-model/schemas.ts";
import { validateContentRecords } from "../lib/content-model-validation.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const v2Root = path.resolve(scriptDir, "..", "..");
const v1Root = path.resolve(v2Root, "..", "DoRal");
const v1MirrorDir = path.join(v1Root, "src", "data", "mirrored");
const v1PublicDir = path.join(v1Root, "public");
const v2ContentRoot = path.join(v2Root, "src", "content");
const v2CategoriesDir = path.join(v2ContentRoot, "categories");
const v2ProductsDir = path.join(v2ContentRoot, "products");
const v2PublicDir = path.join(v2Root, "public");
const reportPath = path.join(
  v2Root,
  "reports",
  "catalog-migration-report.json",
);

const OBSERVED_AT = "2026-09-17T15:30:56.323Z";

const cleanText = (value) => value.replace(/\s+/g, " ").trim();

const normalizeSlug = (raw) =>
  raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";

const sha256File = async (filePath) => {
  const buf = await readFile(filePath);
  return createHash("sha256").update(buf).digest("hex");
};

/**
 * Reads intrinsic width/height for PNG, JPEG, or SVG files without native deps.
 */
async function readImageDimensions(filePath) {
  const buf = await readFile(filePath);
  const ext = path.extname(filePath).toLowerCase();

  if (
    ext === ".png" &&
    buf.length >= 24 &&
    buf.toString("ascii", 1, 4) === "PNG"
  ) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }

  if ((ext === ".jpg" || ext === ".jpeg") && buf.length >= 4) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) {
        offset++;
        continue;
      }
      const marker = buf[offset + 1];
      if (
        marker === 0xd8 ||
        marker === 0xd9 ||
        (marker >= 0xd0 && marker <= 0xd7)
      ) {
        offset += 2;
        continue;
      }
      const length = buf.readUInt16BE(offset + 2);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        return {
          height: buf.readUInt16BE(offset + 5),
          width: buf.readUInt16BE(offset + 7),
        };
      }
      if (length < 2) break;
      offset += 2 + length;
    }
  }

  if (ext === ".svg") {
    const svg = buf.toString("utf8");
    const vb = svg.match(
      /viewBox=["'][\s,]*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i,
    );
    if (vb) {
      return {
        width: Math.max(1, Math.round(Number(vb[1]))),
        height: Math.max(1, Math.round(Number(vb[2]))),
      };
    }
  }

  return { width: 800, height: 600 };
}

const categoryPairs = [
  {
    key: "category:paints-and-coatings-for-wood",
    parentKey: null,
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/",
    en: "/en/product-category/paints-and-coatings-for-wood/",
  },
  {
    key: "category:internal-coatings",
    parentKey: "category:paints-and-coatings-for-wood",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/",
  },
  {
    key: "category:general-use",
    parentKey: "category:internal-coatings",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/",
  },
  {
    key: "category:acrylic-coatings",
    parentKey: "category:general-use",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/akrilni-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/acrylic-coatings/",
  },
  {
    key: "category:polyurethane-coatings",
    parentKey: "category:general-use",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/poliuretanski-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/polyurethane-coatings/",
  },
  {
    key: "category:water-based-coatings",
    parentKey: "category:general-use",
    order: 30,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/vodni-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/water-based-coatings/",
  },
  {
    key: "category:solvents-and-additives",
    parentKey: "category:general-use",
    order: 40,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/topila-in-dodatki/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/solvents-and-additives/",
  },
  {
    key: "category:mix-system",
    parentKey: "category:general-use",
    order: 50,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/splosna-uporaba/mix-sistem/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/general-use/mix-system/",
  },
  {
    key: "category:challenging-surfaces",
    parentKey: "category:internal-coatings",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/",
  },
  {
    key: "category:oils",
    parentKey: "category:challenging-surfaces",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/olja/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/oils/",
  },
  {
    key: "category:polyurethane-acrylic-coatings",
    parentKey: "category:challenging-surfaces",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/pu-akrilni-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/polyurethane-acrylic-coatings/",
  },
  {
    key: "category:special-products",
    parentKey: "category:challenging-surfaces",
    order: 30,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/zahtevne-povrsine/specialni-produkti/",
    en: "/en/product-category/paints-and-coatings-for-wood/internal-coatings/challenging-surfaces/special-products/",
  },
  {
    key: "category:external-coatings",
    parentKey: "category:paints-and-coatings-for-wood",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/",
  },
  {
    key: "category:windows",
    parentKey: "category:external-coatings",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/okna/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/windows/",
  },
  {
    key: "category:doors",
    parentKey: "category:external-coatings",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/vrata/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/doors/",
  },
  {
    key: "category:wooden-houses-balconies-canopies-and-garden-furniture",
    parentKey: "category:external-coatings",
    order: 30,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/",
  },
  {
    key: "category:solvent-materials-pullex",
    parentKey: "category:wooden-houses-balconies-canopies-and-garden-furniture",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/topilni-materiali-pullex/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/solvent-materials-pullex/",
  },
  {
    key: "category:water-materials-lignovit",
    parentKey: "category:wooden-houses-balconies-canopies-and-garden-furniture",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/lesene-hise-balkoni-nadstreski-vrtno-pohistvo/vodni-materiali-lignovit/",
    en: "/en/product-category/paints-and-coatings-for-wood/external-coatings/wooden-houses-balconies-canopies-and-garden-furniture/water-materials-lignovit/",
  },
  {
    key: "category:paints-and-coatings-for-metal",
    parentKey: null,
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/",
    en: "/en/product-category/paints-and-coatings-for-metal/",
  },
  {
    key: "category:constructions",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 10,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/konstrukcije/",
    en: "/en/product-category/paints-and-coatings-for-metal/constructions/",
  },
  {
    key: "category:energetics",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 20,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/energetika/",
    en: "/en/product-category/paints-and-coatings-for-metal/energetics/",
  },
  {
    key: "category:oil-industry",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 30,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/naftna-industrija/",
    en: "/en/product-category/paints-and-coatings-for-metal/oil-industry/",
  },
  {
    key: "category:passive-fire-protection",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 40,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/pasivna-protipozarna-zascita/",
    en: "/en/product-category/paints-and-coatings-for-metal/passive-fire-protection/",
  },
  {
    key: "category:ship-program",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 50,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/ladijski-program/",
    en: "/en/product-category/paints-and-coatings-for-metal/ship-program/",
  },
  {
    key: "category:transport-mechanical-engineering-mining",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 60,
    sl: "/kategorija-izdelka/barve-in-premazi-za-kovino/transport-strojegradnja-rudarstvo/",
    en: "/en/product-category/paints-and-coatings-for-metal/transport-mechanical-engineering-mining/",
  },
];

// Clean translation overrides where V1 mirrored slugs collide or titles need clean HR equivalents
const categoryTitleOverrides = {
  "category:wooden-houses-balconies-canopies-and-garden-furniture": {
    sl: "Lesene hiše, balkoni, nadstreški in vrtno pohištvo",
    en: "Wooden houses, balconies, canopies and garden furniture",
    hr: "Drvene kuće, balkoni, nadstrešnice i vrtni namještaj",
  },
  "category:solvent-materials-pullex": {
    sl: "Topilni materiali Pullex",
    en: "Solvent materials Pullex",
    hr: "Materijali na bazi otapala Pullex",
  },
  "category:water-materials-lignovit": {
    sl: "Vodni materiali Lignovit",
    en: "Water materials Lignovit",
    hr: "Materijali na bazi vode Lignovit",
  },
  "category:polyurethane-acrylic-coatings": {
    sl: "Poliuretanski akrilni premazi",
    en: "Polyurethane acrylic coatings",
    hr: "Poliuretansko-akrilni premazi",
  },
  "category:transport-mechanical-engineering-mining": {
    sl: "Transport, strojegradnja, rudarstvo",
    en: "Transport, mechanical engineering, mining",
    hr: "Transport, strojarstvo i rudarstvo",
  },
};

// Runtime-injected V1 categories (from customize-page.mjs)
const customCategories = [
  {
    key: "category:fire-protection-for-wood",
    parentKey: "category:paints-and-coatings-for-wood",
    order: 30,
    imageSource: "/media/treet-wood-up-paris.jpg",
    sl: {
      title: "Protipožarna lesna zaščita",
      slug: "protipozarna-lesna-zascita",
      description:
        "Protipožarni premazi in impregnacijski sistemi za notranje in zunanje lesene površine.",
      legacyPath:
        "/kategorija-izdelka/barve-in-premazi-za-les/protipozarna-lesna-zascita/",
    },
    en: {
      title: "Fire protection for wood",
      slug: "fire-protection-for-wood",
      description:
        "Fire-retardant coatings and impregnation systems for interior and exterior wooden surfaces.",
      legacyPath:
        "/en/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/",
    },
    hr: {
      title: "Protupožarna zaštita drva",
      slug: "fire-protection-for-wood",
      description:
        "Protupožarni premazi i impregnacijski sustavi za unutarnje i vanjske drvene površine.",
      legacyPath:
        "/hr/product-category/paints-and-coatings-for-wood/fire-protection-for-wood/",
    },
  },
  {
    key: "category:internal-fire-protection-for-wood",
    parentKey: "category:internal-coatings",
    order: 30,
    imageSource: "/wp-content/uploads/2023/04/notranje_povrsine.jpg",
    sl: {
      title: "Protipožarna lesna zaščita",
      slug: "notranja-protipozarna-lesna-zascita",
      description:
        "Za profesionalno protipožarno zaščito notranjih lesenih površin izberite med prozornimi premazi in impregnacijskimi sistemi NORFLAM® in ADLER Pyrolan.",
      legacyPath:
        "/kategorija-izdelka/barve-in-premazi-za-les/notranji-premazi/protipozarna-lesna-zascita/",
    },
    en: {
      title: "Fire protection for wood",
      slug: "interior-fire-protection-for-wood",
      description:
        "Transparent coatings and impregnation systems for professional fire protection of interior wooden surfaces, including NORFLAM® and ADLER Pyrolan.",
      legacyPath:
        "/en/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/",
    },
    hr: {
      title: "Protupožarna zaštita drva",
      slug: "interior-fire-protection-for-wood",
      description:
        "Prozirni premazi i impregnacijski sustavi za profesionalnu protupožarnu zaštitu unutarnjih drvenih površina, uključujući NORFLAM® i ADLER Pyrolan.",
      legacyPath:
        "/hr/product-category/paints-and-coatings-for-wood/internal-coatings/fire-protection-for-wood/",
    },
  },
  {
    key: "category:external-fire-protection-for-wood",
    parentKey: "category:external-coatings",
    order: 40,
    imageSource: "/media/treet-wood-up-paris.jpg",
    sl: {
      title: "Protipožarna lesna zaščita",
      slug: "zunanja-protipozarna-lesna-zascita",
      description:
        "Zunanja protipožarna zaščita združuje dokazano požarno učinkovitost in odpornost proti vremenskim vplivom za masivni in termično modificirani les.",
      legacyPath:
        "/kategorija-izdelka/barve-in-premazi-za-les/zunanji-premazi/protipozarna-lesna-zascita/",
    },
    en: {
      title: "Fire protection for wood",
      slug: "exterior-fire-protection-for-wood",
      description:
        "Exterior fire protection combining documented fire performance with weather resistance for solid timber and thermally modified wood.",
      legacyPath:
        "/en/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/",
    },
    hr: {
      title: "Protupožarna zaštita drva",
      slug: "exterior-fire-protection-for-wood",
      description:
        "Vanjska protupožarna zaštita koja spaja dokazanu požarnu učinkovitost i otpornost na vremenske uvjete za masivno i termički modificirano drvo.",
      legacyPath:
        "/hr/product-category/paints-and-coatings-for-wood/external-coatings/fire-protection-for-wood/",
    },
  },
  {
    key: "category:aviation-programs",
    parentKey: "category:paints-and-coatings-for-metal",
    order: 70,
    imageSource: "/media/FIA_SAAB.jpg",
    sl: {
      title: "Letalski program",
      slug: "letalski-programi",
      description:
        "Certificirani sistemi premazov AkzoNobel Aerospace Coatings, tehnično svetovanje in seznam kvalificiranih izdelkov za letalstvo.",
      legacyPath:
        "/kategorija-izdelka/barve-in-premazi-za-kovino/letalski-programi/",
    },
    en: {
      title: "Aviation programs",
      slug: "aviation-programs",
      description:
        "Certified AkzoNobel Aerospace Coatings systems, technical guidance, and qualified products list for demanding aviation applications.",
      legacyPath:
        "/en/product-category/paints-and-coatings-for-metal/aviation-programs/",
    },
    hr: {
      title: "Zrakoplovni programi",
      slug: "aviation-programs",
      description:
        "Certificirani sustavi premaza AkzoNobel Aerospace Coatings, tehničko savjetovanje i popis kvalificiranih proizvoda za zrakoplovstvo.",
      legacyPath:
        "/hr/product-category/paints-and-coatings-for-metal/aviation-programs/",
    },
  },
];

// Runtime-injected custom products from customize-page.mjs
const customProducts = [
  {
    key: "product:norflam-w310-nt-deco",
    code: "NORFLAM W310",
    categoryKeys: [
      "category:internal-fire-protection-for-wood",
      "category:external-fire-protection-for-wood",
    ],
    imageSource: "/media/norflam-w310-package-white.png",
    externalLink: {
      sl: { label: "TREET", href: "https://www.treet.solutions/" },
      en: { label: "TREET", href: "https://www.treet.solutions/" },
    },
    documents: [
      {
        id: "document:norflam-w310-brochure",
        label: {
          sl: "Brošura (EN, PDF)",
          en: "Brochure (PDF)",
        },
        source: "/documents/NORFLAM-W310-brosura-EN.pdf",
        kind: "brochure",
      },
      {
        id: "document:norflam-w310-tds",
        label: {
          sl: "Tehnični list v3.0 (EN, PDF)",
          en: "Technical data sheet v3.0 (PDF)",
        },
        source: "/documents/NORFLAM-W310-NT-Deco-TDS-v3.0-EN.pdf",
        kind: "datasheet",
      },
    ],
    sl: {
      route: "/izdelek/norflam-w310-nt-deco/",
      eyebrow: "Protipožarni premaz za les",
      title: "NORFLAM® W310 (NT Deco)",
      slug: "norflam-w310-nt-deco",
      summary:
        "Vodni, biološko osnovan protipožarni premaz za les do razreda B-s1, d0",
      description:
        "Vodni, biološko osnovan protipožarni premaz za zunanje in notranje lesene površine. Omogoča požarno zaščito do razreda B-s1, d0 ter ohranja naraven videz lesa s prozornim ali toniranim polprosojnim zaključkom.",
      features: [
        { label: "Požarni razred", value: "do B-s1, d0" },
        { label: "Poraba", value: "150–350 g/m² glede na podlago" },
        { label: "Embalaža", value: "5–25 l in 300–1000 l IBC" },
        { label: "VOC", value: "2,5 g/l" },
      ],
      uses: [
        "Zunanje fasadne obloge in notranje lesene obloge",
        "Notranji CLT, lesne plošče in lepljen les",
        "Smreka, macesen, cedra in duglazija",
        "Industrijski nanos ter nanos na objektu ali zunaj njega",
      ],
      detailSections: [
        {
          title: "Uporaba in podlage",
          items: [
            "Zunanje fasadne obloge in notranje lesene obloge",
            "Notranji CLT, lesne plošče in lepljen les",
            "Smreka, macesen, cedra in duglazija",
            "Industrijski nanos ter nanos na objektu ali zunaj njega",
          ],
        },
        {
          title: "Lastnosti",
          items: [
            "Premaz na vodni osnovi z zelo nizko vsebnostjo VOC",
            "Prozoren ali toniran polprosojni videz",
            "UV-zaščita pri toniranih odtenkih",
            "EPD, M1, A+, LEED in BREEAM",
            "Vzdrževalni interval zunaj do 5–10 let",
          ],
        },
        {
          title: "Nanos",
          items: [
            "Air-mix ali airless brizganje, čopična linija, oblivanje ali vacumat",
            "Temperatura izdelka in zraka 15–50 °C",
            "Relativna vlažnost 20–60 %, vlažnost lesa 5–25 %",
            "Končno sušenje 48 ur pri 18 °C in 60 % relativni vlažnosti",
            "Brez redčenja in brez zaključnega premaza",
          ],
        },
      ],
      importantNote:
        "Izdelek je namenjen profesionalni uporabi. Pri rezanju že obdelanega lesa je treba izpostavljene površine ponovno zaščititi, pritrdilni elementi v stiku z obdelanim lesom pa morajo biti iz nerjavnega jekla.",
    },
    en: {
      route: "/en/product/norflam-w310-nt-deco/",
      eyebrow: "Flame retardant for wood",
      title: "NORFLAM® W310 (NT Deco)",
      slug: "norflam-w310-nt-deco",
      summary:
        "Water-borne bio-based flame retardant for wood up to class B-s1, d0",
      description:
        "Water-borne, bio-based flame retardant for exterior and interior wooden surfaces. It provides fire protection up to class B-s1, d0 while preserving the natural character of wood with a clear or toned semi-translucent finish.",
      features: [
        { label: "Fire class", value: "up to B-s1, d0" },
        {
          label: "Consumption",
          value: "150–350 g/m² depending on the substrate",
        },
        { label: "Packaging", value: "5–25 l and 300–1000 l IBC" },
        { label: "VOC", value: "2.5 g/l" },
      ],
      uses: [
        "Exterior cladding and interior wooden panelling",
        "Interior CLT, wood-based panels and glulam",
        "Spruce, larch, cedar and Douglas fir",
        "Industrial, on-site and off-site application",
      ],
      detailSections: [
        {
          title: "Uses and substrates",
          items: [
            "Exterior cladding and interior wooden panelling",
            "Interior CLT, wood-based panels and glulam",
            "Spruce, larch, cedar and Douglas fir",
            "Industrial, on-site and off-site application",
          ],
        },
        {
          title: "Properties",
          items: [
            "Water-borne coating with very low VOC",
            "Clear or toned semi-translucent finish",
            "UV protection for toned colours",
            "EPD, M1, A+, LEED and BREEAM",
            "Exterior maintenance interval up to 5–10 years",
          ],
        },
        {
          title: "Application",
          items: [
            "Air-mix or airless spray, brush line, flow coating or vacumat",
            "Product and air temperature 15–50 °C",
            "Relative humidity 20–60%, wood moisture content 5–25%",
            "Final drying for 48 hours at 18 °C and 60% relative humidity",
            "No thinning and no topcoat",
          ],
        },
      ],
      importantNote:
        "This product is for professional use. If treated wood is cut, the exposed areas must be treated again, and only stainless-steel fixings may be used in contact with treated wood.",
    },
  },
  {
    key: "product:norflam-w313",
    code: "NORFLAM W313",
    categoryKeys: ["category:external-fire-protection-for-wood"],
    imageSource: "/media/norflam-w313-package.png",
    externalLink: {
      sl: { label: "TREET", href: "https://www.treet.solutions/" },
      en: { label: "TREET", href: "https://www.treet.solutions/" },
    },
    documents: [
      {
        id: "document:norflam-timber-brochure",
        label: {
          sl: "Brošura NORFLAM fasade in interierji (EN, PDF)",
          en: "NORFLAM Timber Facades & Interiors Brochure (PDF)",
        },
        source:
          "/documents/NORFLAM-timber-facades-interiors-brochure-EN-2025.pdf",
        kind: "brochure",
      },
    ],
    sl: {
      route: "/izdelek/norflam-w313/",
      eyebrow: "Protipožarni premaz za termično modificiran les",
      title: "NORFLAM® W313",
      slug: "norflam-w313",
      summary: "Protipožarni premaz za termično modificiran les",
      description:
        "Biološko osnovan protipožarni premaz za notranje in zunanje površine iz termično modificirane smreke in bora. Ohranja naraven videz lesa s prozornim ali toniranim zaključkom.",
      features: [
        {
          label: "Uporaba",
          value: "Notranje in zunanje obloge, paneli in letvice",
        },
        { label: "Podlaga", value: "Termično modificirana smreka in bor" },
        { label: "Požarna učinkovitost", value: "D-s1, d0 po EN 13501-1" },
        { label: "Proizvajalec", value: "Treet" },
      ],
      uses: [
        "Notranje in zunanje obloge, paneli in letvice",
        "Termično modificirana smreka in bor",
      ],
      detailSections: [
        {
          title: "Glavne lastnosti",
          items: [
            "enokomponentni sistem na vodni osnovi",
            "za notranjo in zunanjo uporabo",
            "prozoren ali toniran videz",
            "primerno za projekte LEED in BREEAM",
          ],
        },
        {
          title: "Namen uporabe",
          items: [
            "Notranje in zunanje obloge, paneli in letvice",
            "Termično modificirana smreka in bor",
          ],
        },
        {
          title: "Nanos in dokumentacija",
          items: [
            "Končni požarni razred je odvisen od podlage, porabe in potrjenega sistema nanosa.",
          ],
        },
      ],
      importantNote:
        "Končni požarni razred je odvisen od podlage, porabe in potrjenega sistema nanosa.",
    },
    en: {
      route: "/en/product/norflam-w313/",
      eyebrow: "Flame retardant for thermally modified timber",
      title: "NORFLAM® W313",
      slug: "norflam-w313",
      summary: "Flame retardant for thermally modified timber",
      description:
        "Bio-based flame-retardant coating for interior and exterior surfaces made of thermally modified spruce and pine. It preserves the natural appearance of wood with a clear or toned finish.",
      features: [
        {
          label: "Use",
          value: "Interior and exterior cladding, panelling and slats",
        },
        { label: "Substrate", value: "Thermally modified spruce and pine" },
        {
          label: "Fire performance",
          value: "D-s1, d0 according to EN 13501-1",
        },
        { label: "Manufacturer", value: "Treet" },
      ],
      uses: [
        "Interior and exterior cladding, panelling and slats",
        "Thermally modified spruce and pine",
      ],
      detailSections: [
        {
          title: "Key properties",
          items: [
            "one-component, water-borne system",
            "for interior and exterior use",
            "clear or toned appearance",
            "suitable for LEED and BREEAM projects",
          ],
        },
        {
          title: "Intended use",
          items: [
            "Interior and exterior cladding, panelling and slats",
            "Thermally modified spruce and pine",
          ],
        },
        {
          title: "Application and documentation",
          items: [
            "The final fire classification depends on the substrate, application rate and the approved coating system.",
          ],
        },
      ],
      importantNote:
        "The final fire classification depends on the substrate, application rate and the approved coating system.",
    },
  },
  {
    key: "product:norflam-w212",
    code: "NORFLAM W212",
    categoryKeys: ["category:internal-fire-protection-for-wood"],
    imageSource: "/media/norflam-w212-package.png",
    externalLink: {
      sl: { label: "TREET", href: "https://www.treet.solutions/" },
      en: { label: "TREET", href: "https://www.treet.solutions/" },
    },
    documents: [],
    sl: {
      route: "/izdelek/norflam-w212/",
      eyebrow: "Protipožarni sistem za notranje lesene površine",
      title: "NORFLAM® W212",
      slug: "norflam-w212",
      summary: "Protipožarni sistem za notranje lesene površine (B-s1, d0)",
      description:
        "NORFLAM® W212 je prozoren oziroma polprosojno toniran protipožarni sistem na vodni osnovi za notranje lesene obloge in lesne plošče. Površinsko impregnira les, ohrani vidno strukturo podlage ter lahko v potrjenem sistemu doseže požarni razred B-s1, d0.",
      features: [
        { label: "Požarni razred", value: "B-s1, d0 v potrjenem sistemu" },
        { label: "Uporaba", value: "Notranje lesene površine" },
        { label: "Videz", value: "Prozoren ali polprosojno toniran" },
        { label: "Sistem", value: "Temeljni in zaključni premaz" },
      ],
      uses: [
        "stenske in stropne obloge v notranjih prostorih",
        "vezane plošče, OSB, MDF in drugi lesni materiali",
        "masivni les ter notranji leseni paneli",
        "profesionalna protipožarna obdelava vidnih lesenih površin",
      ],
      detailSections: [
        {
          title: "Namen uporabe",
          items: [
            "stenske in stropne obloge v notranjih prostorih",
            "vezane plošče, OSB, MDF in drugi lesni materiali",
            "masivni les ter notranji leseni paneli",
            "profesionalna protipožarna obdelava vidnih lesenih površin",
          ],
        },
        {
          title: "Lastnosti",
          items: [
            "Euroclass B-s1, d0 po EN 13501-1 v certificirani izvedbi",
            "premaz na vodni osnovi z nizko vsebnostjo VOC",
            "prozoren ali polprosojno toniran zaključek",
            "ohranjena vidna tekstura lesa",
            "primerno za širok nabor lesnih vrst in plošč",
          ],
        },
        {
          title: "Nanos in dokumentacija",
          items: [
            "temeljni in zaključni premaz se uporabljata kot potrjena celota",
            "količina, število obdelanih strani in način vgradnje morajo slediti certifikatu",
            "dodatni nepotrjeni zaključni premazi niso dovoljeni",
            "za končno specifikacijo preverite aktualni tehnični list sistema",
          ],
        },
      ],
      importantNote:
        "Požarni razred velja samo za preizkušen sistem. Podlaga, gostota in debelina lesa, poraba, število obdelanih strani ter način vgradnje morajo ustrezati klasifikacijskemu poročilu.",
    },
    en: {
      route: "/en/product/norflam-w212/",
      eyebrow: "Fire-retardant system for interior wood surfaces",
      title: "NORFLAM® W212",
      slug: "norflam-w212",
      summary: "Fire-retardant system for interior wood surfaces (B-s1, d0)",
      description:
        "NORFLAM® W212 is a clear or translucent, water-borne fire-retardant system for interior timber linings and wood-based panels. It impregnates the surface, keeps the wood texture visible and can achieve Euroclass B-s1, d0 as part of an approved system.",
      features: [
        { label: "Fire class", value: "B-s1, d0 in an approved system" },
        { label: "Use", value: "Interior wooden surfaces" },
        { label: "Appearance", value: "Clear or translucent toned" },
        { label: "System", value: "Primer and topcoat" },
      ],
      uses: [
        "interior wall and ceiling linings",
        "plywood, OSB, MDF and other wood-based panels",
        "solid wood and interior timber panels",
        "professional fire protection of visible wood surfaces",
      ],
      detailSections: [
        {
          title: "Intended use",
          items: [
            "interior wall and ceiling linings",
            "plywood, OSB, MDF and other wood-based panels",
            "solid wood and interior timber panels",
            "professional fire protection of visible wood surfaces",
          ],
        },
        {
          title: "Properties",
          items: [
            "Euroclass B-s1, d0 according to EN 13501-1 in a certified build-up",
            "water-borne, low-VOC formulation",
            "clear or translucent toned finish",
            "keeps the natural texture of wood visible",
            "suitable for a broad range of wood species and panel products",
          ],
        },
        {
          title: "Application and documentation",
          items: [
            "primer and topcoat must be used as the approved system",
            "application rate, treated sides and installation must follow the certificate",
            "unapproved additional topcoats must not be applied",
            "check the current system data sheet before final specification",
          ],
        },
      ],
      importantNote:
        "The fire classification applies only to the tested system. Substrate, density and thickness, application rate, treated sides and installation must comply with the classification report.",
    },
  },
  {
    key: "product:norflam-tp",
    code: "NORFLAM TP",
    categoryKeys: ["category:internal-fire-protection-for-wood"],
    imageSource: "/media/treet-logo-transparent.png",
    externalLink: {
      sl: { label: "TREET", href: "https://www.treet.solutions/" },
      en: { label: "TREET", href: "https://www.treet.solutions/" },
    },
    documents: [
      {
        id: "document:norflam-tp-tds",
        label: {
          sl: "Tehnični list NORFLAM TP v6.1 (EN, PDF)",
          en: "NORFLAM TP Technical data sheet v6.1 (PDF)",
        },
        source: "/documents/NORFLAM-TP-TDS-v6.1-EN.pdf",
        kind: "datasheet",
      },
    ],
    sl: {
      route: "/izdelek/norflam-tp/",
      eyebrow: "Protipožarna zaščita za notranje lesene površine",
      title: "NORFLAM® TP",
      slug: "norflam-tp",
      summary: "Brezbarvna transparentna zaščita za notranje lesene površine",
      description:
        "NORFLAM® TP je brezbarvna transparentna zaščita za notranjo protipožarno zaščito lesa.",
      features: [
        { label: "Uporaba", value: "Notranje lesene površine" },
        { label: "Videz", value: "Brezbarven in transparenten" },
        { label: "Proizvajalec", value: "Treet" },
      ],
      uses: ["notranje lesene površine", "protipožarna lesna zaščita"],
      detailSections: [
        {
          title: "Namen uporabe",
          items: ["notranje lesene površine", "protipožarna lesna zaščita"],
        },
        {
          title: "Videz",
          items: ["brezbarvna zaščita", "transparenten zaključek"],
        },
        {
          title: "Dokumentacija",
          items: [
            "aktualni tehnični list je dostopen pri materialu",
            "pogoje uporabe in sestavo sistema preverite v tehničnem listu",
          ],
        },
      ],
      importantNote:
        "Pri specifikaciji in nanosu upoštevajte aktualni tehnični list proizvajalca.",
    },
    en: {
      route: "/en/product/norflam-tp/",
      eyebrow: "Fire protection for interior wooden surfaces",
      title: "NORFLAM® TP",
      slug: "norflam-tp",
      summary: "Colourless transparent protection for interior wooden surfaces",
      description:
        "NORFLAM® TP is a colourless transparent protection for interior fire protection of wood.",
      features: [
        { label: "Use", value: "Interior wooden surfaces" },
        { label: "Appearance", value: "Colourless and transparent" },
        { label: "Manufacturer", value: "Treet" },
      ],
      uses: ["interior wooden surfaces", "fire protection for wood"],
      detailSections: [
        {
          title: "Intended use",
          items: ["interior wooden surfaces", "fire protection for wood"],
        },
        {
          title: "Appearance",
          items: ["colourless protection", "transparent finish"],
        },
        {
          title: "Documentation",
          items: [
            "the current technical data sheet is available with this material",
            "check the data sheet for application conditions and system build-up",
          ],
        },
      ],
      importantNote:
        "Follow the manufacturer’s current technical data sheet when specifying and applying the product.",
    },
  },
  {
    key: "product:norflam-w101",
    code: "NORFLAM W101",
    categoryKeys: ["category:internal-fire-protection-for-wood"],
    imageSource: "/media/norflam-w101-package-white.png",
    externalLink: {
      sl: { label: "TREET", href: "https://www.treet.solutions/" },
      en: { label: "TREET", href: "https://www.treet.solutions/" },
    },
    documents: [
      {
        id: "document:norflam-w101-brochure",
        label: {
          sl: "Brošura NORFLAM W101 (EN, PDF)",
          en: "NORFLAM W101 Brochure (PDF)",
        },
        source: "/documents/NORFLAM-W101-brochure-EN.pdf",
        kind: "brochure",
      },
      {
        id: "document:norflam-w101-tds",
        label: {
          sl: "Tehnični list NORFLAM W101 v2.1 (EN, PDF)",
          en: "NORFLAM W101 Technical data sheet v2.1 (PDF)",
        },
        source: "/documents/NORFLAM-W101-TDS-v2.1-EN.pdf",
        kind: "datasheet",
      },
    ],
    sl: {
      route: "/izdelek/norflam-w101/",
      eyebrow: "Protipožarna zaščita za notranje lesene površine",
      title: "NORFLAM® W101",
      slug: "norflam-w101",
      summary: "Brezbarvna transparentna zaščita za notranje lesene površine",
      description:
        "NORFLAM® W101 je brezbarvna transparentna zaščita za notranjo protipožarno zaščito lesa.",
      features: [
        { label: "Uporaba", value: "Notranje lesene površine" },
        { label: "Videz", value: "Brezbarven in transparenten" },
        { label: "Proizvajalec", value: "Treet" },
      ],
      uses: ["notranje lesene površine", "protipožarna lesna zaščita"],
      detailSections: [
        {
          title: "Namen uporabe",
          items: ["notranje lesene površine", "protipožarna lesna zaščita"],
        },
        {
          title: "Videz",
          items: ["brezbarvna zaščita", "transparenten zaključek"],
        },
        {
          title: "Dokumentacija",
          items: [
            "aktualni tehnični list je dostopen pri materialu",
            "pogoje uporabe in sestavo sistema preverite v tehničnem listu",
          ],
        },
      ],
      importantNote:
        "Pri specifikaciji in nanosu upoštevajte aktualni tehnični list proizvajalca.",
    },
    en: {
      route: "/en/product/norflam-w101/",
      eyebrow: "Fire protection for interior wooden surfaces",
      title: "NORFLAM® W101",
      slug: "norflam-w101",
      summary: "Colourless transparent protection for interior wooden surfaces",
      description:
        "NORFLAM® W101 is a colourless transparent protection for interior fire protection of wood.",
      features: [
        { label: "Use", value: "Interior wooden surfaces" },
        { label: "Appearance", value: "Colourless and transparent" },
        { label: "Manufacturer", value: "Treet" },
      ],
      uses: ["interior wooden surfaces", "fire protection for wood"],
      detailSections: [
        {
          title: "Intended use",
          items: ["interior wooden surfaces", "fire protection for wood"],
        },
        {
          title: "Appearance",
          items: ["colourless protection", "transparent finish"],
        },
        {
          title: "Documentation",
          items: [
            "the current technical data sheet is available with this material",
            "check the data sheet for application conditions and system build-up",
          ],
        },
      ],
      importantNote:
        "Follow the manufacturer’s current technical data sheet when specifying and applying the product.",
    },
  },
  {
    key: "product:adler-pyrolan",
    code: "ADLER Pyrolan",
    categoryKeys: ["category:internal-fire-protection-for-wood"],
    imageSource: "/media/adler-pyrolan-expand-top-white.png",
    externalLink: {
      sl: {
        label: "ADLER – protipožarni premazi",
        href: "https://www.adler-coatings.com/products/special-coating/fire-resistant-coatings~c759",
      },
      en: {
        label: "ADLER – fire-resistant coatings",
        href: "https://www.adler-coatings.com/products/special-coating/fire-resistant-coatings~c759",
      },
    },
    documents: [
      {
        id: "document:adler-pyrolan-base-d-tds",
        label: {
          sl: "Tehnični list Pyrolan Expand Base D 5393 (EN, PDF)",
          en: "Pyrolan Expand Base D 5393 technical data sheet (PDF)",
        },
        source: "/documents/ADLER-Pyrolan-Expand-Base-D-5393-TDS-EN.pdf",
        kind: "datasheet",
      },
      {
        id: "document:adler-pyrolan-top-tds",
        label: {
          sl: "Tehnični list Pyrolan Expand Top 5394 (EN, PDF)",
          en: "Pyrolan Expand Top 5394 technical data sheet (PDF)",
        },
        source: "/documents/ADLER-Pyrolan-Expand-Top-5394-TDS-EN.pdf",
        kind: "datasheet",
      },
    ],
    sl: {
      route: "/izdelek/adler-pyrolan/",
      eyebrow: "Protipožarni sistemi za les",
      title: "ADLER Pyrolan",
      slug: "adler-pyrolan",
      summary: "Vodni protipožarni sistemi Pyrolan Ionic KDI in Expand",
      description:
        "ADLER Pyrolan združuje protipožarne sisteme na vodni osnovi za izboljšanje odziva lesa in lesnih materialov na ogenj. Pyrolan Ionic prodre globoko v les z vakuumsko-tlačno impregnacijo, Pyrolan Expand pa se ob požaru razširi v toplotno izolacijsko zaščitno plast.",
      features: [
        { label: "Požarni razred", value: "do B-s1, d0 v potrjenem sistemu" },
        { label: "Sistemi", value: "Ionic KDI in Expand" },
        {
          label: "Uporaba",
          value: "Notranjost in potrjene zaščitene površine",
        },
        { label: "Osnova", value: "Vodni sistemi" },
      ],
      uses: [
        "stenske in stropne obloge ter ostrešja",
        "masivni les in lesne plošče v potrjenih sestavah",
        "notranji javni, poslovni in stanovanjski objekti",
        "zaščitene zunanje površine samo po predhodni tehnični potrditvi",
      ],
      detailSections: [
        {
          title: "Namen uporabe",
          items: [
            "stenske in stropne obloge ter ostrešja",
            "masivni les in lesne plošče v potrjenih sestavah",
            "notranji javni, poslovni in stanovanjski objekti",
            "zaščitene zunanje površine samo po predhodni tehnični potrditvi",
          ],
        },
        {
          title: "Lastnosti",
          items: [
            "Pyrolan Ionic je brezborova impregnacija na osnovi organskih fosforjevih spojin",
            "Pyrolan Expand tvori toplotno izolacijsko penasto plast",
            "na voljo so prozorni, tonirani in prekrivni sistemi",
            "sistemi so na vodni osnovi in namenjeni profesionalni uporabi",
            "naraven videz lesa se lahko v prozorni izvedbi večinoma ohrani",
          ],
        },
        {
          title: "Nanos in dokumentacija",
          items: [
            "Ionic Base KDI se nanaša z vakuumsko-tlačnim postopkom",
            "Expand Base L ali D se nanaša z airless brizganjem oziroma čopičem",
            "uporabiti je treba pripadajoči potrjeni zaključni premaz",
            "temperatura izdelka, podlage in prostora mora biti najmanj 15 °C",
            "končno sestavo določata tehnični list in klasifikacijsko poročilo",
          ],
        },
      ],
      importantNote:
        "Razred B-s1, d0 ni lastnost posameznega premaza brez pogojev. Velja za preizkušeno kombinacijo podlage, količine nanosa, načina obdelave in zaključnega sistema.",
    },
    en: {
      route: "/en/product/adler-pyrolan/",
      eyebrow: "Fire-protection systems for wood",
      title: "ADLER Pyrolan",
      slug: "adler-pyrolan",
      summary:
        "Water-borne fire-protection systems Pyrolan Ionic KDI and Expand",
      description:
        "ADLER Pyrolan combines water-borne systems that improve the reaction to fire of timber and wood-based materials. Pyrolan Ionic penetrates deeply by vacuum-pressure impregnation, while Pyrolan Expand forms a heat-insulating protective layer when exposed to fire.",
      features: [
        { label: "Fire class", value: "up to B-s1, d0 in an approved system" },
        { label: "Systems", value: "Ionic KDI and Expand" },
        { label: "Use", value: "Interior and approved protected surfaces" },
        { label: "Base", value: "Water-borne systems" },
      ],
      uses: [
        "wall and ceiling linings and roof structures",
        "solid timber and wood-based panels in approved build-ups",
        "interior public, commercial and residential buildings",
        "protected exterior surfaces only after technical approval",
      ],
      detailSections: [
        {
          title: "Intended use",
          items: [
            "wall and ceiling linings and roof structures",
            "solid timber and wood-based panels in approved build-ups",
            "interior public, commercial and residential buildings",
            "protected exterior surfaces only after technical approval",
          ],
        },
        {
          title: "Properties",
          items: [
            "Pyrolan Ionic is a boron-free impregnation based on organic phosphorus compounds",
            "Pyrolan Expand forms a heat-insulating foam layer",
            "clear, toned and opaque systems are available",
            "water-borne systems for professional application",
            "clear versions can largely preserve the natural appearance of wood",
          ],
        },
        {
          title: "Application and documentation",
          items: [
            "Ionic Base KDI is applied by vacuum-pressure impregnation",
            "Expand Base L or D is applied by airless spray or brush",
            "the corresponding approved topcoat must be used",
            "product, substrate and room temperature must be at least 15 °C",
            "the final build-up is defined by the data sheet and classification report",
          ],
        },
      ],
      importantNote:
        "Class B-s1, d0 is not an unconditional property of a single coating. It applies to the tested combination of substrate, application rate, treatment method and finishing system.",
    },
  },
];

// Asset registry with SHA-256 deduplication
const copiedAssetsByHash = new Map();
const usedDestPaths = new Set();
const missingAssets = [];

async function copyDeduplicatedAsset(v1WebPath, destSubdir, preferredSlug) {
  if (!v1WebPath || v1WebPath.startsWith("data:")) return null;
  const decoded = decodeURIComponent(v1WebPath.replace(/^\/+/, ""));
  const sourcePath = path.join(v1PublicDir, decoded);
  if (!existsSync(sourcePath)) {
    missingAssets.push(v1WebPath);
    return null;
  }

  const hash = await sha256File(sourcePath);
  if (copiedAssetsByHash.has(hash)) {
    return copiedAssetsByHash.get(hash);
  }

  const ext = path.extname(sourcePath).toLowerCase() || ".bin";
  let fileSlug = normalizeSlug(preferredSlug);
  let candidate = path.posix.join("/", destSubdir, `${fileSlug}${ext}`);
  let suffix = 2;
  while (usedDestPaths.has(candidate)) {
    candidate = path.posix.join("/", destSubdir, `${fileSlug}-${suffix}${ext}`);
    suffix++;
  }
  usedDestPaths.add(candidate);

  const absDest = path.join(v2PublicDir, candidate.replace(/^\/+/, ""));
  await mkdir(path.dirname(absDest), { recursive: true });
  await copyFile(sourcePath, absDest);

  const stats = await stat(absDest);
  const dims = ext === ".pdf" ? null : await readImageDimensions(absDest);

  const info = {
    v2Href: candidate,
    sourceWebPath: v1WebPath,
    bytes: stats.size,
    sha256: hash,
    dims,
  };
  copiedAssetsByHash.set(hash, info);
  return info;
}

// Import V1 HR translations read-only
const { hrTranslations } = await import(
  path.join(v1Root, "src", "lib", "internationalization.mjs")
);

const lookupHr = (text) => {
  if (!text) return null;
  const cleaned = cleanText(text);
  if (hrTranslations.has(cleaned)) return hrTranslations.get(cleaned);
  const paras = text
    .split(/\n+/)
    .map((p) => cleanText(p))
    .filter(Boolean);
  if (paras.length > 0 && paras.every((p) => hrTranslations.has(p))) {
    return paras.map((p) => hrTranslations.get(p)).join("\n\n");
  }
  return null;
};

const routesManifest = JSON.parse(
  await readFile(
    path.join(v2Root, "reports", "v1-inventory", "routes.json"),
    "utf8",
  ),
);
const routeRows = Array.isArray(routesManifest)
  ? routesManifest
  : (routesManifest.routes ?? []);
const byRoute = new Map(routeRows.map((row) => [row.route, row]));

const parseCategoryHtml = (html) => {
  const $ = load(html);
  const archive = $("div[data-elementor-type='product-archive']").first();
  const title = cleanText($("title").first().text()).replace(
    /\s+-\s+DO-RAL d\.o\.o\.$/,
    "",
  );
  const description =
    cleanText(
      archive
        .find(".elementor-widget-text-editor .elementor-text-editor")
        .first()
        .text(),
    ) || null;

  // Subcategory cards on intermediate category pages
  const subcategoryImages = new Map();
  archive.find(".elementor-inner-section .elementor-column").each((_, col) => {
    const $col = $(col);
    const hrefRaw = $col.find("a[href]").first().attr("href");
    const imgSrc = $col.find("img").first().attr("src");
    if (!hrefRaw || !imgSrc) return;
    try {
      const pathname = new URL(hrefRaw, "https://doral.si").pathname;
      subcategoryImages.set(pathname, imgSrc);
    } catch {
      // Ignore invalid links
    }
  });

  // Leaf product links
  const productRoutes = archive
    .find(".e-loop-item h2 a")
    .map((_, el) => {
      try {
        return new URL($(el).attr("href"), "https://doral.si").pathname;
      } catch {
        return null;
      }
    })
    .get()
    .filter(Boolean);

  return { title, description, subcategoryImages, productRoutes };
};

const parseProductHtml = (html) => {
  const $ = load(html);
  const title = cleanText($("h1.product_title").first().text());
  const summary = cleanText(
    $(".woocommerce-product-details__short-description").first().text(),
  );

  const opis = $(".opis .elementor-text-editor").first();
  let description = "";
  let usedSummaryFallback = false;
  const detailSections = [];

  if (opis.length) {
    // Separate bullet lists into detailSections while keeping clean prose in description
    const proseParts = [];
    let pendingHeading = "";
    opis.children().each((_, child) => {
      const tag = child.tagName?.toLowerCase();
      const $child = $(child);
      if (tag === "ul" || tag === "ol") {
        const items = $child
          .find("li")
          .map((__, li) => cleanText($(li).text()))
          .get()
          .filter(Boolean);
        if (items.length) {
          const sectionTitle = (pendingHeading || "Lastnosti").replace(
            /:+$/,
            "",
          );
          detailSections.push({ title: sectionTitle, items });
        }
        pendingHeading = "";
        return;
      }
      if (/^h[1-6]$/.test(tag)) {
        pendingHeading = cleanText($child.text());
        return;
      }
      const text = cleanText($child.text());
      if (!text) return;
      if (
        text.length <= 60 &&
        (text.endsWith(":") ||
          ($child.find("strong").length > 0 &&
            text === cleanText($child.find("strong").text())))
      ) {
        pendingHeading = text;
        return;
      }
      pendingHeading = "";
      proseParts.push(text);
    });
    description = proseParts.length
      ? proseParts.join("\n\n")
      : cleanText(opis.text());
  }
  if (!description) {
    description = $(
      "div[data-elementor-type='product'] .elementor-widget-text-editor .elementor-text-editor",
    )
      .map((_, el) => cleanText($(el).text()))
      .get()
      .filter((t) => t && t !== title)
      .join("\n\n");
  }
  if (!description) {
    description = summary;
    usedSummaryFallback = true;
  }

  const seenFeatures = new Set();
  const features = $(".lastnost-box .elementor-image-box-content")
    .map((_, el) => ({
      label: cleanText($(el).find(".elementor-image-box-title").text()),
      value: cleanText($(el).find(".elementor-image-box-description").text()),
    }))
    .get()
    .filter(({ label, value }) => {
      const k = `${label}|${value}`;
      if (!label || !value || seenFeatures.has(k)) return false;
      seenFeatures.add(k);
      return true;
    });

  const ogImage = $("meta[property='og:image']").attr("content") || null;

  const pdfLinks = [];
  const seenPdfs = new Set();
  $("div[data-elementor-type='product'] a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || !/\.pdf(?:$|[?#])/i.test(href)) return;
    try {
      const pathname = new URL(href, "https://doral.si").pathname;
      if (seenPdfs.has(pathname)) return;
      seenPdfs.add(pathname);
      const label = cleanText($(el).text()) || path.basename(pathname, ".pdf");
      pdfLinks.push({ pathname, label });
    } catch {
      // Ignore invalid URL
    }
  });

  return {
    title,
    summary,
    description,
    usedSummaryFallback,
    features,
    detailSections,
    ogImage,
    pdfLinks,
  };
};

const inferProductCode = (title) => {
  const match = title.match(/\b([A-Z]{2,}[0-9]{2,}[A-Z0-9-]*)\b/);
  return match ? match[1] : undefined;
};

const inferDocKind = (label, filePath) => {
  const text = `${label} ${filePath}`.toLowerCase();
  if (/tds|tehnic|technical|list|sheet/.test(text)) return "datasheet";
  if (/cert|klasif/.test(text)) return "certificate";
  if (/manual|navodil|maintenance/.test(text)) return "manual";
  if (/katalog|catalog|qpl/.test(text)) return "catalogue";
  if (/brosur|brochur|letak|flyer/.test(text)) return "brochure";
  return "other";
};

// Clear old generated JSONs in src/content/categories and src/content/products (preserving .gitkeep)
await mkdir(v2CategoriesDir, { recursive: true });
await mkdir(v2ProductsDir, { recursive: true });

for (const dir of [v2CategoriesDir, v2ProductsDir]) {
  const { readdir } = await import("node:fs/promises");
  for (const name of await readdir(dir)) {
    if (name.endsWith(".json")) {
      await rm(path.join(dir, name));
    }
  }
}

const categoryRecords = [];
const productRecords = [];
const subcategoryImageBySlRoute = new Map();
const subcategoryImageByEnRoute = new Map();

// 1. Parse all 25 mirrored categories first to collect subcategory images + product memberships
const parsedCategories = [];
for (const entry of categoryPairs) {
  const slRow = byRoute.get(entry.sl);
  const enRow = byRoute.get(entry.en);
  if (!slRow || !enRow) {
    throw new Error(
      `Missing category route in inventory: ${entry.sl} / ${entry.en}`,
    );
  }
  const slHtml = await readFile(
    path.join(v1MirrorDir, slRow.mirrorFile),
    "utf8",
  );
  const enHtml = await readFile(
    path.join(v1MirrorDir, enRow.mirrorFile),
    "utf8",
  );
  const slParsed = parseCategoryHtml(slHtml);
  const enParsed = parseCategoryHtml(enHtml);

  for (const [href, src] of slParsed.subcategoryImages) {
    subcategoryImageBySlRoute.set(href, src);
  }
  for (const [href, src] of enParsed.subcategoryImages) {
    subcategoryImageByEnRoute.set(href, src);
  }

  parsedCategories.push({
    entry,
    slRow,
    enRow,
    slParsed,
    enParsed,
  });
}

// 2. Build mirrored category records (SL, EN, HR)
for (const { entry, slRow, enRow, slParsed, enParsed } of parsedCategories) {
  const slSlug = normalizeSlug(entry.sl.split("/").filter(Boolean).at(-1));
  const enSlug = normalizeSlug(entry.en.split("/").filter(Boolean).at(-1));
  const override = categoryTitleOverrides[entry.key];

  const slTitle = override?.sl ?? slParsed.title;
  const enTitle = override?.en ?? enParsed.title;
  const hrTitle =
    override?.hr ?? lookupHr(enTitle) ?? lookupHr(enParsed.title) ?? enTitle;

  const slDesc = slParsed.description;
  const enDesc = enParsed.description;
  const hrDesc = enDesc ? lookupHr(enDesc) : null;

  const imgSrc =
    subcategoryImageBySlRoute.get(entry.sl) ??
    subcategoryImageByEnRoute.get(entry.en) ??
    null;

  // Fallback hero/representative image for top-level categories if not referenced by parent
  const topLevelFallbackImage =
    entry.key === "category:paints-and-coatings-for-wood"
      ? "/wp-content/uploads/2023/03/zunanji-premazi.jpg"
      : entry.key === "category:paints-and-coatings-for-metal"
        ? "/wp-content/uploads/2023/04/konstruckije.jpg"
        : null;

  const resolvedImgSrc = imgSrc ?? topLevelFallbackImage;
  const copiedImg = resolvedImgSrc
    ? await copyDeduplicatedAsset(
        resolvedImgSrc,
        "media/categories",
        entry.key.replace("category:", ""),
      )
    : null;

  const variants = [
    {
      locale: "sl",
      slug: slSlug,
      title: slTitle,
      description: slDesc,
      legacyPath: entry.sl,
      sourcePath: `src/data/mirrored/${slRow.mirrorFile}`,
      sourceUrl: `https://doral.si${entry.sl}`,
      sourceLocale: "sl",
    },
    {
      locale: "en",
      slug: enSlug,
      title: enTitle,
      description: enDesc,
      legacyPath: entry.en,
      sourcePath: `src/data/mirrored/${enRow.mirrorFile}`,
      sourceUrl: `https://doral.si${entry.en}`,
      sourceLocale: "en",
    },
    {
      locale: "hr",
      slug: enSlug,
      title: hrTitle,
      description: hrDesc,
      legacyPath: entry.en.replace(/^\/en\//, "/hr/"),
      sourcePath: "src/lib/internationalization.mjs",
      sourceUrl: `https://doral.si${entry.en.replace(/^\/en\//, "/hr/")}`,
      sourceLocale: "en",
    },
  ];

  for (const v of variants) {
    const record = categorySchema.parse({
      entityId: `${entry.key}:${v.locale}`,
      translationKey: entry.key,
      locale: v.locale,
      status: "review",
      title: v.title,
      slug: v.slug,
      description: v.description,
      parentKey: entry.parentKey,
      order: entry.order,
      ...(copiedImg
        ? {
            image: {
              src: copiedImg.v2Href,
              alt: v.title,
              width: copiedImg.dims.width,
              height: copiedImg.dims.height,
            },
          }
        : {}),
      seo: {
        title: v.title.slice(0, 70),
        ...(v.description ? { description: v.description.slice(0, 180) } : {}),
        noindex: true,
      },
      migration: {
        state: "review",
        note: "Extracted from V1 mirrored category archive; awaiting editorial review.",
      },
      provenance: [
        {
          kind: v.locale === "hr" ? "translation" : "v1",
          fields: ["title", "slug", "parentKey", "order", "legacyRoutes"],
          sourcePath: v.sourcePath,
          sourceUrl: v.sourceUrl,
          sourceLocale: v.sourceLocale,
          observedAt: OBSERVED_AT,
        },
      ],
      legacyRoutes: [{ path: v.legacyPath, disposition: "pending" }],
    });

    const filename = `${entry.key.replace("category:", "")}.${v.locale}.json`;
    categoryRecords.push({
      collection: "categories",
      file: `categories/${filename}`,
      filename,
      data: record,
    });
  }
}

// 3. Add runtime-injected custom categories (Fire protection & Aviation)
for (const custom of customCategories) {
  const copiedImg = custom.imageSource
    ? await copyDeduplicatedAsset(
        custom.imageSource,
        "media/categories",
        custom.key.replace("category:", ""),
      )
    : null;

  for (const locale of ["sl", "en", "hr"]) {
    const v = custom[locale];
    const record = categorySchema.parse({
      entityId: `${custom.key}:${locale}`,
      translationKey: custom.key,
      locale,
      status: "review",
      title: v.title,
      slug: v.slug,
      description: v.description,
      parentKey: custom.parentKey,
      order: custom.order,
      ...(copiedImg
        ? {
            image: {
              src: copiedImg.v2Href,
              alt: v.title,
              width: copiedImg.dims.width,
              height: copiedImg.dims.height,
            },
          }
        : {}),
      seo: {
        title: v.title.slice(0, 70),
        description: v.description.slice(0, 180),
        noindex: true,
      },
      migration: {
        state: "review",
        note: "Extracted from V1 customize-page.mjs runtime category definition.",
      },
      provenance: [
        {
          kind: locale === "hr" ? "translation" : "v1",
          fields: ["title", "slug", "description", "parentKey", "legacyRoutes"],
          sourcePath: "src/lib/customize-page.mjs",
          sourceUrl: `https://doral.si${v.legacyPath}`,
          sourceLocale: locale === "hr" ? "en" : locale,
          observedAt: OBSERVED_AT,
        },
      ],
      legacyRoutes: [{ path: v.legacyPath, disposition: "pending" }],
    });

    const filename = `${custom.key.replace("category:", "")}.${locale}.json`;
    categoryRecords.push({
      collection: "categories",
      file: `categories/${filename}`,
      filename,
      data: record,
    });
  }
}

// 4. Collect all product pairs & multi-category memberships
const productPairs = new Map(); // slRoute -> { enRoute, categoryKeys: Set }
for (const { entry, slParsed, enParsed } of parsedCategories) {
  if (slParsed.productRoutes.length !== enParsed.productRoutes.length) {
    throw new Error(
      `Product count mismatch in ${entry.sl} (${slParsed.productRoutes.length}) vs ${entry.en} (${enParsed.productRoutes.length})`,
    );
  }
  for (let i = 0; i < slParsed.productRoutes.length; i++) {
    const slProdRoute = slParsed.productRoutes[i];
    const enProdRoute = enParsed.productRoutes[i];
    if (slProdRoute.includes("-test") || enProdRoute.includes("-copy")) {
      continue;
    }
    if (!productPairs.has(slProdRoute)) {
      productPairs.set(slProdRoute, {
        enRoute: enProdRoute,
        categoryKeys: new Set(),
      });
    }
    productPairs.get(slProdRoute).categoryKeys.add(entry.key);
  }
}

const usedSlugs = {
  sl: new Set(),
  en: new Set(),
  hr: new Set(),
};
const usedProductKeys = new Set();
const hrTranslationGaps = [];

// 5. Extract all mirrored products (SL, EN, and HR where fully mapped)
for (const [slProdRoute, { enRoute, categoryKeys }] of productPairs) {
  const slRow = byRoute.get(slProdRoute);
  const enRow = byRoute.get(enRoute);
  if (!slRow || !enRow) {
    throw new Error(
      `Missing product route in inventory: ${slProdRoute} / ${enRoute}`,
    );
  }

  const slHtml = await readFile(
    path.join(v1MirrorDir, slRow.mirrorFile),
    "utf8",
  );
  const enHtml = await readFile(
    path.join(v1MirrorDir, enRow.mirrorFile),
    "utf8",
  );
  const slParsed = parseProductHtml(slHtml);
  const enParsed = parseProductHtml(enHtml);

  const rawSlSlug = normalizeSlug(
    slProdRoute.split("/").filter(Boolean).at(-1),
  );
  const rawEnSlug = normalizeSlug(enRoute.split("/").filter(Boolean).at(-1));

  // Normalize typo slugs for clean canonical V2 slugs while preserving legacy redirect
  const canonicalEnSlugMap = {
    "aouawood-fineline": "aquawood-fineline",
    "aqauawood-primo": "aquawood-primo-primer",
  };
  const canonicalSlSlugMap = {
    "aouawood-fineline": "aquawood-fineline",
    "aqauawood-primo": "aquawood-primo-temelj",
  };

  const enSlug = canonicalEnSlugMap[rawEnSlug] ?? rawEnSlug;
  const slSlug = canonicalSlSlugMap[rawSlSlug] ?? rawSlSlug;

  let baseKey = `product:${enSlug}`;
  let suffix = 2;
  while (usedProductKeys.has(baseKey)) {
    baseKey = `product:${enSlug}-${suffix}`;
    suffix++;
  }
  usedProductKeys.add(baseKey);

  // Deduplicate & copy product image
  const imgSource = slParsed.ogImage ?? enParsed.ogImage;
  const copiedImg = imgSource
    ? await copyDeduplicatedAsset(
        imgSource,
        "media/products",
        path.basename(imgSource, path.extname(imgSource)),
      )
    : null;

  // Deduplicate & copy PDFs per locale
  const copyDocs = async (links, locale) => {
    const docs = [];
    const seenIds = new Set();
    for (const link of links) {
      const copied = await copyDeduplicatedAsset(
        link.pathname,
        "documents",
        path.basename(link.pathname, ".pdf"),
      );
      if (!copied) continue;
      let docId = `document:${normalizeSlug(path.basename(copied.v2Href, ".pdf"))}`;
      let n = 2;
      while (seenIds.has(docId)) {
        docId = `document:${normalizeSlug(path.basename(copied.v2Href, ".pdf"))}-${n}`;
        n++;
      }
      seenIds.add(docId);
      docs.push({
        id: docId,
        label: link.label,
        href: copied.v2Href,
        kind: inferDocKind(link.label, copied.v2Href),
        language: locale,
        mimeType: "application/pdf",
        fileSizeBytes: copied.bytes,
      });
    }
    return docs;
  };

  const slDocs = await copyDocs(slParsed.pdfLinks, "sl");
  const enDocs = await copyDocs(enParsed.pdfLinks, "en");

  const code =
    inferProductCode(slParsed.title) ?? inferProductCode(enParsed.title);
  const catList = [...categoryKeys];
  const dupPrefixRoute = slProdRoute.replace(/^\/izdelek\//, "/product/");

  const slLegacy = [
    { path: slProdRoute, disposition: "pending" },
    ...(byRoute.has(dupPrefixRoute)
      ? [
          {
            path: dupPrefixRoute,
            disposition: "redirect",
            redirectTo: `/izdelek/${slSlug}/`,
          },
        ]
      : []),
  ];
  const enLegacy = [{ path: enRoute, disposition: "pending" }];

  const buildProductRecord = (v) => {
    if (usedSlugs[v.locale].has(v.slug)) {
      throw new Error(`Slug collision in ${v.locale}: ${v.slug}`);
    }
    usedSlugs[v.locale].add(v.slug);

    return productSchema.parse({
      entityId: `${baseKey}:${v.locale}`,
      translationKey: baseKey,
      locale: v.locale,
      status: "review",
      title: v.title,
      slug: v.slug,
      description: v.description,
      ...(code ? { code } : {}),
      categoryKeys: catList,
      summary: v.summary,
      features: v.features,
      specifications: [],
      images: copiedImg
        ? [
            {
              src: copiedImg.v2Href,
              alt: v.title,
              width: copiedImg.dims.width,
              height: copiedImg.dims.height,
            },
          ]
        : [],
      documents: v.documents,
      ...(v.uses?.length ? { uses: v.uses } : {}),
      ...(v.detailSections?.length ? { detailSections: v.detailSections } : {}),
      ...(v.importantNote ? { importantNote: v.importantNote } : {}),
      relatedProductKeys: [],
      seo: {
        title: v.title.slice(0, 70),
        description: v.summary.slice(0, 180),
        noindex: true,
      },
      migration: {
        state: "review",
        note: "Bulk migrated from V1 mirrored product catalog; awaiting editorial approval.",
      },
      provenance: v.provenance,
      legacyRoutes: v.legacyRoutes,
    });
  };

  const slRecord = buildProductRecord({
    locale: "sl",
    title: slParsed.title,
    slug: slSlug,
    summary: slParsed.summary,
    description: slParsed.description,
    features: slParsed.features,
    detailSections: slParsed.detailSections,
    documents: slDocs,
    legacyRoutes: slLegacy,
    provenance: [
      {
        kind: "v1",
        fields: [
          "title",
          "slug",
          "summary",
          "description",
          "categoryKeys",
          "features",
          ...(slParsed.detailSections.length ? ["detailSections"] : []),
          "legacyRoutes",
        ],
        sourcePath: `src/data/mirrored/${slRow.mirrorFile}`,
        sourceUrl: `https://doral.si${slProdRoute}`,
        sourceLocale: "sl",
        observedAt: OBSERVED_AT,
        ...(slParsed.usedSummaryFallback
          ? {
              note: "V1 page contained summary only; description mirrored from summary.",
            }
          : {}),
      },
    ],
  });

  const enRecord = buildProductRecord({
    locale: "en",
    title: enParsed.title,
    slug: enSlug,
    summary: enParsed.summary,
    description: enParsed.description,
    features: enParsed.features,
    detailSections: enParsed.detailSections,
    documents: enDocs,
    legacyRoutes: enLegacy,
    provenance: [
      {
        kind: "v1",
        fields: [
          "title",
          "slug",
          "summary",
          "description",
          "categoryKeys",
          "features",
          ...(enParsed.detailSections.length ? ["detailSections"] : []),
          "legacyRoutes",
        ],
        sourcePath: `src/data/mirrored/${enRow.mirrorFile}`,
        sourceUrl: `https://doral.si${enRoute}`,
        sourceLocale: "en",
        observedAt: OBSERVED_AT,
        ...(enParsed.usedSummaryFallback
          ? {
              note: "V1 page contained summary only; description mirrored from summary.",
            }
          : {}),
      },
    ],
  });

  const fileStem = baseKey.replace("product:", "");
  productRecords.push(
    {
      collection: "products",
      file: `products/${fileStem}.sl.json`,
      filename: `${fileStem}.sl.json`,
      data: slRecord,
    },
    {
      collection: "products",
      file: `products/${fileStem}.en.json`,
      filename: `${fileStem}.en.json`,
      data: enRecord,
    },
  );

  // Explicit HR variant only when summary & description are actually translated in V1 mappings
  const hrTitle =
    lookupHr(enParsed.title) ??
    (slParsed.title === enParsed.title ? enParsed.title : null);
  const hrSummary = lookupHr(enParsed.summary);
  const hrDescription = lookupHr(enParsed.description);

  const hrDetailSections = [];
  let hrDetailSectionsComplete = true;
  for (const sec of enParsed.detailSections) {
    const hrSecTitle = lookupHr(sec.title);
    const hrItems = sec.items.map((item) => lookupHr(item));
    if (!hrSecTitle || hrItems.some((item) => !item)) {
      hrDetailSectionsComplete = false;
      break;
    }
    hrDetailSections.push({ title: hrSecTitle, items: hrItems });
  }

  if (hrTitle && hrSummary && hrDescription && hrDetailSectionsComplete) {
    const hrFeatures = [];
    for (const feat of enParsed.features) {
      const hrLabel = lookupHr(feat.label);
      const hrVal =
        lookupHr(feat.value) ??
        (/^[0-9.,;\s%lkgmL/–-]+$/i.test(feat.value) ? feat.value : null);
      if (hrLabel && hrVal) {
        hrFeatures.push({ label: hrLabel, value: hrVal });
      }
    }

    const hrRecord = buildProductRecord({
      locale: "hr",
      title: hrTitle,
      slug: enSlug,
      summary: hrSummary,
      description: hrDescription,
      features: hrFeatures,
      detailSections: hrDetailSections,
      documents: enDocs.map((d) => ({ ...d, language: "en" })),
      legacyRoutes: [
        { path: enRoute.replace(/^\/en\//, "/hr/"), disposition: "pending" },
      ],
      provenance: [
        {
          kind: "translation",
          fields: [
            "title",
            "summary",
            "description",
            "features",
            ...(hrDetailSections.length ? ["detailSections"] : []),
          ],
          sourcePath: "src/lib/hr-generated-translations.mjs",
          sourceLocale: "en",
          observedAt: OBSERVED_AT,
          note: "Extracted from V1 Croatian mappings; requires human review.",
        },
      ],
    });

    productRecords.push({
      collection: "products",
      file: `products/${fileStem}.hr.json`,
      filename: `${fileStem}.hr.json`,
      data: hrRecord,
    });
  } else {
    hrTranslationGaps.push({
      translationKey: baseKey,
      enRoute,
      missingTitle: !hrTitle,
      missingSummary: !hrSummary,
      missingDescription: !hrDescription,
    });
  }
}

// 6. Add runtime-injected Fire Protection custom products
for (const custom of customProducts) {
  const copiedImg = custom.imageSource
    ? await copyDeduplicatedAsset(
        custom.imageSource,
        "media/products",
        path.basename(custom.imageSource, path.extname(custom.imageSource)),
      )
    : null;

  const docsByLocale = { sl: [], en: [] };
  for (const doc of custom.documents) {
    const copiedDoc = await copyDeduplicatedAsset(
      doc.source,
      "documents",
      path.basename(doc.source, ".pdf"),
    );
    if (!copiedDoc) continue;
    for (const locale of ["sl", "en"]) {
      docsByLocale[locale].push({
        id: doc.id,
        label: doc.label[locale],
        href: copiedDoc.v2Href,
        kind: doc.kind,
        language: "en",
        mimeType: "application/pdf",
        fileSizeBytes: copiedDoc.bytes,
      });
    }
  }

  for (const locale of ["sl", "en"]) {
    const v = custom[locale];
    if (usedSlugs[locale].has(v.slug)) continue;
    usedSlugs[locale].add(v.slug);

    const record = productSchema.parse({
      entityId: `${custom.key}:${locale}`,
      translationKey: custom.key,
      locale,
      status: "review",
      title: v.title,
      slug: v.slug,
      description: v.description,
      code: custom.code,
      ...(v.eyebrow ? { eyebrow: v.eyebrow } : {}),
      categoryKeys: custom.categoryKeys,
      summary: v.summary,
      features: v.features,
      specifications: [],
      images: copiedImg
        ? [
            {
              src: copiedImg.v2Href,
              alt: v.title,
              width: copiedImg.dims.width,
              height: copiedImg.dims.height,
            },
          ]
        : [],
      documents: docsByLocale[locale],
      ...(custom.externalLink?.[locale]
        ? { externalLink: custom.externalLink[locale] }
        : {}),
      ...(v.uses?.length ? { uses: v.uses } : {}),
      ...(v.detailSections?.length ? { detailSections: v.detailSections } : {}),
      ...(v.importantNote ? { importantNote: v.importantNote } : {}),
      relatedProductKeys: [],
      seo: {
        title: v.title.slice(0, 70),
        description: v.summary.slice(0, 180),
        noindex: true,
      },
      migration: {
        state: "review",
        note: "Extracted from V1 customize-page.mjs fire-protection product definitions.",
      },
      provenance: [
        {
          kind: "v1",
          fields: [
            "title",
            "slug",
            "summary",
            "description",
            "features",
            ...(v.uses?.length ? ["uses"] : []),
            ...(v.detailSections?.length ? ["detailSections"] : []),
            ...(v.importantNote ? ["importantNote"] : []),
            "legacyRoutes",
          ],
          sourcePath: "src/lib/customize-page.mjs",
          sourceUrl: `https://doral.si${v.route}`,
          sourceLocale: locale,
          observedAt: OBSERVED_AT,
        },
      ],
      legacyRoutes: [{ path: v.route, disposition: "pending" }],
    });

    const filename = `${custom.key.replace("product:", "")}.${locale}.json`;
    productRecords.push({
      collection: "products",
      file: `products/${filename}`,
      filename,
      data: record,
    });
  }
}

// 7. Semantic validation across ALL records before writing
const allRecords = [...categoryRecords, ...productRecords];
const validationIssues = validateContentRecords(allRecords);
const errors = validationIssues.filter((i) => i.severity === "error");
const warnings = validationIssues.filter((i) => i.severity === "warning");

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`ERROR [${err.code}] ${err.file}: ${err.message}`);
  }
  throw new Error(
    `Migration aborted due to ${errors.length} validation error(s).`,
  );
}

// 8. Write all JSON files into src/content/categories/ & src/content/products/
for (const record of categoryRecords) {
  await writeFile(
    path.join(v2CategoriesDir, record.filename),
    JSON.stringify(record.data, null, 2) + "\n",
    "utf8",
  );
}
for (const record of productRecords) {
  await writeFile(
    path.join(v2ProductsDir, record.filename),
    JSON.stringify(record.data, null, 2) + "\n",
    "utf8",
  );
}

const report = {
  generatedAt: new Date().toISOString(),
  categories: {
    totalRecords: categoryRecords.length,
    uniqueKeys: new Set(categoryRecords.map((r) => r.data.translationKey)).size,
  },
  products: {
    totalRecords: productRecords.length,
    uniqueKeys: new Set(productRecords.map((r) => r.data.translationKey)).size,
    byLocale: {
      sl: productRecords.filter((r) => r.data.locale === "sl").length,
      en: productRecords.filter((r) => r.data.locale === "en").length,
      hr: productRecords.filter((r) => r.data.locale === "hr").length,
    },
  },
  assetsCopied: {
    uniqueFiles: copiedAssetsByHash.size,
    missingFromV1Public: [...new Set(missingAssets)],
  },
  hrTranslationGaps,
  validationSummary: {
    errors: errors.length,
    warnings: warnings.length,
  },
};

await mkdir(path.dirname(reportPath), { recursive: true });
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify(report, null, 2));
