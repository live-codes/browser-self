import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    ignorePatterns: ["dist/**", "demo-dist/**", "src/self/selfFiles.generated.ts"],
  },
  fmt: {
    ignorePatterns: ["dist/**", "demo-dist/**", "src/self/selfFiles.generated.ts"],
  },
  build: {
    outDir: "demo-dist",
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
