import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const locale = z.enum(["sl", "en", "hr"]);
const localizedEntry = {
  translationKey: z.string().min(1),
  locale,
  title: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().min(1),
  draft: z.boolean().default(false),
  legacyUrls: z.array(z.string()).default([]),
};

const products = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/products" }),
  schema: z.object({
    ...localizedEntry,
    code: z.string().optional(),
    categoryIds: z.array(z.string()).min(1),
    summary: z.string().min(1),
    features: z.array(z.string()).default([]),
    documents: z
      .array(
        z.object({
          label: z.string(),
          href: z.string(),
          kind: z.enum(["datasheet", "certificate", "brochure", "other"]),
        }),
      )
      .default([]),
    relatedProductIds: z.array(z.string()).default([]),
  }),
});

const categories = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/categories" }),
  schema: z.object({
    ...localizedEntry,
    parentId: z.string().nullable().default(null),
    order: z.number().int().default(0),
  }),
});

const references = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/references" }),
  schema: z.object({
    ...localizedEntry,
    location: z.string().optional(),
    categoryIds: z.array(z.string()).default([]),
    images: z
      .array(
        z.object({
          src: z.string(),
          alt: z.string(),
          width: z.number(),
          height: z.number(),
        }),
      )
      .default([]),
  }),
});

const publications = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/publications" }),
  schema: z.object({
    ...localizedEntry,
    file: z.string(),
    categoryIds: z.array(z.string()).default([]),
    publishedAt: z.coerce.date().optional(),
  }),
});

const team = defineCollection({
  loader: glob({ pattern: "**/*.json", base: "./src/content/team" }),
  schema: z.object({
    ...localizedEntry,
    role: z.string(),
    email: z.email().optional(),
    phone: z.string().optional(),
    order: z.number().int().default(0),
  }),
});

export const collections = {
  products,
  categories,
  references,
  publications,
  team,
};
