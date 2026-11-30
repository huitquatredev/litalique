/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly IS_PREVIEW: string;
  readonly SITE_URL: string;
  readonly STORYBLOK_TOKEN: string;
  readonly STORYBLOK_REGION: string;
  readonly STORYBLOK_HOME_SLUG?: string;
  readonly STORYBLOK_MANAGEMENT_TOKEN?: string;
  readonly STORYBLOK_SPACE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
