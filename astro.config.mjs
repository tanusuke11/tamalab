import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwind from "@astrojs/tailwind";

export default defineConfig({
  site: "https://tamalab.pages.dev",
  integrations: [preact(), tailwind()],
  output: "static",
  adapter: undefined,
  server: {
    port: 3000,
    host: true,
  },
  vite: {
    define: {
      global: "globalThis",
    },
  },
});
