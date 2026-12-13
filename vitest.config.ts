import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    // The repo may live on an exFAT/FAT drive where macOS writes "._*" metadata files.
    exclude: ["**/node_modules/**", "**/._*"],
  },
});
