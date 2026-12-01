#!/usr/bin/env node
/**
 * Push the versioned homepage content to Storyblok.
 *
 *   STORYBLOK_MANAGEMENT_TOKEN=... STORYBLOK_SPACE_ID=... npm run storyblok:seed
 *
 * Add `--dry-run` to inspect the payload without calling the API.
 * Images in src/data/home.json are local filenames. Replace them with
 * Storyblok asset URLs once the assets are uploaded in the space.
 */
import { readFile } from "node:fs/promises";
import { components, toStoryContent } from "../storyblok/schema.mjs";

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file, use the shell environment.
}

const dryRun = process.argv.includes("--dry-run");
const token = process.env.STORYBLOK_MANAGEMENT_TOKEN;
const spaceId = process.env.STORYBLOK_SPACE_ID;
const api = "https://mapi.storyblok.com/v1";

if (!dryRun && (!token || !spaceId)) {
  console.error(
    "Missing STORYBLOK_MANAGEMENT_TOKEN or STORYBLOK_SPACE_ID. Add them to .env or the shell.",
  );
  process.exit(1);
}

const home = JSON.parse(await readFile(new URL("../src/data/home.json", import.meta.url), "utf8"));

let assetObjects = {};
let assetUrls = {};
try {
  assetObjects = JSON.parse(
    await readFile(new URL("../src/data/storyblok-asset-objects.json", import.meta.url), "utf8"),
  );
  assetUrls = JSON.parse(
    await readFile(new URL("../src/data/storyblok-assets.json", import.meta.url), "utf8"),
  );
} catch {
  // No uploaded assets yet: keep the local filenames.
}

function withAssets(value) {
  if (typeof value === "string") return assetObjects[value] ?? assetUrls[value] ?? value;
  if (Array.isArray(value)) return value.map(withAssets);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, withAssets(entry)]));
  }
  return value;
}

const content = toStoryContent(withAssets(home));

if (dryRun) {
  console.log(JSON.stringify({ components, story: { name: "Accueil", slug: "home", content } }, null, 2));
  process.exit(0);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path, options = {}, attempt = 1) {
  const response = await fetch(`${api}/spaces/${spaceId}${path}`, {
    ...options,
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (response.status === 429 && attempt <= 5) {
    const retryAfter = Number(response.headers.get("retry-after")) || attempt;
    await sleep(retryAfter * 1000);
    return request(path, options, attempt + 1);
  }

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`${options.method ?? "GET"} ${path} failed (${response.status}): ${detail}`);
  }

  return response.status === 204 ? null : response.json();
}

function withPositions(schema) {
  return Object.fromEntries(
    Object.entries(schema).map(([key, field], index) => [key, { ...field, pos: index }]),
  );
}

console.log(`→ Storyblok space ${spaceId}`);

const existingComponents = await request("/components?per_page=100");
const byName = new Map(existingComponents.components.map((component) => [component.name, component]));

for (const component of components) {
  const payload = { component: { ...component, schema: withPositions(component.schema) } };
  const existing = byName.get(component.name);

  if (existing) {
    await request(`/components/${existing.id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    console.log(`  updated component ${component.name}`);
  } else {
    await request("/components", { method: "POST", body: JSON.stringify(payload) });
    console.log(`  created component ${component.name}`);
  }

  // The Management API allows 6 requests per second.
  await sleep(250);
}

const stories = await request("/stories?per_page=100");
const existingStory =
  stories.stories?.find((entry) => entry.full_slug === "home") ??
  stories.stories?.find((entry) => entry.slug === "home");
const story = {
  name: "Accueil",
  slug: "home",
  content,
};

const saved = existingStory
  ? await request(`/stories/${existingStory.id}`, {
      method: "PUT",
      body: JSON.stringify({ story }),
    })
  : await request("/stories", { method: "POST", body: JSON.stringify({ story }) });

await request(`/stories/${saved.story.id}/publish`, { method: "GET" });
console.log(`✓ Published /home (${saved.story.id})`);
