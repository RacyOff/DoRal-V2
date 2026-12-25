import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const productsDirectory = path.resolve("src/content/products");

const asset = (src, width, height, alt) => ({ src, width, height, alt });

const shared = {
  lignovitColors: asset(
    "/media/products/gallery/lignovit-colors.png",
    800,
    800,
    {
      sl: "Lignovit – barvna karta",
      en: "Lignovit – colour chart",
      hr: "Lignovit – karta boja",
    },
  ),
  adlerMix: asset("/media/products/gallery/adler-mix.png", 800, 800, {
    sl: "Barvni sistem ADLER Mix",
    en: "ADLER Mix colour system",
    hr: "Sustav boja ADLER Mix",
  }),
};

const galleries = new Map([
  [
    "product:lignovit-color-stq-1",
    [
      asset("/media/products/gallery/lignovit-color-stq-ral.jpg", 800, 800, {
        sl: "Lignovit Color STQ – barvna karta RAL",
        en: "Lignovit Color STQ – RAL colour chart",
        hr: "Lignovit Color STQ – RAL karta boja",
      }),
    ],
  ],
  [
    "product:lignovit-interior-uv-100",
    [
      asset(
        "/media/products/gallery/lignovit-interior-uv100-colors.png",
        800,
        800,
        {
          sl: "Lignovit Interior UV 100 – barvna karta",
          en: "Lignovit Interior UV 100 – colour chart",
          hr: "Lignovit Interior UV 100 – karta boja",
        },
      ),
    ],
  ],
  ["product:lignovit-lasur", [shared.lignovitColors, shared.adlerMix]],
  [
    "product:lignovit-platin",
    [
      asset("/media/products/gallery/lignovit-platin-colors.png", 800, 800, {
        sl: "Lignovit Platin – barvna karta",
        en: "Lignovit Platin – colour chart",
        hr: "Lignovit Platin – karta boja",
      }),
    ],
  ],
  ["product:lignovit-plus", [shared.lignovitColors, shared.adlerMix]],
  [
    "product:lignovit-spritzfertig-ng",
    [shared.lignovitColors, shared.adlerMix],
  ],
  ["product:lignovit-terra", [shared.lignovitColors, shared.adlerMix]],
  [
    "product:pullex-3-in-1",
    [
      asset("/media/products/gallery/pullex-lasur-colors.png", 1024, 1024, {
        sl: "Pullex lazure – barvna karta",
        en: "Pullex wood stains – colour chart",
        hr: "Pullex lazure – karta boja",
      }),
    ],
  ],
  [
    "product:pullex-bodenol",
    [
      asset("/media/products/gallery/pullex-bodenol-colors.png", 1024, 1024, {
        sl: "Pullex Bodenöl – barvna karta",
        en: "Pullex Bodenöl – colour chart",
        hr: "Pullex Bodenöl – karta boja",
      }),
    ],
  ],
  [
    "product:pullex-holzol",
    [
      asset("/media/products/gallery/pullex-holzol-colors.png", 1024, 1024, {
        sl: "Pullex Holzöl – barvna karta",
        en: "Pullex Holzöl – colour chart",
        hr: "Pullex Holzöl – karta boja",
      }),
    ],
  ],
  [
    "product:pullex-plus-lasur",
    [
      asset("/media/products/gallery/pullex-lasur-colors.png", 1024, 1024, {
        sl: "Pullex lazure – barvna karta",
        en: "Pullex wood stains – colour chart",
        hr: "Pullex lazure – karta boja",
      }),
    ],
  ],
  [
    "product:pullex-silverwood",
    [
      asset(
        "/media/products/gallery/pullex-silverwood-colors.png",
        1024,
        1024,
        {
          sl: "Pullex Silverwood – barvna karta",
          en: "Pullex Silverwood – colour chart",
          hr: "Pullex Silverwood – karta boja",
        },
      ),
    ],
  ],
  [
    "product:pullex-teakol",
    [
      asset("/media/products/gallery/pullex-teakol-colors.png", 1024, 1024, {
        sl: "Pullex Teaköl – barvna karta",
        en: "Pullex Teaköl – colour chart",
        hr: "Pullex Teaköl – karta boja",
      }),
    ],
  ],
  [
    "product:lignovit-protect-system",
    [
      asset("/media/products/gallery/lignovit-protect-colors.jpg", 254, 197, {
        sl: "Sistem Lignovit Protect – barvna karta",
        en: "Lignovit Protect system – colour chart",
        hr: "Sustav Lignovit Protect – karta boja",
      }),
    ],
  ],
]);

let updatedFiles = 0;
const files = (await readdir(productsDirectory)).filter((file) =>
  file.endsWith(".json"),
);

for (const file of files) {
  const filePath = path.join(productsDirectory, file);
  const product = JSON.parse(await readFile(filePath, "utf8"));
  const secondaryImages = galleries.get(product.translationKey);
  if (!secondaryImages) continue;

  const localizedImages = secondaryImages.map(({ alt, ...image }) => ({
    ...image,
    alt: alt[product.locale],
  }));
  const secondarySources = new Set(localizedImages.map((image) => image.src));
  product.images = [
    ...product.images.filter((image) => !secondarySources.has(image.src)),
    ...localizedImages,
  ];

  const v1Provenance = product.provenance?.find((entry) => entry.kind === "v1");
  if (v1Provenance && !v1Provenance.fields.includes("images")) {
    v1Provenance.fields.push("images");
  }

  await writeFile(filePath, `${JSON.stringify(product, null, 2)}\n`, "utf8");
  updatedFiles += 1;
}

if (updatedFiles !== galleries.size * 3) {
  throw new Error(
    `Expected ${galleries.size * 3} localized products, updated ${updatedFiles}.`,
  );
}

console.log(
  `Restored product galleries for ${galleries.size} products in ${updatedFiles} localized records.`,
);
