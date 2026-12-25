import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const expectedSecondaryCounts = new Map([
  ["product:lignovit-color-stq-1", 1],
  ["product:lignovit-interior-uv-100", 1],
  ["product:lignovit-lasur", 2],
  ["product:lignovit-platin", 1],
  ["product:lignovit-plus", 2],
  ["product:lignovit-spritzfertig-ng", 2],
  ["product:lignovit-terra", 2],
  ["product:pullex-3-in-1", 1],
  ["product:pullex-bodenol", 1],
  ["product:pullex-holzol", 1],
  ["product:pullex-plus-lasur", 1],
  ["product:pullex-silverwood", 1],
  ["product:pullex-teakol", 1],
  ["product:lignovit-protect-system", 1],
]);

const products = readdirSync("src/content/products")
  .filter((file) => file.endsWith(".json"))
  .map((file) =>
    JSON.parse(readFileSync(`src/content/products/${file}`, "utf8")),
  );

const slSecondarySources = [];
for (const [translationKey, expectedCount] of expectedSecondaryCounts) {
  for (const locale of ["sl", "en", "hr"]) {
    const product = products.find(
      (item) =>
        item.translationKey === translationKey && item.locale === locale,
    );
    assert.ok(product, `${translationKey}:${locale} exists`);

    const secondary = product.images.filter((image) =>
      image.src.startsWith("/media/products/gallery/"),
    );
    assert.equal(
      secondary.length,
      expectedCount,
      `${translationKey}:${locale} has its complete secondary gallery`,
    );
    for (const image of secondary) {
      assert.ok(
        image.alt,
        `${translationKey}:${locale} has localized alt text`,
      );
      assert.ok(
        existsSync(`public${image.src}`),
        `${image.src} exists in public media`,
      );
    }
    if (locale === "sl") {
      slSecondarySources.push(...secondary.map((image) => image.src));
    }
  }
}

assert.equal(slSecondarySources.length, 18);
assert.equal(new Set(slSecondarySources).size, 11);

const productPage = readFileSync(
  "src/components/pages/ProductPage.astro",
  "utf8",
);
assert.ok(productPage.includes("data-product-gallery-main"));
assert.ok(productPage.includes("data-product-gallery-thumbnail"));
assert.ok(
  productPage.includes('aria-pressed={index === 0 ? "true" : "false"}'),
);

console.log(
  "Validated 18 secondary gallery placements across 14 products and 3 locales.",
);
