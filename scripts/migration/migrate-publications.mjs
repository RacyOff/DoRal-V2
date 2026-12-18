import { createHash } from "node:crypto";
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

import { load } from "cheerio";

const projectRoot = process.cwd();
const sourceRoot = path.resolve(projectRoot, "../DoRal");
const sourcePublic = path.join(sourceRoot, "public");
const sourcePage = path.join(
  sourceRoot,
  "src/data/mirrored/brosure-in-letaki.html",
);
const documentDirectory = path.join(projectRoot, "public/documents");
const coverDirectory = path.join(projectRoot, "public/media/publications");
const contentDirectory = path.join(projectRoot, "src/content/publications");

const sourceUrl = "https://doral.si/brosure-in-letaki/";
const observedAt = "2026-12-18T12:00:00.000Z";

const expectedSections = [
  { sector: "metal", type: "brochure", count: 13 },
  { sector: "metal", type: "flyer", count: 10 },
  { sector: "wood", type: "brochure", count: 11 },
  { sector: "wood", type: "flyer", count: 23 },
];

const expectedBoundaries = new Map([
  [0, "Brošura Bridge Track Record"],
  [12, "Brošura International"],
  [13, "Interchar 404"],
  [22, "Intershield 300"],
  [23, "Brošura Lignovit"],
  [33, "Brošura Hydro poreDesign"],
  [34, "Lignovit color"],
  [56, "Puridur Holzefekt Matlack"],
]);

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function assetPath(urlPath) {
  const decodedPath = decodeURIComponent(urlPath).replace(/^\/+/, "");
  const resolvedPath = path.resolve(sourcePublic, decodedPath);
  const relativePath = path.relative(sourcePublic, resolvedPath);

  if (relativePath.startsWith("..") || path.isAbsolute(relativePath)) {
    throw new Error(`Source asset escapes the read-only public directory: ${urlPath}`);
  }

  return resolvedPath;
}

async function sha256(filePath) {
  const contents = await readFile(filePath);
  return createHash("sha256").update(contents).digest("hex");
}

async function existingDocumentsByHash() {
  const files = (await readdir(documentDirectory))
    .filter((name) => name.toLowerCase().endsWith(".pdf"))
    .sort((left, right) => left.localeCompare(right));
  const byHash = new Map();

  for (const filename of files) {
    const filePath = path.join(documentDirectory, filename);
    const hash = await sha256(filePath);
    if (!byHash.has(hash)) byHash.set(hash, filename);
  }

  return byHash;
}

function extractPublications(html) {
  const $ = load(html);
  const seenDocuments = new Set();
  const entries = [];

  for (const anchor of $("a")) {
    const element = $(anchor);
    const documentUrl = element.attr("href");

    if (
      !documentUrl ||
      !documentUrl.toLowerCase().endsWith(".pdf") ||
      seenDocuments.has(documentUrl)
    ) {
      continue;
    }

    seenDocuments.add(documentUrl);
    const column = element.closest(".elementor-column");
    const image = column.find("img").first();
    const title = column.find("h2").last().text().replace(/\s+/g, " ").trim();
    const coverUrl = image.attr("src");

    if (!title || !coverUrl) {
      throw new Error(`Publication is missing a title or cover: ${documentUrl}`);
    }

    entries.push({
      title,
      documentUrl,
      coverUrl,
      width: Number(image.attr("width")) || 450,
      height: Number(image.attr("height")) || 515,
    });
  }

  const expectedCount = expectedSections.reduce(
    (total, section) => total + section.count,
    0,
  );
  if (entries.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} publications in V1, found ${entries.length}.`,
    );
  }

  for (const [index, title] of expectedBoundaries) {
    if (entries[index]?.title !== title) {
      throw new Error(
        `Unexpected publication at index ${index}: ${entries[index]?.title ?? "missing"}`,
      );
    }
  }

  let offset = 0;
  for (const section of expectedSections) {
    for (const entry of entries.slice(offset, offset + section.count)) {
      entry.sector = section.sector;
      entry.type = section.type;
    }
    offset += section.count;
  }

  return entries;
}

async function ensureAsset(filePath, label) {
  const file = await stat(filePath).catch(() => null);
  if (!file?.isFile()) throw new Error(`Missing ${label}: ${filePath}`);
  return file;
}

await Promise.all([
  mkdir(documentDirectory, { recursive: true }),
  mkdir(coverDirectory, { recursive: true }),
  mkdir(contentDirectory, { recursive: true }),
]);

const [html, documentHashes] = await Promise.all([
  readFile(sourcePage, "utf8"),
  existingDocumentsByHash(),
]);
const publications = extractPublications(html);
const report = {
  source: sourcePage,
  imported: 0,
  reusedDocuments: 0,
  copiedDocuments: 0,
  reusedCovers: 0,
  copiedCovers: 0,
  sections: Object.fromEntries(
    expectedSections.map((section) => [
      `${section.sector}-${section.type}`,
      section.count,
    ]),
  ),
};

for (const publication of publications) {
  const sourceDocument = assetPath(publication.documentUrl);
  const sourceCover = assetPath(publication.coverUrl);
  const [documentStats] = await Promise.all([
    ensureAsset(sourceDocument, "PDF"),
    ensureAsset(sourceCover, "cover"),
  ]);
  const sourceFilename = path.basename(sourceDocument, path.extname(sourceDocument));
  const key = slugify(sourceFilename);
  const contentKey = `v1-${key}`;
  const sourceHash = await sha256(sourceDocument);
  const reusedFilename = documentHashes.get(sourceHash);
  let documentFilename;

  if (reusedFilename) {
    documentFilename = reusedFilename;
    report.reusedDocuments += 1;
  } else {
    documentFilename = `${contentKey}.pdf`;
    const destinationDocument = path.join(documentDirectory, documentFilename);
    await copyFile(sourceDocument, destinationDocument);
    documentHashes.set(sourceHash, documentFilename);
    report.copiedDocuments += 1;
  }

  const documentStem = path.basename(documentFilename, ".pdf");
  const reusableCover = path.join(coverDirectory, `${documentStem}.webp`);
  const reusableCoverStats = await stat(reusableCover).catch(() => null);
  let coverFilename;

  if (reusableCoverStats?.isFile()) {
    coverFilename = `${documentStem}.webp`;
    report.reusedCovers += 1;
  } else {
    const sourceCoverExtension = path.extname(sourceCover).toLowerCase() || ".jpg";
    coverFilename = `${contentKey}${sourceCoverExtension}`;
    await copyFile(sourceCover, path.join(coverDirectory, coverFilename));
    report.copiedCovers += 1;
  }

  const typeLabel = publication.type === "brochure" ? "Brošura" : "Letak";
  const documentLabel = publication.title.startsWith(typeLabel)
    ? publication.title
    : `${typeLabel} ${publication.title}`;
  const categoryKey =
    publication.sector === "metal"
      ? "category:paints-and-coatings-for-metal"
      : "category:paints-and-coatings-for-wood";
  const description = `Prenos gradiva: ${publication.title}.`;
  const record = {
    entityId: `publication:${contentKey}:sl`,
    translationKey: `publication:${contentKey}`,
    locale: "sl",
    status: "review",
    title: publication.title,
    slug: contentKey,
    description,
    seo: {
      title: publication.title.slice(0, 70),
      description,
      noindex: true,
    },
    migration: {
      state: "review",
      note: "Gradivo je uvoženo iz V1 strani Brošure in letaki.",
    },
    provenance: [
      {
        kind: "v1",
        fields: [
          "title",
          "slug",
          "description",
          "document",
          "categoryKeys",
          "cover",
        ],
        sourcePath: "src/data/mirrored/brosure-in-letaki.html",
        sourceUrl,
        sourceLocale: "sl",
        observedAt,
      },
    ],
    legacyRoutes: [],
    document: {
      id: `document:${contentKey}`,
      label: documentLabel,
      href: `/documents/${documentFilename}`,
      kind: "brochure",
      mimeType: "application/pdf",
      fileSizeBytes: documentStats.size,
    },
    categoryKeys: [categoryKey],
    productKeys: [],
    cover: {
      src: `/media/publications/${coverFilename}`,
      alt: `Naslovnica gradiva ${publication.title}`,
      width: publication.width,
      height: publication.height,
    },
  };

  await writeFile(
    path.join(contentDirectory, `${contentKey}.sl.json`),
    `${JSON.stringify(record, null, 2)}\n`,
    "utf8",
  );
  report.imported += 1;
}

console.log(JSON.stringify(report, null, 2));
