# Storyblok

The homepage reads the `home` story from Storyblok when `STORYBLOK_TOKEN` is
set. Without a token, or when the API is unavailable, the build falls back to
the versioned content in `src/data/home.json` so a deploy never breaks.

## Content model

The schema in `storyblok/schema.mjs` describes a single root component,
`home`, with:

- `seo`: one `seo` block;
- `body`: an ordered list of section blocks (`nav`, `hero`, `services`,
  `approach`, `work`, `testimonials`, `about`, `articles`, `faq`, `cta`,
  `footer`).

Each section nests its repeatable items as blocks (`service_item`,
`testimonial`, `faq_item`, etc.). Line-based lists are textareas in the editor
and are converted back to arrays when the page reads them.

## Push the content

Fill `STORYBLOK_MANAGEMENT_TOKEN` and `STORYBLOK_SPACE_ID` in `.env`, then:

```bash
npm run storyblok:assets   # upload images, writes src/data/storyblok-assets.json
npm run storyblok:seed     # create/update components and publish the home story
```

`storyblok:assets` uploads every image referenced by `src/data/home.json` to
the space and writes the local-path → CDN-URL mapping to
`src/data/storyblok-assets.json`. `storyblok:seed` uses that mapping, so the Storyblok
story stores real asset URLs while the offline fallback keeps local files.

The seed script creates or updates the components and the `home` story and
publishes it. Use `node scripts/seed-storyblok.mjs --dry-run` to see the
payload without calling the API. The Management API is limited to 6 requests
per second; the script throttles and retries automatically.

Image fields use Storyblok's **Asset** field type. `storyblok:assets` writes
both `src/data/storyblok-assets.json` (local filename → CDN URL, used by the
page for dimensions/responsive URLs) and
`src/data/storyblok-asset-objects.json` (local filename → complete Asset field
object). `storyblok:seed` stores the full asset objects in the story, so
editors get the normal Storyblok image picker with the uploaded file selected.

## Preview / production

`IS_PREVIEW` in `.env` is the only switch:

- `IS_PREVIEW=FALSE` → `output: "static"` (SSG). The page is rendered once at
  build time with the published story.
- `IS_PREVIEW=TRUE` → `output: "server"` (SSR, Vercel adapter). The page asks
  Storyblok for the draft story on each request and loads the Storyblok visual
  editor bridge, so clicking a block in the editor refreshes the page.

In preview mode, every block root gets the `storyblokEditable()` attributes
(`data-blok-c` / `data-blok-uid`). The bridge is provided by
`<StoryblokPreview liveUpdate />`, and `src/middleware.ts` stores live-preview
payloads for `getPayload()` so unsaved edits render immediately.

Storyblok opens the editor at `/home` (space domain + story slug). That route
renders the same page as `/`, canonicalises to `/` and is excluded from the
sitemap.

Preview responses are sent with `Cache-Control: no-store`; production SSR
responses use a short `s-maxage` with stale-while-revalidate.
