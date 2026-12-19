export interface CategoryHeroPresentation {
  image: string;
  position?: string;
  variant: "sector";
}

/**
 * Visual treatment for category landing pages that need an editorial hero.
 * The stable translation key keeps the same presentation across locales.
 */
export const categoryHeroPresentations: Record<
  string,
  CategoryHeroPresentation
> = {
  "category:transport-mechanical-engineering-mining": {
    image: "/media/categories/hero-metal-transport.jpg",
    position: "center",
    variant: "sector",
  },
  "category:passive-fire-protection": {
    image: "/media/categories/hero-metal-fire-protection.jpg",
    position: "center",
    variant: "sector",
  },
  "category:oil-industry": {
    image: "/media/categories/hero-metal-oil-industry.jpg",
    position: "center",
    variant: "sector",
  },
  "category:ship-program": {
    image: "/media/categories/hero-metal-marine.jpg",
    position: "center",
    variant: "sector",
  },
  "category:constructions": {
    image: "/media/categories/hero-metal-constructions.jpg",
    position: "center",
    variant: "sector",
  },
  "category:energetics": {
    image: "/media/categories/hero-metal-energetics.jpg",
    position: "center",
    variant: "sector",
  },
  "category:aviation-programs": {
    image: "/media/categories/aviation-programs.jpg",
    position: "center 46%",
    variant: "sector",
  },
};
