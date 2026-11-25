// @ts-check
import { defineConfig, envField } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://www.whatsongero.com",
  trailingSlash: "always",

  integrations: [
    sitemap({
      // Search results and the form confirmation are noindex, so keep them out of the sitemap.
      filter: (page) => !page.endsWith("/search/") && !page.endsWith("/submit-business/thanks/"),
    }),
  ],

  env: {
    schema: {
      // Keep false on staging/previews. Set SITE_INDEXABLE=true only for the production build.
      SITE_INDEXABLE: envField.boolean({
        context: "server",
        access: "public",
        default: false,
      }),
      // Optional. With a key, profile maps use Google's official Maps Embed API; without one,
      // they use Google's keyless embed. The key ends up in the page, so restrict it to this domain.
      GOOGLE_MAPS_EMBED_KEY: envField.string({
        context: "server",
        access: "public",
        optional: true,
      }),
    },
  },

  markdown: {
    // Listings have no code blocks; Shiki's inline styles would also conflict with the CSP.
    syntaxHighlight: false,
  },

  security: {
    // Emits a per-page CSP <meta> with hashes for every script/style Astro outputs.
    csp: true,
  },
});
