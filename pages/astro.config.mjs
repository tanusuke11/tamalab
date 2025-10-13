import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwind from "@astrojs/tailwind";
import partytown from "@astrojs/partytown";

export default defineConfig({
  site: "https://tamalab.pages.dev",
  integrations: [
    preact(),
    tailwind(),
    partytown({
      config: {
        forward: ["dataLayer.push"],
      },
    }),
  ],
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
