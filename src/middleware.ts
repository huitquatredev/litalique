import { sequence } from "astro:middleware";
import { storyblokPreviewMiddleware } from "@storyblok/astro";

// Stores the Visual Editor live-preview payload in Astro.locals so
// getPayload() can use unsaved content while an editor types.
export const onRequest = sequence(storyblokPreviewMiddleware);
