#!/usr/bin/env node
/**
 * Lattice CI Illustration Uniqueness & Integrity Guard (118/118 Unique Assets)
 *
 * Zero-dependency CI & local gate enforcing that every supertheme (12) and every
 * LIVE theme (106 = 90 business + 8 economic scenarios + 8 business characteristics)
 * has a strictly unique, existing, non-legacy technical editorial illustration.
 *
 * Enforces:
 *   1. Central registry (`packages/ontology/data/illustration-registry.json`) maps
 *      all 12 superthemes and all 106 LIVE themes with non-empty path, alt, visualSubject,
 *      and status, zero `/illustrations/3d/` legacy paths, and 118/118 strictly unique paths.
 *   2. `atlas-snapshot.json` matches the registry 1:1 for all 12 superthemes
 *      (`heroIllustration`) and all 106 LIVE themes (`sketchImage`, non-null, not typography),
 *      with zero duplicate paths across distinct superthemes/themes (same themeId referenced
 *      across multiple supertheme branches is permitted) and zero `/illustrations/3d/` paths.
 *   3. Every one of the 118 canonical files exists and is non-empty under `apps/web/public`
 *      (and under `apps/web/dist` when `--check-dist` is passed, with identical SHA-256).
 *   4. Zero duplicate SHA-256 content hashes across all 118 distinct superthemes & themes
 *      (prevents renamed copies!).
 *
 * Usage:
 *   node scripts/verify-illustrations.mjs
 *   node scripts/verify-illustrations.mjs --check-dist
 *   node scripts/verify-illustrations.mjs --dataset path/to/atlas-snapshot.json --json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const EXPECTED_SUPERTHEMES = 12;
const EXPECTED_LIVE_THEMES = 106;
const EXPECTED_TOTAL = EXPECTED_SUPERTHEMES + EXPECTED_LIVE_THEMES;
const LEGACY_3D_RE = /\/illustrations\/3d\//i;
const ALLOWED_STATUSES = new Set(["READY"]);

function parseArgs(argv) {
  const cwd = process.cwd();
  const opts = {
    registry: path.resolve(cwd, "packages/ontology/data/illustration-registry.json"),
    dataset: path.resolve(cwd, "apps/web/public/data/atlas-snapshot.json"),
    publicDir: path.resolve(cwd, "apps/web/public"),
    distDir: path.resolve(cwd, "apps/web/dist"),
    checkDist: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--registry" && argv[i + 1]) {
      opts.registry = path.resolve(argv[++i]);
    } else if (arg === "--dataset" && argv[i + 1]) {
      opts.dataset = path.resolve(argv[++i]);
    } else if (arg === "--public-dir" && argv[i + 1]) {
      opts.publicDir = path.resolve(argv[++i]);
    } else if (arg === "--dist-dir" && argv[i + 1]) {
      opts.distDir = path.resolve(argv[++i]);
    } else if (arg === "--check-dist") {
      opts.checkDist = true;
    } else if (arg === "--json") {
      opts.json = true;
    }
  }
  return opts;
}

function normalizeWebPath(rawPath) {
  if (typeof rawPath !== "string") return "";
  const trimmed = rawPath.trim();
  if (!trimmed) return "";
  const stripped = trimmed.split(/[?#]/)[0];
  return stripped.startsWith("/") ? stripped : `/${stripped}`;
}

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const errors = [];

  if (!fs.existsSync(opts.registry)) {
    console.error(`ERROR: Registry file not found: ${opts.registry}`);
    process.exit(1);
  }
  if (!fs.existsSync(opts.dataset)) {
    console.error(`ERROR: Atlas dataset not found: ${opts.dataset}`);
    process.exit(1);
  }

  const registryRaw = fs.readFileSync(opts.registry, "utf8");
  const datasetRaw = fs.readFileSync(opts.dataset, "utf8");
  const registry = JSON.parse(registryRaw);
  const atlas = JSON.parse(datasetRaw);

  // 1. Zero legacy /illustrations/3d/ paths in registry or atlas-snapshot
  const legacyRegistryMatches = registryRaw.match(/\/illustrations\/3d\/[^"\s]+/gi) ?? [];
  for (const m of legacyRegistryMatches) {
    errors.push({ category: "legacy-3d", message: `Legacy 3D path found in registry: ${m}` });
  }
  const legacyAtlasMatches = datasetRaw.match(/\/illustrations\/3d\/[^"\s]+/gi) ?? [];
  for (const m of legacyAtlasMatches) {
    errors.push({ category: "legacy-3d", message: `Legacy 3D path found in atlas-snapshot: ${m}` });
  }

  // 2. Validate central registry entries & 118/118 path uniqueness
  const regSuperthemes = registry?.superthemes ?? {};
  const regThemes = registry?.themes ?? {};
  const regSuperIds = Object.keys(regSuperthemes);
  const regThemeIds = Object.keys(regThemes);

  if (regSuperIds.length !== EXPECTED_SUPERTHEMES) {
    errors.push({
      category: "registry-count",
      message: `Registry superthemes count mismatch: expected ${EXPECTED_SUPERTHEMES}, got ${regSuperIds.length}`,
    });
  }
  if (regThemeIds.length !== EXPECTED_LIVE_THEMES) {
    errors.push({
      category: "registry-count",
      message: `Registry themes count mismatch: expected ${EXPECTED_LIVE_THEMES}, got ${regThemeIds.length}`,
    });
  }

  /** @type {Array<{kind: "supertheme" | "theme", id: string, path: string, status: string}>} */
  const canonicalEntries = [];
  /** @type {Map<string, Array<string>>} */
  const registryPathOwners = new Map();

  for (const [key, entry] of Object.entries(regSuperthemes)) {
    const id = entry?.id;
    const normPath = normalizeWebPath(entry?.path);
    if (id !== key) {
      errors.push({ category: "registry-schema", message: `Supertheme ${key}: entry.id (${id}) does not match key` });
    }
    if (!normPath || !normPath.startsWith("/illustrations/")) {
      errors.push({ category: "registry-schema", message: `Supertheme ${key}: invalid path "${entry?.path}"` });
    }
    if (LEGACY_3D_RE.test(normPath)) {
      errors.push({ category: "legacy-3d", message: `Supertheme ${key}: legacy 3D path "${normPath}"` });
    }
    if (!entry?.alt || typeof entry.alt !== "string" || !entry.alt.trim()) {
      errors.push({ category: "registry-schema", message: `Supertheme ${key}: missing non-empty alt` });
    }
    if (!entry?.visualSubject || typeof entry.visualSubject !== "string" || !entry.visualSubject.trim()) {
      errors.push({ category: "registry-schema", message: `Supertheme ${key}: missing non-empty visualSubject` });
    }
    if (!ALLOWED_STATUSES.has(entry?.status)) {
      errors.push({ category: "registry-schema", message: `Supertheme ${key}: invalid status "${entry?.status}"` });
    }
    if (normPath) {
      if (!registryPathOwners.has(normPath)) registryPathOwners.set(normPath, []);
      registryPathOwners.get(normPath).push(`supertheme:${key}`);
      canonicalEntries.push({ kind: "supertheme", id: key, path: normPath, status: String(entry?.status ?? "") });
    }
  }

  for (const [key, entry] of Object.entries(regThemes)) {
    const id = entry?.themeId;
    const normPath = normalizeWebPath(entry?.path);
    if (id !== key) {
      errors.push({ category: "registry-schema", message: `Theme ${key}: entry.themeId (${id}) does not match key` });
    }
    if (!normPath || !normPath.startsWith("/illustrations/")) {
      errors.push({ category: "registry-schema", message: `Theme ${key}: invalid path "${entry?.path}"` });
    }
    if (LEGACY_3D_RE.test(normPath)) {
      errors.push({ category: "legacy-3d", message: `Theme ${key}: legacy 3D path "${normPath}"` });
    }
    if (!entry?.alt || typeof entry.alt !== "string" || !entry.alt.trim()) {
      errors.push({ category: "registry-schema", message: `Theme ${key}: missing non-empty alt` });
    }
    if (!entry?.visualSubject || typeof entry.visualSubject !== "string" || !entry.visualSubject.trim()) {
      errors.push({ category: "registry-schema", message: `Theme ${key}: missing non-empty visualSubject` });
    }
    if (!ALLOWED_STATUSES.has(entry?.status)) {
      errors.push({ category: "registry-schema", message: `Theme ${key}: invalid status "${entry?.status}"` });
    }
    if (normPath) {
      if (!registryPathOwners.has(normPath)) registryPathOwners.set(normPath, []);
      registryPathOwners.get(normPath).push(`theme:${key}`);
      canonicalEntries.push({ kind: "theme", id: key, path: normPath, status: String(entry?.status ?? "") });
    }
  }

  for (const [assetPath, owners] of registryPathOwners.entries()) {
    if (owners.length > 1) {
      errors.push({
        category: "duplicate-registry-path",
        message: `Duplicate registry path ${assetPath} shared by: ${owners.join(", ")}`,
      });
    }
  }

  // 3. Validate atlas-snapshot.json 1:1 coverage, sync, and uniqueness
  const atlasSuperthemes = Array.isArray(atlas?.superthemes) ? atlas.superthemes : [];
  const atlasAllThemes = Array.isArray(atlas?.themes)
    ? atlas.themes
    : Array.isArray(atlas?.themeCards)
      ? atlas.themeCards
      : [];
  const atlasLiveThemes = atlasAllThemes.filter((t) => (t?.status ?? "LIVE") === "LIVE");

  if (atlasSuperthemes.length !== EXPECTED_SUPERTHEMES) {
    errors.push({
      category: "atlas-count",
      message: `Atlas superthemes count mismatch: expected ${EXPECTED_SUPERTHEMES}, got ${atlasSuperthemes.length}`,
    });
  }
  if (atlasLiveThemes.length !== EXPECTED_LIVE_THEMES) {
    errors.push({
      category: "atlas-count",
      message: `Atlas LIVE themes count mismatch: expected ${EXPECTED_LIVE_THEMES}, got ${atlasLiveThemes.length}`,
    });
  }

  /** @type {Map<string, Array<string>>} */
  const atlasPathOwners = new Map();
  let atlasMatchedCount = 0;
  let atlasMismatchCount = 0;

  const seenAtlasSuperIds = new Set();
  for (const sup of atlasSuperthemes) {
    const id = sup?.id ?? sup?.superthemeId;
    seenAtlasSuperIds.add(id);
    const regEntry = regSuperthemes[id];
    const atlasPath = normalizeWebPath(sup?.heroIllustration);
    if (!regEntry) {
      errors.push({ category: "atlas-sync", message: `Atlas supertheme "${id}" missing from illustration-registry.json` });
      atlasMismatchCount += 1;
      continue;
    }
    if (!atlasPath) {
      errors.push({ category: "atlas-sync", message: `Atlas supertheme "${id}" has null/empty heroIllustration` });
      atlasMismatchCount += 1;
    } else if (atlasPath !== normalizeWebPath(regEntry.path)) {
      errors.push({
        category: "atlas-sync",
        message: `Atlas supertheme "${id}" heroIllustration (${atlasPath}) !== registry (${regEntry.path})`,
      });
      atlasMismatchCount += 1;
    } else {
      atlasMatchedCount += 1;
    }
    if (atlasPath) {
      if (!atlasPathOwners.has(atlasPath)) atlasPathOwners.set(atlasPath, []);
      atlasPathOwners.get(atlasPath).push(`supertheme:${id}`);
    }
  }
  for (const regId of regSuperIds) {
    if (!seenAtlasSuperIds.has(regId)) {
      errors.push({ category: "atlas-sync", message: `Registry supertheme "${regId}" not found in atlas-snapshot.json` });
    }
  }

  const seenAtlasThemeIds = new Set();
  for (const theme of atlasLiveThemes) {
    const id = theme?.themeId;
    seenAtlasThemeIds.add(id);
    const regEntry = regThemes[id];
    const atlasPath = normalizeWebPath(theme?.sketchImage);
    if (!regEntry) {
      errors.push({ category: "atlas-sync", message: `Atlas LIVE theme "${id}" missing from illustration-registry.json` });
      atlasMismatchCount += 1;
      continue;
    }
    let themeOk = true;
    if (theme?.illustrationMode === "typography") {
      errors.push({
        category: "atlas-sync",
        message: `Atlas LIVE theme "${id}" still uses illustrationMode="typography" (must be "editorial")`,
      });
      themeOk = false;
    }
    if (!atlasPath) {
      errors.push({
        category: "atlas-sync",
        message: `Atlas LIVE theme "${id}" has null/empty sketchImage (expected ${regEntry.path})`,
      });
      themeOk = false;
    } else if (atlasPath !== normalizeWebPath(regEntry.path)) {
      errors.push({
        category: "atlas-sync",
        message: `Atlas LIVE theme "${id}" sketchImage (${atlasPath}) !== registry (${regEntry.path})`,
      });
      themeOk = false;
    }
    if (themeOk) atlasMatchedCount += 1;
    else atlasMismatchCount += 1;

    if (atlasPath) {
      if (!atlasPathOwners.has(atlasPath)) atlasPathOwners.set(atlasPath, []);
      atlasPathOwners.get(atlasPath).push(`theme:${id}`);
    }
  }
  for (const regId of regThemeIds) {
    if (!seenAtlasThemeIds.has(regId)) {
      errors.push({ category: "atlas-sync", message: `Registry theme "${regId}" not found as LIVE in atlas-snapshot.json` });
    }
  }

  for (const [assetPath, owners] of atlasPathOwners.entries()) {
    if (owners.length > 1) {
      errors.push({
        category: "duplicate-atlas-path",
        message: `Duplicate atlas-snapshot illustration path ${assetPath} shared by: ${owners.join(", ")}`,
      });
    }
  }

  // 4. Check file presence under apps/web/public (and optionally apps/web/dist) + SHA-256 uniqueness
  /** @type {Map<string, Array<string>>} */
  const shaOwners = new Map();
  let publicPresentCount = 0;
  let publicMissingCount = 0;
  let distPresentCount = 0;
  let distMissingCount = 0;
  const missingPublicFiles = [];
  const missingDistFiles = [];

  for (const entry of canonicalEntries) {
    const rel = entry.path.replace(/^\/+/, "");
    const publicFile = path.join(opts.publicDir, rel);
    let publicHash = null;

    if (!fs.existsSync(publicFile)) {
      publicMissingCount += 1;
      missingPublicFiles.push(`${entry.kind}:${entry.id} -> ${entry.path}`);
      errors.push({
        category: "missing-public-file",
        message: `Missing file under apps/web/public for ${entry.kind}:${entry.id}: ${entry.path}`,
      });
    } else {
      const stat = fs.statSync(publicFile);
      if (!stat.isFile() || stat.size === 0) {
        publicMissingCount += 1;
        errors.push({
          category: "empty-public-file",
          message: `Empty or non-file under apps/web/public for ${entry.kind}:${entry.id}: ${entry.path}`,
        });
      } else {
        publicPresentCount += 1;
        publicHash = sha256File(publicFile);
        if (!shaOwners.has(publicHash)) shaOwners.set(publicHash, []);
        shaOwners.get(publicHash).push(`${entry.kind}:${entry.id} (${entry.path})`);
      }
    }

    if (opts.checkDist) {
      const distFile = path.join(opts.distDir, rel);
      if (!fs.existsSync(distFile)) {
        distMissingCount += 1;
        missingDistFiles.push(`${entry.kind}:${entry.id} -> ${entry.path}`);
        errors.push({
          category: "missing-dist-file",
          message: `Missing file under apps/web/dist for ${entry.kind}:${entry.id}: ${entry.path}`,
        });
      } else {
        const stat = fs.statSync(distFile);
        if (!stat.isFile() || stat.size === 0) {
          distMissingCount += 1;
          errors.push({
            category: "empty-dist-file",
            message: `Empty or non-file under apps/web/dist for ${entry.kind}:${entry.id}: ${entry.path}`,
          });
        } else {
          distPresentCount += 1;
          if (publicHash) {
            const distHash = sha256File(distFile);
            if (distHash !== publicHash) {
              errors.push({
                category: "dist-hash-mismatch",
                message: `SHA-256 mismatch between public and dist for ${entry.path}`,
              });
            }
          }
        }
      }
    }
  }

  let duplicateShaCount = 0;
  for (const [hash, owners] of shaOwners.entries()) {
    if (owners.length > 1) {
      duplicateShaCount += 1;
      errors.push({
        category: "duplicate-sha256",
        message: `Duplicate SHA-256 (${hash.slice(0, 12)}) across distinct assets: ${owners.join(" | ")}`,
      });
    }
  }

  const summary = {
    ok: errors.length === 0,
    expectedTotal: EXPECTED_TOTAL,
    registry: {
      superthemes: regSuperIds.length,
      themes: regThemeIds.length,
      uniquePaths: registryPathOwners.size,
    },
    atlas: {
      superthemes: atlasSuperthemes.length,
      liveThemes: atlasLiveThemes.length,
      matchedRegistry: atlasMatchedCount,
      mismatches: atlasMismatchCount,
      uniquePaths: atlasPathOwners.size,
    },
    disk: {
      publicPresent: publicPresentCount,
      publicMissing: publicMissingCount,
      uniqueSha256: shaOwners.size,
      duplicateSha256: duplicateShaCount,
      ...(opts.checkDist
        ? {
            distPresent: distPresentCount,
            distMissing: distMissingCount,
          }
        : {}),
    },
    legacy3dViolations: legacyRegistryMatches.length + legacyAtlasMatches.length,
    errorCount: errors.length,
    errors,
  };

  if (opts.json) {
    console.log(JSON.stringify(summary, null, 2));
    process.exit(errors.length === 0 ? 0 : 1);
  }

  if (errors.length === 0) {
    const distNote = opts.checkDist ? `, dist ${distPresentCount}/${EXPECTED_TOTAL}` : "";
    console.log(
      `Illustration verification PASSED (${EXPECTED_TOTAL}/${EXPECTED_TOTAL} UNIQUE PASS): ` +
        `registry ${regSuperIds.length} superthemes + ${regThemeIds.length} LIVE themes (${registryPathOwners.size} unique paths), ` +
        `atlas 1:1 synced (${atlasMatchedCount}/${EXPECTED_TOTAL}), ` +
        `public ${publicPresentCount}/${EXPECTED_TOTAL}${distNote}, ` +
        `SHA-256 ${shaOwners.size}/${EXPECTED_TOTAL} unique (0 duplicates, 0 legacy 3D).`
    );
    process.exit(0);
  }

  console.error(`Illustration verification FAILED (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
  console.error(
    `  Registry: ${regSuperIds.length}/${EXPECTED_SUPERTHEMES} superthemes, ${regThemeIds.length}/${EXPECTED_LIVE_THEMES} LIVE themes, ${registryPathOwners.size}/${EXPECTED_TOTAL} unique paths`
  );
  console.error(
    `  Atlas 1:1 sync: ${atlasMatchedCount}/${EXPECTED_TOTAL} matched, ${atlasMismatchCount} mismatched, ${atlasPathOwners.size} unique paths`
  );
  console.error(
    `  Disk (public): ${publicPresentCount}/${EXPECTED_TOTAL} present, ${publicMissingCount} missing; SHA-256 unique among present: ${shaOwners.size} (${duplicateShaCount} duplicate hashes)`
  );
  if (opts.checkDist) {
    console.error(`  Disk (dist): ${distPresentCount}/${EXPECTED_TOTAL} present, ${distMissingCount} missing`);
  }

  const byCategory = new Map();
  for (const err of errors) {
    if (!byCategory.has(err.category)) byCategory.set(err.category, []);
    byCategory.get(err.category).push(err.message);
  }
  for (const [cat, msgs] of byCategory.entries()) {
    console.error(`\n[${cat}] (${msgs.length}):`);
    for (const msg of msgs.slice(0, 25)) {
      console.error(`  - ${msg}`);
    }
    if (msgs.length > 25) {
      console.error(`  ... and ${msgs.length - 25} more`);
    }
  }
  process.exit(1);
}

main();
