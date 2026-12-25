import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [
    react(),
    {
      // Next mengubah impor gambar menjadi objek berukuran, Vite menjadi string URL.
      name: "next-static-image",
      enforce: "pre",
      load: (id) =>
        id.endsWith(".webp")
          ? `export default ${JSON.stringify({ src: "/test.webp", width: 1, height: 1 })}`
          : null,
    },
  ],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  test: {
    pool: "threads",
    maxWorkers: 2,
    testTimeout: 20000,
    hookTimeout: 20000,
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
