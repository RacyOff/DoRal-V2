import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";

import {
  categorySchema,
  pageSchema,
  productSchema,
  publicationSchema,
  referenceSchema,
  teamMemberSchema,
} from "./content-model/schemas";

export const collections = {
  products: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/products" }),
    schema: productSchema,
  }),
  categories: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/categories" }),
    schema: categorySchema,
  }),
  references: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/references" }),
    schema: referenceSchema,
  }),
  publications: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/publications" }),
    schema: publicationSchema,
  }),
  team: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/team" }),
    schema: teamMemberSchema,
  }),
  pages: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/pages" }),
    schema: pageSchema,
  }),
};
