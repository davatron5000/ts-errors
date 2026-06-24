import { defineConfig } from "astro/config";
import expressiveCode from "astro-expressive-code";

// Expressive Code options live in ./ec.config.mjs (required so the <Code>
// component can share configuration with the build).
export default defineConfig({
  site: "https://ts-errors.pages.dev",
  integrations: [expressiveCode()],
});
