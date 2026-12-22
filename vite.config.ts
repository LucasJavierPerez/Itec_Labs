// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// `npm run build:pages` prerenders every route to plain HTML for GitHub Pages
const staticBase = process.env.VITE_STATIC_SITE === "true" ? process.env.BASE_PATH || "/" : null;

export default defineConfig(
  staticBase
    ? {
        cloudflare: false,
        vite: { base: staticBase },
        tanstackStart: { prerender: { enabled: true, crawlLinks: true, failOnError: true } },
      }
    : undefined,
);
