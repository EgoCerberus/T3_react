import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  // En Vercel el sitio vive en la raíz del dominio, por eso la base es "/".
  base: "/",
  build: { sourcemap: true },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        navigateFallbackDenylist: [/^\/api/],
      },
      includeAssets: ["favicon.svg", "robots.txt", "apple-touch-icon.png"],
      manifest: {
        name: "DevVault — Biblioteca para devs",
        short_name: "DevVault",
        description: "Prompts, links y herramientas para desarrolladores, en una sola biblioteca.",
        lang: "es",
        scope: "/",
        start_url: "/",
        display: "standalone",
        theme_color: "#06080D",
        background_color: "#06080D",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
