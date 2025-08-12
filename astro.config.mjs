import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwind from "@astrojs/tailwind";

export default defineConfig({
  integrations: [preact(), tailwind()],
  output: "static",
  adapter: undefined,
  server: {
    port: 3000,
  },
  vite: {
    define: {
      global: "globalThis",
    },
  },
});
