import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import { sentrySvelteKit } from "@sentry/sveltekit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { withPwa } from "@vite-pwa/sveltekit";

export default defineConfig({
  plugins: [
    sentrySvelteKit({
      autoUploadSourceMaps: Boolean(process.env.SENTRY_AUTH_TOKEN),
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
    tailwindcss(),
    withPwa(
      {
        preprocess: vitePreprocess(),
        adapter: adapter() /* Ya no usa adapter-auto */,
        prerender: {
          handleHttpError: ({ path, referrer, message }) => {
            console.warn(`${message} - ${path} (${referrer})`);
          },
        },
      },
      {
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.svg",
        "apple-touch-icon.png",
        "icon-192.png",
        "icon-512.png",
        "maskable-512.png",
      ],
      manifest: {
        name: "Strtchy",
        short_name: "Strtchy",
        description: "Your personal recovery and stretching companion",
        theme_color: "#151515",
        background_color: "#151515",
        display: "standalone",
        orientation: "portrait",
        icons: [
          { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      generateSW: {
        globStrict: false,
        globPatterns: ["client/**/*.{js,css,html,ico,png,svg,woff,woff2}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*/,
            handler: "NetworkFirst",
            options: {
              cacheName: "offline-cache",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 24 * 60 * 60,
              },
            },
          },
        ],
      },
    },
    ),
  ],
  ssr: {
    noExternal: ["phosphor-svelte"],
  },
  preview: {
    allowedHosts: [
      "localhost",
      "floresta.local",
      "floresta",
      "strtchy.zamoradelatorre.com",
      "*.zamoradelatorre.com",
    ],
  },
});
