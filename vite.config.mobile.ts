// Build used only for the Android/iOS apps (Capacitor). The website keeps using vite.config.ts.
// SPA mode with no server: every page is bundled into the app so it works offline.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  nitro: false,
  tanstackStart: {
    server: { entry: "server" },
    spa: {
      enabled: true,
      prerender: { outputPath: "/index", crawlLinks: false },
    },
  },
});
