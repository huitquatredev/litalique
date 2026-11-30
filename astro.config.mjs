// @ts-check
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { loadEnv } from "vite";

const env = loadEnv("", process.cwd(), "");

/**
 * IS_PREVIEW is the switch between the static production site and the
 * server-rendered Storyblok preview:
 *   FALSE -> SSG (static output, rendered once at build time)
 *   TRUE  -> SSR (server output, draft Storyblok content + visual editor bridge)
 */
const isPreview = env.IS_PREVIEW === "TRUE";
const site = env.SITE_URL || "https://www.litalique-studio-graphique.fr";

export default defineConfig({
  site,
  output: isPreview ? "server" : "static",
  adapter: vercel(
    isPreview
      ? {
          imageService: true,
          imagesConfig: {
            sizes: [320, 640, 960, 1280, 1600],
            minimumCacheTTL: 86400,
            remotePatterns: [
              {
                protocol: "https",
                hostname: "a.storyblok.com",
              },
            ],
          },
        }
      : {},
  ),
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "a.storyblok.com",
      },
    ],
  },
  // /home is the Storyblok visual-editor URL, not a second public page.
  integrations: [sitemap({ filter: (page) => !/\/home\/?$/.test(page) })],
  vite: {
    plugins: [tailwindcss()],
  },
  build: {
    inlineStylesheets: "auto",
  },
});
