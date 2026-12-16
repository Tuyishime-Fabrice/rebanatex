import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Row-level security tests against a running local Supabase stack
 * (`npm run db:start`). They create throwaway users and rows, so never point
 * them at production.
 */
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/db/**/*.test.ts"], environment: "node", testTimeout: 30_000, hookTimeout: 60_000, fileParallelism: false },
});
