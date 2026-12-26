import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "@lattice/ontology/search": fileURLToPath(
        new URL("../../packages/ontology/src/search.mjs", import.meta.url)
      ),
      "@lattice/ontology/data/nifty500-roster.json": fileURLToPath(
        new URL("../../packages/ontology/data/nifty500-roster.json", import.meta.url)
      ),
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    fs: {
      allow: [fileURLToPath(new URL("../..", import.meta.url))],
    },
  },
  build: {
    target: "es2022",
    sourcemap: false,
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          icons: ["lucide-react"],
        },
      },
    },
  },
});
