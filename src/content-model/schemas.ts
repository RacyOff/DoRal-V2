import { z } from "astro/zod";

export const supportedLocales = ["sl", "en", "hr"] as const;
export const localeSchema = z.enum(supportedLocales);

const keyPart = "[a-z0-9]+(?:-[a-z0-9]+)*";
const routePathSchema = z
  .string()
  .startsWith("/")
  .refine((value) => !value.includes("?") && !value.includes("#"), {
    message: "Route paths must not contain a query string or fragment.",
  });

const provenanceSchema = z
  .object({
    kind: z.enum(["v1", "editorial", "translation"]),
    fields: z.array(z.string().min(1)).min(1),
    sourcePath: z.string().min(1).optional(),
    sourceUrl: z.url().optional(),
    sourceLocale: localeSchema.optional(),
    observedAt: z.iso.datetime(),
    note: z.string().min(1).optional(),
  })
  .superRefine((source, context) => {
    if (source.kind === "v1" && !source.sourcePath) {
      context.addIssue({
        code: "custom",
        path: ["sourcePath"],
        message: "V1 provenance requires a sourcePath.",
      });
    }
  });

const legacyRouteSchema = z
  .object({
    path: routePathSchema,
    disposition: z
      .enum(["pending", "canonical", "redirect", "retired", "excluded"])
      .default("pending"),
    redirectTo: routePathSchema.optional(),
    reason: z.string().min(1).optional(),
  })
  .superRefine((route, context) => {
    if (route.disposition === "redirect" && !route.redirectTo) {
      context.addIssue({
        code: "custom",
        path: ["redirectTo"],
        message: "A redirect disposition requires redirectTo.",
      });
    }

    if (route.disposition !== "redirect" && route.redirectTo) {
      context.addIssue({
        code: "custom",
        path: ["redirectTo"],
        message: "redirectTo is only valid for a redirect disposition.",
      });
    }
  });

const migrationSchema = z.object({
  state: z
    .enum(["inventory", "extracted", "review", "approved"])
    .default("inventory"),
  reviewedBy: z.string().min(1).optional(),
  reviewedAt: z.iso.datetime().optional(),
  note: z.string().min(1).optional(),
});

const seoSchema = z.object({
  title: z.string().min(1).max(70).optional(),
  description: z.string().min(1).max(180).optional(),
  noindex: z.boolean().default(false),
  socialImage: z.string().startsWith("/").optional(),
});

const imageSchema = z.object({
  src: z.string().startsWith("/"),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  credit: z.string().min(1).optional(),
});

const documentSchema = z.object({
  id: z.string().regex(new RegExp(`^document:${keyPart}$`)),
  label: z.string().min(1),
  href: z.string().startsWith("/"),
  kind: z.enum([
    "datasheet",
    "certificate",
    "brochure",
    "catalogue",
    "manual",
    "other",
  ]),
  language: localeSchema.optional(),
  mimeType: z.string().min(1).default("application/pdf"),
  fileSizeBytes: z.number().int().positive().optional(),
});

const resourceLinkSchema = z.object({
  label: z.string().min(1),
  href: z.union([z.string().startsWith("/"), z.url()]),
  kind: z.enum(["video", "colorChart", "website"]).default("website"),
});

const localizedShape = (kind: string) => ({
  entityId: z.string().regex(new RegExp(`^${kind}:${keyPart}:(?:sl|en|hr)$`)),
  translationKey: z.string().regex(new RegExp(`^${kind}:${keyPart}$`)),
  locale: localeSchema,
  status: z.enum(["draft", "review", "published", "retired"]).default("draft"),
  title: z.string().min(1),
  slug: z.string().regex(new RegExp(`^${keyPart}$`)),
  description: z.string().min(1),
  seo: seoSchema.default({ noindex: false }),
  migration: migrationSchema.default({ state: "inventory" }),
  provenance: z.array(provenanceSchema).default([]),
  legacyRoutes: z.array(legacyRouteSchema).default([]),
});

const addIdentityCheck = <T extends z.ZodRawShape>(kind: string, shape: T) =>
  z.object(shape).superRefine((entry, context) => {
    const localizedEntry = entry as {
      entityId: string;
      translationKey: string;
      locale: (typeof supportedLocales)[number];
      status: "draft" | "review" | "published" | "retired";
      migration: { state: "inventory" | "extracted" | "review" | "approved" };
    };
    const expectedId = `${localizedEntry.translationKey}:${localizedEntry.locale}`;

    if (localizedEntry.entityId !== expectedId) {
      context.addIssue({
        code: "custom",
        path: ["entityId"],
        message: `entityId must equal translationKey + locale (${expectedId}).`,
      });
    }

    if (!localizedEntry.translationKey.startsWith(`${kind}:`)) {
      context.addIssue({
        code: "custom",
        path: ["translationKey"],
        message: `translationKey must use the ${kind}: prefix.`,
      });
    }

    if (
      localizedEntry.status === "published" &&
      localizedEntry.migration.state !== "approved"
    ) {
      context.addIssue({
        code: "custom",
        path: ["migration", "state"],
        message: "Published content must have an approved migration state.",
      });
    }
  });

export const productSchema = addIdentityCheck("product", {
  ...localizedShape("product"),
  code: z.string().min(1).optional(),
  eyebrow: z.string().min(1).optional(),
  categoryKeys: z
    .array(z.string().regex(new RegExp(`^category:${keyPart}$`)))
    .min(1),
  summary: z.string().min(1),
  features: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1).optional(),
      }),
    )
    .default([]),
  specifications: z
    .array(
      z.object({
        group: z.string().min(1).optional(),
        label: z.string().min(1),
        value: z.string().min(1),
        unit: z.string().min(1).optional(),
      }),
    )
    .default([]),
  images: z.array(imageSchema).default([]),
  documents: z.array(documentSchema).default([]),
  resources: z.array(resourceLinkSchema).default([]),
  externalLink: z
    .object({
      label: z.string().min(1),
      href: z.url(),
    })
    .optional(),
  uses: z.array(z.string().min(1)).default([]),
  detailSections: z
    .array(
      z.object({
        title: z.string().min(1),
        items: z.array(z.string().min(1)).min(1),
      }),
    )
    .default([]),
  importantNote: z.string().min(1).optional(),
  relatedProductKeys: z
    .array(z.string().regex(new RegExp(`^product:${keyPart}$`)))
    .default([]),
});

export const categorySchema = addIdentityCheck("category", {
  ...localizedShape("category"),
  description: z.string().min(1).nullable(),
  parentKey: z
    .string()
    .regex(new RegExp(`^category:${keyPart}$`))
    .nullable()
    .default(null),
  order: z.number().int().default(0),
  image: imageSchema.optional(),
  landingContent: z
    .object({
      eyebrow: z.string().min(1),
      intro: z.object({
        title: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
      }),
      feature: z.object({
        title: z.string().min(1),
        paragraphs: z.array(z.string().min(1)).min(1),
        image: imageSchema,
        cta: z.object({
          label: z.string().min(1),
          href: z.string().startsWith("/"),
        }),
      }),
      document: z.object({
        title: z.string().min(1),
        description: z.string().min(1),
        src: z.string().startsWith("/"),
        openLabel: z.string().min(1),
        embedTitle: z.string().min(1),
      }),
    })
    .optional(),
}).superRefine((entry, context) => {
  if (entry.status === "published" && !entry.description) {
    context.addIssue({
      code: "custom",
      path: ["description"],
      message: "A published category requires a reviewed description.",
    });
  }
});

export const referenceSchema = addIdentityCheck("reference", {
  ...localizedShape("reference"),
  sector: z.enum(["wood", "metal"]),
  order: z.number().int().default(0),
  categoryKeys: z
    .array(z.string().regex(new RegExp(`^category:${keyPart}$`)))
    .default([]),
  productKeys: z
    .array(z.string().regex(new RegExp(`^product:${keyPart}$`)))
    .default([]),
  location: z
    .object({
      city: z.string().min(1).optional(),
      country: z.string().min(2),
    })
    .optional(),
  completedYear: z.number().int().min(1900).max(2100).optional(),
  lead: z.string().min(1).optional(),
  photoCredit: z.string().min(1).optional(),
  facts: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
        href: z.string().min(1).optional(),
      }),
    )
    .default([]),
  links: z
    .array(
      z.object({
        label: z.string().min(1),
        href: z.string().min(1),
      }),
    )
    .default([]),
  images: z.array(imageSchema).default([]),
});

export const publicationSchema = addIdentityCheck("publication", {
  ...localizedShape("publication"),
  document: documentSchema,
  categoryKeys: z
    .array(z.string().regex(new RegExp(`^category:${keyPart}$`)))
    .default([]),
  productKeys: z
    .array(z.string().regex(new RegExp(`^product:${keyPart}$`)))
    .default([]),
  publishedAt: z.coerce.date().optional(),
  cover: imageSchema.optional(),
});

export const teamMemberSchema = addIdentityCheck("team", {
  ...localizedShape("team"),
  role: z.string().min(1),
  email: z.email().optional(),
  phone: z.string().min(1).optional(),
  order: z.number().int().default(0),
  image: imageSchema.optional(),
});

const pageSectionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("richText"),
    id: z.string().regex(new RegExp(`^${keyPart}$`)),
    heading: z.string().min(1).optional(),
    body: z.string().min(1),
  }),
  z.object({
    type: z.literal("media"),
    id: z.string().regex(new RegExp(`^${keyPart}$`)),
    heading: z.string().min(1).optional(),
    body: z.string().min(1).optional(),
    image: imageSchema,
  }),
  z.object({
    type: z.literal("callout"),
    id: z.string().regex(new RegExp(`^${keyPart}$`)),
    heading: z.string().min(1),
    body: z.string().min(1),
    link: z
      .object({
        label: z.string().min(1),
        href: routePathSchema,
      })
      .optional(),
  }),
]);

export const pageSchema = addIdentityCheck("page", {
  ...localizedShape("page"),
  pageType: z.enum(["home", "contact", "legal", "general"]),
  sections: z.array(pageSectionSchema).default([]),
  navigationTitle: z.string().min(1).optional(),
  eyebrow: z.string().min(1).optional(),
  contentHeading: z.string().min(1).optional(),
  documentFilter: z
    .object({
      sector: z.enum(["wood", "metal"]),
      type: z.enum(["brochure", "flyer", "colour-chart"]),
      additionalTypes: z
        .array(z.enum(["brochure", "flyer", "colour-chart"]))
        .default([]),
    })
    .optional(),
  navigationHidden: z.boolean().default(false),
  parentKey: z
    .string()
    .regex(new RegExp(`^page:${keyPart}$`))
    .nullable()
    .default(null),
  order: z.number().int().default(0),
  image: imageSchema.optional(),
});

export type Locale = (typeof supportedLocales)[number];
export type Product = z.infer<typeof productSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Reference = z.infer<typeof referenceSchema>;
export type Publication = z.infer<typeof publicationSchema>;
export type TeamMember = z.infer<typeof teamMemberSchema>;
export type Page = z.infer<typeof pageSchema>;
