#!/usr/bin/env node
/**
 * Upload every image referenced by src/data/home.json to the Storyblok space
 * and write the local-path -> CDN-URL mapping to src/data/storyblok-assets.json.
 *
 *   STORYBLOK_MANAGEMENT_TOKEN=... STORYBLOK_SPACE_ID=... npm run storyblok:assets
 *
 * `npm run storyblok:seed` then uses that mapping, so the story stores
 * Storyblok asset URLs while the offline fallback keeps local files.
 */
import { readFile, writeFile } from "node:fs/promises";
import { basename, extname } from "node:path";

try {
  process.loadEnvFile(".env");
} catch {
  // No .env file, use the shell environment.
}

const token = process.env.STORYBLOK_MANAGEMENT_TOKEN;
const spaceId = process.env.STORYBLOK_SPACE_ID;

if (!token || !spaceId) {
  console.error("Missing STORYBLOK_MANAGEMENT_TOKEN or STORYBLOK_SPACE_ID.");
  process.exit(1);
}

const api = `https://mapi.storyblok.com/v1/spaces/${spaceId}`;
const home = JSON.parse(await readFile(new URL("../src/data/home.json", import.meta.url), "utf8"));

const imageExtensions = new Set([".webp", ".png", ".jpg", ".jpeg", ".svg", ".avif"]);
const paths = new Set();

function collect(value) {
  if (typeof value === "string") {
    const ext = extname(value).toLowerCase();
    if (imageExtensions.has(ext) && !/^https?:\/\//.test(value)) paths.add(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach(collect);
    return;
  }
  if (value && typeof value === "object") Object.values(value).forEach(collect);
}

collect(home);

function fileFor(path) {
  return path.startsWith("/")
    ? new URL(`../public/${path.slice(1)}`, import.meta.url)
    : new URL(`../src/images/${path}`, import.meta.url);
}

async function request(path, options = {}) {
  const response = await fetch(`${api}${path}`, {
    ...options,
    headers: {
      Authorization: token,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`${options.method ?? "GET"} ${path} failed (${response.status}): ${await response.text()}`);
  }
  return response.status === 204 ? null : response.json();
}

const existing = await request("/assets?per_page=100");
const byName = new Map(
  (existing.assets ?? [])
    .filter((asset) => asset.filename && !asset.deleted_at)
    .map((asset) => [asset.short_filename || basename(asset.filename), asset]),
);

let mapping = {};
try {
  mapping = JSON.parse(
    await readFile(new URL("../src/data/storyblok-assets.json", import.meta.url), "utf8"),
  );
} catch {
  // First run.
}

let uploaded = 0;

for (const path of [...paths].sort()) {
  const previous = mapping[path];
  if (previous) {
    const check = await fetch(previous, { method: "HEAD" });
    if (check.ok) {
      console.log(`  reuse ${path} -> ${previous}`);
      continue;
    }
  }

  const file = fileFor(path);
  // Keep uploaded names unique: services/identite.webp and work/identite.webp
  // must not collapse onto the same asset.
  const name = path.startsWith("/") ? basename(path) : path.replaceAll("/", "-");
  const body = await readFile(file);
  const already = byName.get(name);

  if (already) {
    mapping[path] = already.filename;
    console.log(`  reuse ${path} -> ${already.filename}`);
    continue;
  }

  const signed = await request("/assets/", {
    method: "POST",
    body: JSON.stringify({
      filename: name,
      size: body.byteLength,
      validate_upload: 1,
    }),
  });

  const form = new FormData();
  for (const [key, value] of Object.entries(signed.fields ?? {})) {
    form.append(key, String(value));
  }
  const mime = name.endsWith(".svg")
    ? "image/svg+xml"
    : name.endsWith(".png")
      ? "image/png"
      : name.endsWith(".jpg") || name.endsWith(".jpeg")
        ? "image/jpeg"
        : "image/webp";
  form.append("file", new Blob([body], { type: mime }), name);

  const upload = await fetch(signed.post_url, { method: "POST", body: form });
  if (!upload.ok) {
    throw new Error(`Upload ${path} failed (${upload.status}): ${await upload.text()}`);
  }

  await request(`/assets/${signed.id}/finish_upload`);

  const url = signed.pretty_url?.startsWith("//")
    ? `https:${signed.pretty_url}`
    : signed.pretty_url;
  mapping[path] = url;
  console.log(`  uploaded ${path} -> ${url}`);
  uploaded += 1;
}

// Keep the mapping usable by the image component and by a human reading the repo.
await writeFile(
  new URL("../src/data/storyblok-assets.json", import.meta.url),
  `${JSON.stringify(mapping, null, 2)}\n`,
);

// The seed stores complete Asset field objects in Storyblok, not plain URLs.
const finalAssets = await request("/assets?per_page=100");
const byUrl = new Map(
  (finalAssets.assets ?? [])
    .filter((asset) => asset.filename && !asset.deleted_at)
    .map((asset) => [asset.filename, asset]),
);

const objects = {};
for (const [path, url] of Object.entries(mapping)) {
  const asset = byUrl.get(url);
  if (!asset) {
    console.warn(`  missing asset record for ${path} (${url})`);
    continue;
  }
  objects[path] = {
    id: asset.id,
    alt: asset.alt ?? "",
    name: asset.short_filename || basename(asset.filename),
    focus: asset.focus ?? "",
    title: asset.title ?? "",
    filename: asset.filename,
    copyright: asset.copyright ?? "",
    fieldtype: "asset",
    meta_data: asset.meta_data ?? {},
  };
}

await writeFile(
  new URL("../src/data/storyblok-asset-objects.json", import.meta.url),
  `${JSON.stringify(objects, null, 2)}\n`,
);

console.log(`✓ ${uploaded} uploaded, ${Object.keys(mapping).length} images mapped`);
console.log("  src/data/storyblok-assets.json");
console.log("  src/data/storyblok-asset-objects.json");
