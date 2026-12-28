import { defineConfig } from "vitest/config";

// Separate from vite.config.ts because the React Router plugin only works in the dev server and build.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ["app/__tests__/**/*.test.ts"], setupFiles: ["app/__tests__/no-network.ts"] },
});
