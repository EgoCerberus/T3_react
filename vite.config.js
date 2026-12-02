import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  base: "/t3_react/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,jsx,css,html,ico,png,svg}"],
      },

      includeAssets: ["t3_react/favicon.ico", "t3_react/icons.png"],
      manifest: {
        name: "SystemCore - SENA",
        short_name: "SystemCore",
        description: "Aplicación web de tecnología y computación",
        scope: "/t3_react/",
        start_url: "/t3_react/",
        display: "standalone",
        theme_color: "#000000",
        background_color: "#ffffff", 

        screenshots: [
          {
            src: "/t3_react/logogit_1200x581.png",
            sizes: "1200x581",
            type: "image/png",
            form_factor: "wide",
            label: "Vista de Escritorio",
          },
          {
            src: "/t3_react/logogit_600x800.png",
            sizes: "600x800",
            type: "image/png",
            label: "Vista de movil",
          },
        ],

        icons: [
          {
            src: "/t3_react/logosena_192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable", 
          },
          {
            src: "/t3_react/logosena_512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
