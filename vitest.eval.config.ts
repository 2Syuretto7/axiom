import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Evals that call the real Anthropic API, kept apart from the unit tests:
 * `npm run eval:grader`. They cost money, so they run only when asked, and in
 * CI only when what they check has changed.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
      "server-only": fileURLToPath(new URL("./tests/support/empty.ts", import.meta.url)),
    },
  },
  test: {
    include: ["tests/eval/**/*.eval.ts"],
    environment: "node",
    testTimeout: 600_000,
    hookTimeout: 120_000,
    maxConcurrency: 4,
  },
});
