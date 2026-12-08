// Vitest config for pure TypeScript utility tests in tests/
// Sources:
// - https://vitest.dev/config/
// - https://nextjs.org/docs/app/guides/testing/vitest
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});