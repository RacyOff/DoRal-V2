import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import type { z } from "astro/zod";

import {
  categorySchema,
  pageSchema,
  productSchema,
  publicationSchema,
  referenceSchema,
  teamMemberSchema,
} from "./content-model/schemas";

const localizedCollection = <T extends z.ZodType>(base: string, schema: T) =>
  defineCollection({
    loader: glob({
      pattern: "**/*.json",
      base,
      generateId: ({ entry, data }) =>
        typeof data.entityId === "string"
          ? data.entityId
          : entry.replace(/\.json$/i, ""),
    }),
    schema,
  });

export const collections = {
  products: localizedCollection("./src/content/products", productSchema),
  categories: localizedCollection("./src/content/categories", categorySchema),
  references: localizedCollection("./src/content/references", referenceSchema),
  publications: localizedCollection(
    "./src/content/publications",
    publicationSchema,
  ),
  team: localizedCollection("./src/content/team", teamMemberSchema),
  pages: localizedCollection("./src/content/pages", pageSchema),
};
