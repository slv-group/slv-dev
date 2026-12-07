// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Blog posts marked `draft: true` show on preview/local builds for review, never on the
// production site. Vercel sets VERCEL_ENV=production only for production deployments.
const SHOW_BLOG_DRAFTS = process.env.VERCEL_ENV !== "production";

export default defineConfig({
  vite: {
    define: {
      __SHOW_BLOG_DRAFTS__: JSON.stringify(SHOW_BLOG_DRAFTS),
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
