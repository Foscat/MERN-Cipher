import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setupTests.js",
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "json-summary"],
      reportsDirectory: "../coverage/client",
      include: [
        "src/features/cipher/state/cipherReducer.js",
        "src/features/cipher/services/cipherApi.js",
        "src/features/cipher/hooks/useCipherTransform.js",
        "src/features/cipher/components/MessagePanel.jsx",
        "src/features/cipher/components/TransformActions.jsx"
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
