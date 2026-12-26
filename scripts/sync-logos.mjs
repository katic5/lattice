#!/usr/bin/env node
/**
 * Lattice Stock Logos Sync & Audit Script (§11)
 *
 * Copies verified NIFTY 500 company logos (.webp) from the local logo repository
 * into apps/web/public/logos/ using URL-safe filenames and generates a
 * deterministic manifest.json keyed by canonical NSE symbol.
 *
 * Usage:
 *   node scripts/sync-logos.mjs [--source <dir>] [--roster <file>] [--out <dir>]
 *   node scripts/sync-logos.mjs --check [--roster <file>] [--out <dir>]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "..");

const DEFAULT_ROSTER_PATH = path.join(
  REPO_ROOT,
  "packages/ontology/data/nifty500-roster.json"
);
const DEFAULT_SOURCE_DIR =
  process.env.LATTICE_LOGOS_SOURCE ||
  path.resolve(REPO_ROOT, "../nifty_pulse/frontend/public/logos");
const DEFAULT_OUT_DIR = path.join(REPO_ROOT, "apps/web/public/logos");

const MIN_WEBP_BYTES = 64;

function parseArgs(argv) {
  const args = {
    source: DEFAULT_SOURCE_DIR,
    roster: DEFAULT_ROSTER_PATH,
    out: DEFAULT_OUT_DIR,
    check: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--check") {
      args.check = true;
    } else if (token === "--source" && argv[i + 1]) {
      args.source = path.resolve(argv[++i]);
    } else if (token === "--roster" && argv[i + 1]) {
      args.roster = path.resolve(argv[++i]);
    } else if (token === "--out" && argv[i + 1]) {
      args.out = path.resolve(argv[++i]);
    } else if (token === "--help" || token === "-h") {
      console.log(
        [
          "Usage: node scripts/sync-logos.mjs [options]",
          "",
          "Options:",
          "  --source <dir>   Source logos directory (default: $LATTICE_LOGOS_SOURCE or ../nifty_pulse/frontend/public/logos)",
          `  --roster <file>  NIFTY 500 roster JSON (default: ${DEFAULT_ROSTER_PATH})`,
          `  --out <dir>      Output public logos dir (default: ${DEFAULT_OUT_DIR})`,
          "  --check          Audit existing output logos + manifest.json without modifying files",
        ].join("\n")
      );
      process.exit(0);
    }
  }

  return args;
}

/**
 * Produces a URL- and shell-safe filename stem for an NSE symbol.
 * Preserves alphanumerics, hyphens (e.g. BAJAJ-AUTO, NAM-INDIA), and dots;
 * replaces ampersands and other punctuation (e.g. M&M -> M_M) with underscores.
 */
export function sanitizeSymbolStem(symbol) {
  return symbol.trim().toUpperCase().replace(/[^A-Z0-9.-]/g, "_");
}

function normalizeAlnum(symbol) {
  return symbol.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function isValidWebpBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < MIN_WEBP_BYTES) {
    return false;
  }
  return (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

function loadRoster(rosterPath) {
  if (!fs.existsSync(rosterPath)) {
    throw new Error(`Roster file not found: ${rosterPath}`);
  }
  const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"));
  if (!Array.isArray(roster.issuers) || roster.issuers.length === 0) {
    throw new Error(`Invalid roster JSON (missing issuers array): ${rosterPath}`);
  }
  return roster;
}

function indexSourceDirectory(sourceDir) {
  if (!fs.existsSync(sourceDir)) {
    throw new Error(`Source logos directory not found: ${sourceDir}`);
  }

  const entries = fs.readdirSync(sourceDir, { withFileTypes: true });
  const webpFiles = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".webp"))
    .map((entry) => entry.name)
    .sort();

  const exactByStem = new Map();
  const upperByStem = new Map();
  const alnumByStem = new Map();
  const alnumCollisions = new Set();

  for (const filename of webpFiles) {
    const stem = path.basename(filename, path.extname(filename));
    exactByStem.set(stem, filename);
    upperByStem.set(stem.toUpperCase(), filename);

    const alnum = normalizeAlnum(stem);
    if (alnumByStem.has(alnum) && alnumByStem.get(alnum) !== filename) {
      alnumCollisions.add(alnum);
    } else {
      alnumByStem.set(alnum, filename);
    }
  }

  let sourceManifest = null;
  const sourceManifestPath = path.join(sourceDir, "manifest.json");
  if (fs.existsSync(sourceManifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(sourceManifestPath, "utf8"));
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        sourceManifest = parsed;
      }
    } catch {
      sourceManifest = null;
    }
  }

  return {
    webpFiles,
    exactByStem,
    upperByStem,
    alnumByStem,
    alnumCollisions,
    sourceManifest,
  };
}

function matchIssuerLogo(issuer, sourceIndex) {
  const symbol = issuer.nseSymbol.trim().toUpperCase();
  const sanitizedStem = sanitizeSymbolStem(symbol);

  // 1. Exact filename stem match (e.g., TCS.webp, BAJAJ-AUTO.webp, EMBASSY.webp)
  if (sourceIndex.exactByStem.has(symbol)) {
    return { filename: sourceIndex.exactByStem.get(symbol), strategy: "exact" };
  }

  // 2. Source manifest explicit mapping (e.g., "M&M": "M_M.webp")
  if (sourceIndex.sourceManifest && typeof sourceIndex.sourceManifest[symbol] === "string") {
    const mapped = path.basename(sourceIndex.sourceManifest[symbol]);
    if (sourceIndex.exactByStem.has(path.basename(mapped, path.extname(mapped)))) {
      return { filename: mapped, strategy: "source-manifest" };
    }
  }

  // 3. URL-safe sanitized stem match (e.g., ARE&M -> ARE_M.webp)
  if (sourceIndex.upperByStem.has(sanitizedStem)) {
    return { filename: sourceIndex.upperByStem.get(sanitizedStem), strategy: "sanitized" };
  }

  // 4. Case-insensitive stem match
  if (sourceIndex.upperByStem.has(symbol)) {
    return { filename: sourceIndex.upperByStem.get(symbol), strategy: "case-insensitive" };
  }

  // 5. Unambiguous alphanumeric normalized match
  const alnum = normalizeAlnum(symbol);
  if (!sourceIndex.alnumCollisions.has(alnum) && sourceIndex.alnumByStem.has(alnum)) {
    return { filename: sourceIndex.alnumByStem.get(alnum), strategy: "alnum-normalized" };
  }

  // 6. Historical symbol fallback (only if current symbol had no direct match)
  if (Array.isArray(issuer.historicalSymbols)) {
    for (const hist of issuer.historicalSymbols) {
      const cleanHist = String(hist).trim().toUpperCase();
      const sanitizedHist = sanitizeSymbolStem(cleanHist);
      if (sourceIndex.upperByStem.has(cleanHist)) {
        return { filename: sourceIndex.upperByStem.get(cleanHist), strategy: "historical" };
      }
      if (sourceIndex.upperByStem.has(sanitizedHist)) {
        return { filename: sourceIndex.upperByStem.get(sanitizedHist), strategy: "historical-sanitized" };
      }
    }
  }

  return null;
}

function runSync({ source, roster: rosterPath, out }) {
  const roster = loadRoster(rosterPath);
  const sourceIndex = indexSourceDirectory(source);

  const issuers = [...roster.issuers].sort((a, b) =>
    a.nseSymbol.localeCompare(b.nseSymbol, "en")
  );

  fs.mkdirSync(out, { recursive: true });

  const logos = {};
  const missingSymbols = [];
  const invalidFiles = [];
  const sanitizedMappings = {};
  const strategyCounts = {};
  const writtenFilenames = new Set();
  const usedSourceFiles = new Set();
  let totalBytes = 0;

  for (const issuer of issuers) {
    const symbol = issuer.nseSymbol.trim().toUpperCase();
    const match = matchIssuerLogo(issuer, sourceIndex);
    if (!match) {
      missingSymbols.push(symbol);
      continue;
    }

    const srcFilePath = path.join(source, match.filename);
    const buf = fs.readFileSync(srcFilePath);
    if (!isValidWebpBuffer(buf)) {
      invalidFiles.push({ symbol, sourceFile: match.filename, bytes: buf.length });
      missingSymbols.push(symbol);
      continue;
    }

    const targetStem = sanitizeSymbolStem(symbol);
    const targetFilename = `${targetStem}.webp`;
    const targetFilePath = path.join(out, targetFilename);

    // Copy file only when absent or bytes differ
    let shouldWrite = true;
    if (fs.existsSync(targetFilePath)) {
      const existing = fs.readFileSync(targetFilePath);
      if (existing.equals(buf)) {
        shouldWrite = false;
      }
    }
    if (shouldWrite) {
      fs.writeFileSync(targetFilePath, buf);
    }

    writtenFilenames.add(targetFilename);
    usedSourceFiles.add(match.filename);
    strategyCounts[match.strategy] = (strategyCounts[match.strategy] || 0) + 1;

    if (targetFilename !== `${symbol}.webp`) {
      sanitizedMappings[symbol] = targetFilename;
    }

    logos[symbol] = {
      path: `/logos/${targetFilename}`,
      bytes: buf.length,
    };
    totalBytes += buf.length;
  }

  // Remove any stale .webp files not belonging to the active NIFTY 500 universe
  const removedStale = [];
  for (const entry of fs.readdirSync(out, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".webp") &&
      !writtenFilenames.has(entry.name)
    ) {
      fs.unlinkSync(path.join(out, entry.name));
      removedStale.push(entry.name);
    }
  }

  const matchedCount = Object.keys(logos).length;
  const missingCount = missingSymbols.length;

  const manifest = {
    schemaVersion: "1.0.0",
    generatedAtIso: new Date().toISOString(),
    rosterEffectiveDate: roster.effectiveDate ?? null,
    totalUniverse: issuers.length,
    matchedCount,
    missingCount,
    missingSymbols,
    sanitizedMappings,
    logos,
  };

  const manifestPath = path.join(out, "manifest.json");
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  const unusedSourceFiles = sourceIndex.webpFiles.filter(
    (filename) => !usedSourceFiles.has(filename)
  );

  console.log(`Logo sync complete (${out}):`);
  console.log(`  Universe:           ${issuers.length}`);
  console.log(`  Matched:            ${matchedCount}/${issuers.length}`);
  console.log(`  Missing:            ${missingCount}`);
  console.log(`  Match strategies:   ${JSON.stringify(strategyCounts)}`);
  console.log(`  URL-safe renames:   ${Object.keys(sanitizedMappings).length} (${JSON.stringify(sanitizedMappings)})`);
  console.log(`  Excluded non-N500:  ${unusedSourceFiles.length} (${unusedSourceFiles.join(", ") || "none"})`);
  console.log(`  Removed stale:      ${removedStale.length}`);
  console.log(`  Total logo payload: ${(totalBytes / 1024).toFixed(1)} KB`);

  if (invalidFiles.length > 0) {
    console.error("Invalid WebP files skipped:", invalidFiles);
    process.exit(1);
  }
}

function runCheck({ roster: rosterPath, out }) {
  const roster = loadRoster(rosterPath);
  const manifestPath = path.join(out, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.error(`Missing manifest.json at ${manifestPath}`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const rosterSymbols = new Set(
    roster.issuers.map((issuer) => issuer.nseSymbol.trim().toUpperCase())
  );

  const errors = [];
  if (manifest.totalUniverse !== rosterSymbols.size) {
    errors.push(
      `totalUniverse mismatch: manifest has ${manifest.totalUniverse}, roster has ${rosterSymbols.size}`
    );
  }

  const logoKeys = Object.keys(manifest.logos || {});
  if (manifest.matchedCount !== logoKeys.length) {
    errors.push(
      `matchedCount (${manifest.matchedCount}) does not equal logos key count (${logoKeys.length})`
    );
  }
  if (manifest.missingCount !== (manifest.missingSymbols || []).length) {
    errors.push(
      `missingCount (${manifest.missingCount}) does not equal missingSymbols length`
    );
  }
  if (manifest.matchedCount + manifest.missingCount !== manifest.totalUniverse) {
    errors.push(
      `matchedCount (${manifest.matchedCount}) + missingCount (${manifest.missingCount}) != totalUniverse (${manifest.totalUniverse})`
    );
  }

  const referencedFiles = new Set();
  for (const symbol of logoKeys) {
    if (!rosterSymbols.has(symbol)) {
      errors.push(`Manifest logo symbol "${symbol}" is not in NIFTY 500 roster`);
      continue;
    }
    const entry = manifest.logos[symbol];
    if (!entry || typeof entry.path !== "string" || typeof entry.bytes !== "number") {
      errors.push(`Malformed manifest entry for "${symbol}"`);
      continue;
    }
    if (!entry.path.startsWith("/logos/") || entry.path.includes("&")) {
      errors.push(`Unsafe logo URL path for "${symbol}": ${entry.path}`);
    }
    const filename = path.basename(entry.path);
    referencedFiles.add(filename);
    const diskPath = path.join(out, filename);
    if (!fs.existsSync(diskPath)) {
      errors.push(`Missing logo file on disk for "${symbol}": ${diskPath}`);
      continue;
    }
    const buf = fs.readFileSync(diskPath);
    if (!isValidWebpBuffer(buf)) {
      errors.push(`Corrupt/invalid WebP header for "${symbol}": ${diskPath}`);
    }
    if (buf.length !== entry.bytes) {
      errors.push(
        `Byte size mismatch for "${symbol}": manifest=${entry.bytes}, disk=${buf.length}`
      );
    }
  }

  // Check for unreferenced orphan .webp files
  for (const entry of fs.readdirSync(out, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".webp") &&
      !referencedFiles.has(entry.name)
    ) {
      errors.push(`Unreferenced orphan WebP in output directory: ${entry.name}`);
    }
  }

  if (errors.length > 0) {
    console.error(`Logo audit failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Logo audit passed (${manifest.matchedCount}/${manifest.totalUniverse} verified WebP logos, ${manifest.missingCount} missing, 0 orphans).`
  );
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  if (args.check) {
    runCheck(args);
  } else {
    runSync(args);
  }
}
