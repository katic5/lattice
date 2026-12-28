#!/usr/bin/env node
/**
 * Generates a compact, zero-bloat NIFTY 500 roster bundle (`src/roster.generated.json`)
 * from `packages/ontology/data/nifty500-roster.json` so the Cloudflare Worker has
 * sub-millisecond cold starts and minimal isolate memory usage.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKER_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(WORKER_ROOT, "..", "..");

const ROSTER_SOURCE_PATH = path.join(
  REPO_ROOT,
  "packages",
  "ontology",
  "data",
  "nifty500-roster.json"
);
const ROSTER_OUTPUT_PATH = path.join(WORKER_ROOT, "src", "roster.generated.json");

export function generateCompactRoster(
  sourcePath = ROSTER_SOURCE_PATH,
  outputPath = ROSTER_OUTPUT_PATH
) {
  const raw = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
  const issuers = Array.isArray(raw?.issuers) ? raw.issuers : [];
  if (issuers.length < 450) {
    throw new Error(
      `Expected >= 450 issuers in ${sourcePath}, found ${issuers.length}.`
    );
  }

  const seen = new Set();
  const instruments = [];
  for (const item of issuers) {
    const symbol = String(item?.nseSymbol || item?.symbol || "")
      .trim()
      .toUpperCase();
    if (!symbol || seen.has(symbol)) continue;
    seen.add(symbol);
    const isin = item?.isin ? String(item.isin).trim().toUpperCase() : null;
    const series = item?.series ? String(item.series).trim().toUpperCase() : "EQ";
    instruments.push([symbol, isin, series]);
  }

  instruments.sort((a, b) => a[0].localeCompare(b[0]));

  const compact = {
    effectiveDate: raw.effectiveDate || null,
    contentSha256: raw.contentSha256 || null,
    count: instruments.length,
    // Compact tuple format: [symbol, isin, series]
    instruments,
  };

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(compact)}\n`, "utf8");
  return compact;
}

const isCli =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  const compact = generateCompactRoster();
  const sizeBytes = fs.statSync(ROSTER_OUTPUT_PATH).size;
  console.log(
    `[eod-worker] Generated compact roster: ${compact.count} instruments (${(sizeBytes / 1024).toFixed(1)} KB) -> ${path.relative(REPO_ROOT, ROSTER_OUTPUT_PATH)}`
  );
}
