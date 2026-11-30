import type { APIContext } from "astro";
import { getPayload } from "@storyblok/astro";
import StoryblokClient from "storyblok-js-client";
import fallback from "@/data/home.json";
import storyblokAssets from "@/data/storyblok-assets.json";
import type { HomeContent } from "@/lib/types";

const runtimeEnv = typeof process !== "undefined" ? process.env : {};

export const isPreview =
  runtimeEnv.IS_PREVIEW === "TRUE" || import.meta.env.IS_PREVIEW === "TRUE";

const token = runtimeEnv.STORYBLOK_TOKEN || import.meta.env.STORYBLOK_TOKEN;
const region = (runtimeEnv.STORYBLOK_REGION ||
  import.meta.env.STORYBLOK_REGION ||
  "eu") as "eu" | "us" | "ap" | "ca" | "cn";
const slug = runtimeEnv.STORYBLOK_HOME_SLUG || import.meta.env.STORYBLOK_HOME_SLUG || "home";

const client = token
  ? new StoryblokClient({
      accessToken: token,
      region,
      timeout: 5000,
      cache: { type: "memory", clear: "auto" },
    })
  : null;

let cached: { content: HomeContent; at: number } | null = null;
const TTL = 60_000;

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/**
 * Storyblok asset fields are objects; the page only needs their URL. Flatten
 * them so the same content shape works for local files and the CMS.
 */
function flattenAssets(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(flattenAssets);
  if (!isObject(value)) return value;
  if (typeof value.filename === "string") return value.filename;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, flattenAssets(entry)]));
}

const singleBlockKeys = new Set([
  "seo",
  "nav",
  "hero",
  "services",
  "approach",
  "work",
  "testimonials",
  "about",
  "articles",
  "faq",
  "cta",
  "footer",
  "primary_cta",
  "secondary_cta",
  "button",
  "credit",
]);

/**
 * Storyblok represents a single nested block as a one-item array and stores
 * line-based lists in textareas. Normalise both back to the content shape used
 * by the page components.
 */
function normalizeBlock(value: unknown, key = ""): unknown {
  if (singleBlockKeys.has(key) && Array.isArray(value)) return normalizeBlock(value[0] ?? {});

  if (Array.isArray(value)) return value.map((entry) => normalizeBlock(entry));

  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([entryKey, entry]) => [entryKey, normalizeBlock(entry, entryKey)]),
    );
  }

  if (typeof value === "string") {
    if (key === "tags" || key === "list") {
      return value
        .split(/\r?\n/)
        .map((entry) => entry.trim())
        .filter(Boolean);
    }
    if (key === "paragraphs") {
      return value
        .split(/\r?\n+/)
        .map((entry) => entry.trim())
        .filter(Boolean);
    }
  }

  return value;
}

function flattenStory(storyContent: Record<string, unknown>): Record<string, unknown> {
  const flat = { ...storyContent };

  // Sections live in a `body` blocks array in Storyblok.
  if (Array.isArray(flat.body)) {
    for (const block of flat.body) {
      if (isObject(block) && typeof block.component === "string") {
        flat[block.component] = block;
      }
    }
    delete flat.body;
  }

  return normalizeBlock(flat) as Record<string, unknown>;
}

/**
 * Fill anything the CMS does not define yet with the versioned local content.
 * Arrays from Storyblok win when they are not empty, so an editor can add or
 * reorder items without losing the fallback for untouched sections.
 */
function merge(base: unknown, override: unknown): unknown {
  if (Array.isArray(base)) {
    return Array.isArray(override) && override.length > 0 ? override : base;
  }
  if (isObject(base) && isObject(override)) {
    const result: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      if (value === null || value === undefined || value === "") continue;
      result[key] = key in base ? merge(base[key], value) : value;
    }
    return result;
  }
  return override ?? base;
}

export async function getHomeContent(locals?: APIContext["locals"]): Promise<HomeContent> {
  // When the Visual Editor sends an unsaved story, render that payload first.
  if (isPreview && locals) {
    try {
      const payload = await getPayload({ locals });
      if (payload.story?.content) {
        const storyContent = flattenStory(
          flattenAssets(payload.story.content) as Record<string, unknown>,
        );
        return merge(structuredClone(fallback), storyContent) as HomeContent;
      }
    } catch {
      // No live-preview payload: use the draft story from the API below.
    }
  }

  if (!client) return fallback as HomeContent;

  if (!isPreview && cached && Date.now() - cached.at < TTL) return cached.content;

  try {
    const { data } = await client.get(`cdn/stories/${slug}`, {
      version: isPreview ? "draft" : "published",
      cv: isPreview ? Date.now() : undefined,
    });

    const storyContent = flattenStory(
      flattenAssets(data.story?.content ?? {}) as Record<string, unknown>,
    );
    const content = merge(structuredClone(fallback), storyContent) as HomeContent;

    if (!isPreview) cached = { content, at: Date.now() };
    return content;
  } catch (error) {
    console.warn(
      `[storyblok] Could not load "${slug}", using the bundled content instead.`,
      error instanceof Error ? error.message : error,
    );
    return fallback as HomeContent;
  }
}

const localImages = import.meta.glob<{ default: ImageMetadata }>(
  "/src/images/**/*.{webp,png,jpg,jpeg,svg,avif}",
  { eager: true },
);

const remoteToLocal = new Map(
  Object.entries(storyblokAssets).map(([local, remote]) => [remote, local]),
);

/**
 * The Storyblok CDN URL of a local asset can still use the local dimensions,
 * which keeps the intrinsic ratio (and therefore CLS) correct.
 */
export function imageDimensions(path: string): { width: number; height: number } | null {
  const local = /^https?:\/\//.test(path) ? remoteToLocal.get(path) : path;
  if (!local || local.startsWith("/")) return null;
  const metadata = localImages[`/src/images/${local}`]?.default;
  return metadata ? { width: metadata.width, height: metadata.height } : null;
}

/**
 * Resolves a filename from src/images, a Storyblok CDN URL or a public path to
 * something <Image> can render.
 */
export function imageSource(path: string): ImageMetadata | string {
  if (/^(https?:)?\/\//.test(path) || path.startsWith("/")) return path;
  return localImages[`/src/images/${path}`]?.default ?? path;
}

export function isExternal(href: string): boolean {
  return /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}
