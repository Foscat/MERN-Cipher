import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["app/**/*.test.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "coverage/backend",
      include: [
        "app/features/cipher/cipher.service.js",
        "app/features/cipher/cipher.tags.js",
        "app/features/cipher/cipher.validators.js",
        "app/middleware/errorHandler.js",
        "app/controllers/health.js"
      ],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 75,
        statements: 85
      }
    }
  }
});
