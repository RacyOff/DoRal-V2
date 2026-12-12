import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("staging", "vertical-slice-01");
const readJson = async (file) =>
  JSON.parse(await readFile(path.join(root, file), "utf8"));

const collectJson = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const file = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectJson(file);
      return entry.isFile() && entry.name.endsWith(".json")
        ? [{ file, data: JSON.parse(await readFile(file, "utf8")) }]
        : [];
    }),
  );
  return nested.flat();
};

const report = await readJson("EXTRACTION_REPORT.json");
const proof = await readJson("READ_ONLY_VERIFICATION.json");
const assetManifest = await readJson("asset-candidates.json");
const records = await collectJson(path.join(root, "content"));

assert.equal(report.records.total, 18);
assert.deepEqual(report.records.locales, { sl: 6, en: 6, hr: 6 });
assert.equal(records.length, 18);
assert.equal(proof.unchanged, true);
assert.equal(proof.before.head, proof.after.head);
assert.equal(proof.before.status, "");
assert.equal(proof.after.status, "");
assert.equal(proof.before.trackedFiles, proof.after.trackedFiles);

for (const { file, data } of records) {
  assert.equal(data.status, "review", `${file} must remain in review`);
  assert.equal(data.migration.state, "review", `${file} must not be approved`);
  assert.equal(data.seo.noindex, true, `${file} must remain noindex`);
  assert(data.provenance.length > 0, `${file} must retain provenance`);
  assert(
    data.legacyRoutes.every((route) => route.disposition === "pending"),
    `${file} must not make an unreviewed route decision`,
  );
  const serialized = JSON.stringify(data).toLowerCase();
  for (const forbidden of [
    "elementor",
    "jquery",
    "wp-admin",
    "<html",
    "<div",
  ]) {
    assert(
      !serialized.includes(forbidden),
      `${file} contains legacy runtime content: ${forbidden}`,
    );
  }
}

const categories = records.filter(({ file }) =>
  file.includes(`${path.sep}categories${path.sep}`),
);
const products = records.filter(({ file }) =>
  file.includes(`${path.sep}products${path.sep}`),
);
assert.equal(categories.length, 12);
assert.equal(products.length, 6);
assert.equal(
  categories.filter(({ data }) => data.description === null).length,
  9,
);
assert.equal(
  categories
    .filter(({ data }) => data.translationKey === "category:acrylic-coatings")
    .every(({ data }) => Boolean(data.description)),
  true,
);

assert.equal(report.translationGaps.length, 4);
assert.deepEqual(report.languageNeutralValues, ["5 l; 25 l"]);
assert.equal(assetManifest.copied, false);
assert.equal(assetManifest.assets.length, 1);
assert.equal(assetManifest.assets[0].exists, true);
assert.equal(assetManifest.assets[0].referencedBy.length, 4);

console.log("Vertical-slice extraction tests passed.");
