import { defineConfig } from "astro/config";

import {
  legacyRedirectArtifacts,
  loadLegacyRedirects,
  toAstroRedirects,
} from "./scripts/lib/legacy-redirects.mjs";

const legacyRedirects = loadLegacyRedirects();

export default defineConfig({
  site: "https://doral.si",
  output: "static",
  trailingSlash: "always",
  redirects: toAstroRedirects(legacyRedirects),
  integrations: [legacyRedirectArtifacts(legacyRedirects)],
});
