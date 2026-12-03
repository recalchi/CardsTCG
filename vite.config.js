import { defineConfig } from "vite";
export default defineConfig({
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true },
  test: {
    include: ["tests/**/*.test.js"],
    coverage: {
      include: ["src/domain.js", "src/home.js", "src/localization.js"],
      provider: "v8",
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
  build: { chunkSizeWarningLimit: 800 },
});
