import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

export const collectionKinds = {
  categories: "category",
  pages: "page",
  products: "product",
  publications: "publication",
  references: "reference",
  team: "team",
};

const supportedLocales = ["sl", "en", "hr"];

const issue = (severity, code, record, message) => ({
  severity,
  code,
  collection: record?.collection,
  file: record?.file,
  message,
});

const uniqueValues = (value) => [...new Set(Array.isArray(value) ? value : [])];

const hasFieldPath = (record, fieldPath) => {
  if (typeof fieldPath !== "string" || !fieldPath) return false;
  let value = record;
  for (const segment of fieldPath.split(".")) {
    if (!value || typeof value !== "object" || !(segment in value))
      return false;
    value = value[segment];
  }
  return true;
};

async function findJsonFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return findJsonFiles(fullPath);
      return entry.isFile() && entry.name.endsWith(".json") ? [fullPath] : [];
    }),
  );

  return nested.flat();
}

export async function collectContentRecords(contentRoot) {
  const records = [];
  const parseIssues = [];

  for (const collection of Object.keys(collectionKinds)) {
    const collectionRoot = path.join(contentRoot, collection);
    let files = [];

    try {
      files = await findJsonFiles(collectionRoot);
    } catch (error) {
      if (error?.code === "ENOENT") continue;
      throw error;
    }

    for (const file of files.sort()) {
      const relativeFile = path
        .relative(contentRoot, file)
        .replaceAll("\\", "/");
      try {
        records.push({
          collection,
          file: relativeFile,
          data: JSON.parse(await readFile(file, "utf8")),
        });
      } catch (error) {
        parseIssues.push(
          issue(
            "error",
            "invalid-json",
            { collection, file: relativeFile },
            error.message,
          ),
        );
      }
    }
  }

  return { records, parseIssues };
}

export function validateContentRecords(records, initialIssues = []) {
  const issues = [...initialIssues];
  const entityIds = new Map();
  const variants = new Map();
  const slugs = new Map();
  const legacyPaths = new Map();
  const keysByCollection = new Map();

  for (const collection of Object.keys(collectionKinds)) {
    keysByCollection.set(collection, new Set());
  }

  for (const record of records) {
    const { collection, data } = record;
    const kind = collectionKinds[collection];
    if (!kind || !data || typeof data !== "object" || Array.isArray(data)) {
      issues.push(
        issue(
          "error",
          "invalid-record",
          record,
          "Record must be a JSON object.",
        ),
      );
      continue;
    }

    if (!supportedLocales.includes(data.locale)) {
      issues.push(
        issue(
          "error",
          "invalid-locale",
          record,
          `Unsupported locale: ${data.locale}`,
        ),
      );
    }

    const expectedPrefix = `${kind}:`;
    if (
      typeof data.translationKey !== "string" ||
      !data.translationKey.startsWith(expectedPrefix)
    ) {
      issues.push(
        issue(
          "error",
          "invalid-translation-key",
          record,
          `translationKey must start with ${expectedPrefix}`,
        ),
      );
    } else {
      keysByCollection.get(collection).add(data.translationKey);
    }

    const expectedEntityId = `${data.translationKey}:${data.locale}`;
    if (data.entityId !== expectedEntityId) {
      issues.push(
        issue(
          "error",
          "invalid-entity-id",
          record,
          `entityId must be ${expectedEntityId}`,
        ),
      );
    }

    if (entityIds.has(data.entityId)) {
      issues.push(
        issue(
          "error",
          "duplicate-entity-id",
          record,
          `${data.entityId} is already used by ${entityIds.get(data.entityId).file}`,
        ),
      );
    } else if (typeof data.entityId === "string") {
      entityIds.set(data.entityId, record);
    }

    const variantKey = `${collection}|${data.translationKey}|${data.locale}`;
    if (variants.has(variantKey)) {
      issues.push(
        issue(
          "error",
          "duplicate-locale-variant",
          record,
          `A ${data.locale} variant already exists at ${variants.get(variantKey).file}`,
        ),
      );
    } else {
      variants.set(variantKey, record);
    }

    const slugScope =
      collection === "categories" || collection === "pages"
        ? (data.parentKey ?? "root")
        : "global";
    const slugKey = `${collection}|${data.locale}|${slugScope}|${data.slug}`;
    if (slugs.has(slugKey)) {
      issues.push(
        issue(
          "error",
          "duplicate-locale-slug",
          record,
          `Slug ${data.slug} is already used by ${slugs.get(slugKey).file}`,
        ),
      );
    } else if (typeof data.slug === "string") {
      slugs.set(slugKey, record);
    }

    for (const legacyRoute of Array.isArray(data.legacyRoutes)
      ? data.legacyRoutes
      : []) {
      if (typeof legacyRoute?.path !== "string") continue;
      if (legacyPaths.has(legacyRoute.path)) {
        issues.push(
          issue(
            "error",
            "duplicate-legacy-route",
            record,
            `${legacyRoute.path} is already owned by ${legacyPaths.get(legacyRoute.path).file}`,
          ),
        );
      } else {
        legacyPaths.set(legacyRoute.path, record);
      }
    }

    if (data.migration?.state === "approved" && !data.provenance?.length) {
      issues.push(
        issue(
          "error",
          "approved-without-provenance",
          record,
          "Approved migration content must retain at least one provenance record.",
        ),
      );
    }

    if (collection === "categories" && !data.description) {
      issues.push(
        issue(
          "warning",
          "missing-category-description",
          record,
          "V1 contains no category description; editorial copy is required before publication.",
        ),
      );
    }

    for (const source of Array.isArray(data.provenance)
      ? data.provenance
      : []) {
      for (const fieldPath of uniqueValues(source?.fields)) {
        if (!hasFieldPath(data, fieldPath)) {
          issues.push(
            issue(
              "error",
              "unknown-provenance-field",
              record,
              `Provenance references a field that does not exist: ${fieldPath}`,
            ),
          );
        }
      }
    }
  }

  const relationRules = [
    ["products", "categoryKeys", "categories"],
    ["products", "relatedProductKeys", "products"],
    ["references", "categoryKeys", "categories"],
    ["references", "productKeys", "products"],
    ["publications", "categoryKeys", "categories"],
    ["publications", "productKeys", "products"],
  ];

  for (const [sourceCollection, field, targetCollection] of relationRules) {
    const knownTargets = keysByCollection.get(targetCollection);
    for (const record of records.filter(
      (candidate) => candidate.collection === sourceCollection,
    )) {
      for (const target of uniqueValues(record.data[field])) {
        if (!knownTargets.has(target)) {
          issues.push(
            issue(
              "error",
              "missing-relation-target",
              record,
              `${field} references missing ${targetCollection} key ${target}`,
            ),
          );
        }

        if (target === record.data.translationKey) {
          issues.push(
            issue(
              "error",
              "self-relation",
              record,
              `${field} must not reference the record itself.`,
            ),
          );
        }
      }
    }
  }

  const validateHierarchy = ({ collection, label, parentPrefix }) => {
    const parents = new Map();
    const knownKeys = keysByCollection.get(collection);

    for (const record of records.filter(
      (candidate) => candidate.collection === collection,
    )) {
      const key = record.data.translationKey;
      const parentKey = record.data.parentKey;
      if (!parentKey) continue;

      if (!knownKeys.has(parentKey)) {
        issues.push(
          issue(
            "error",
            `missing-${parentPrefix}-parent`,
            record,
            `parentKey references missing ${label} ${parentKey}`,
          ),
        );
      }

      if (key === parentKey) {
        issues.push(
          issue(
            "error",
            `${parentPrefix}-cycle`,
            record,
            `A ${label} cannot be its own parent.`,
          ),
        );
      }

      if (parents.has(key) && parents.get(key) !== parentKey) {
        issues.push(
          issue(
            "error",
            `inconsistent-${parentPrefix}-parent`,
            record,
            `Localized variants disagree on the parent of ${key}.`,
          ),
        );
      } else {
        parents.set(key, parentKey);
      }
    }

    for (const [start] of parents) {
      const seen = new Set();
      let current = start;
      while (parents.has(current)) {
        if (seen.has(current)) {
          const record = records.find(
            (candidate) =>
              candidate.collection === collection &&
              candidate.data.translationKey === start,
          );
          issues.push(
            issue(
              "error",
              `${parentPrefix}-cycle`,
              record,
              `${label[0].toUpperCase()}${label.slice(1)} hierarchy contains a cycle at ${current}.`,
            ),
          );
          break;
        }
        seen.add(current);
        current = parents.get(current);
      }
    }
  };

  validateHierarchy({
    collection: "categories",
    label: "category",
    parentPrefix: "category",
  });
  validateHierarchy({
    collection: "pages",
    label: "page",
    parentPrefix: "page",
  });

  const translationGroups = new Map();
  for (const record of records) {
    const key = `${record.collection}|${record.data.translationKey}`;
    if (!translationGroups.has(key))
      translationGroups.set(key, { record, locales: new Set() });
    translationGroups.get(key).locales.add(record.data.locale);
  }

  for (const { record, locales } of translationGroups.values()) {
    const missing = supportedLocales.filter((locale) => !locales.has(locale));
    if (missing.length) {
      issues.push(
        issue(
          "warning",
          "missing-translation",
          record,
          `Missing explicit locale variants: ${missing.join(", ")}`,
        ),
      );
    }
  }

  return issues;
}
