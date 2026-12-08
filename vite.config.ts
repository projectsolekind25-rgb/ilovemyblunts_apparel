
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  // Make assets load from the GitHub Pages project folder.
  vite: {
    base: "/ilovemyblunts_apparel/",
  },

  tanstackStart: {
    server: {
      entry: "server",
    },

    prerender: {
      enabled: true,
      crawlLinks: true,
    },
  },
});

