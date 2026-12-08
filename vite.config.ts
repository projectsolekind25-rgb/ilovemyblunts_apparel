
// @lovable.dev/vite-tanstack-config already includes:
// TanStack Start, React, Tailwind, Nitro, aliases and other plugins.
// Do not add these plugins manually.

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Preserve the existing server entry.
    server: {
      entry: "server",
    },

    // Enable static prerendering for GitHub Pages.
    prerender: {
      enabled: true,
      crawlLinks: true,
    },
  },
});
