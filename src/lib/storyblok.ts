import { storyblokEditable } from "@storyblok/astro";

/**
 * Storyblok's helper only needs the `_editable` comment returned by the API.
 * Keeping the cast here means the page content types stay focused on content.
 */
export function editable(block: unknown) {
  return storyblokEditable(block as { _editable?: string });
}
