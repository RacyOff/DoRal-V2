import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  collectContentRecords,
  validateContentRecords,
} from "./lib/content-model-validation.mjs";
import {
  categorySchema,
  pageSchema,
  productSchema,
  publicationSchema,
  referenceSchema,
  teamMemberSchema,
} from "../src/content-model/schemas.ts";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const rootArgumentIndex = process.argv.indexOf("--content-root");
const requestedRoot =
  rootArgumentIndex >= 0 ? process.argv[rootArgumentIndex + 1] : undefined;

if (rootArgumentIndex >= 0 && !requestedRoot) {
  throw new Error("--content-root requires a path.");
}

const contentRoot = requestedRoot
  ? path.resolve(projectRoot, requestedRoot)
  : path.join(projectRoot, "src", "content");
const { records, parseIssues } = await collectContentRecords(contentRoot);
const schemas = {
  categories: categorySchema,
  pages: pageSchema,
  products: productSchema,
  publications: publicationSchema,
  references: referenceSchema,
  team: teamMemberSchema,
};
const schemaIssues = [];

for (const record of records) {
  const result = schemas[record.collection]?.safeParse(record.data);
  if (!result?.success) {
    for (const validationIssue of result?.error?.issues ?? []) {
      schemaIssues.push({
        severity: "error",
        code: "schema-validation",
        collection: record.collection,
        file: record.file,
        message: `${validationIssue.path.join(".") || "record"}: ${validationIssue.message}`,
      });
    }
  }
}

const issues = validateContentRecords(records, [
  ...parseIssues,
  ...schemaIssues,
]);
const errors = issues.filter((item) => item.severity === "error");
const warnings = issues.filter((item) => item.severity === "warning");

for (const item of issues) {
  const location = item.file ? ` ${item.file}` : "";
  console.log(
    `${item.severity.toUpperCase()} [${item.code}]${location}: ${item.message}`,
  );
}

console.log(
  JSON.stringify(
    {
      contentRoot,
      records: records.length,
      errors: errors.length,
      warnings: warnings.length,
    },
    null,
    2,
  ),
);

if (errors.length) process.exitCode = 1;
