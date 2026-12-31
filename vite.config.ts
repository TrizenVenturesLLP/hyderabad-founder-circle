// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

const localApi = loadEnv("development", process.cwd(), "VITE_").VITE_API_URL;

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // CapRover / self-hosted Node (not Cloudflare Workers)
  nitro: {
    preset: "node-server",
  },
  vite: {
    plugins: [{
      name: "local-api-origin",
      apply: "serve",
      config: () => localApi ? { define: { "import.meta.env.VITE_API_URL": JSON.stringify(localApi) } } : {},
    }],
    server: {
      proxy: {
        "/api": {
          target: localApi || "http://127.0.0.1:4000",
          changeOrigin: true,
        },
      },
    },
  },
});
