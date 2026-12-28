#!/usr/bin/env node
/**
 * Builds the Lattice EOD Cloudflare Worker single-file ESM bundle (`dist/worker.js`)
 * using the workspace's installed `esbuild`.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { generateCompactRoster } from "./generate-roster.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKER_ROOT = path.resolve(__dirname, "..");
const ENTRY_PATH = path.join(WORKER_ROOT, "src", "index.mjs");
const OUT_FILE = path.join(WORKER_ROOT, "dist", "worker.js");

async function main() {
  const roster = generateCompactRoster();
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });

  await build({
    entryPoints: [ENTRY_PATH],
    outfile: OUT_FILE,
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2022",
    mainFields: ["module", "main"],
    minify: true,
    sourcemap: false,
    banner: {
      js: "// Lattice EOD Cloudflare Worker — generated bundle (do not hand-edit)",
    },
  });

  const stat = fs.statSync(OUT_FILE);
  console.log(
    `[eod-worker] Built dist/worker.js (${(stat.size / 1024).toFixed(1)} KB, ${roster.count} NIFTY 500 instruments)`
  );
}

main().catch((err) => {
  console.error("[eod-worker] Build failed:", err);
  process.exitCode = 1;
});
