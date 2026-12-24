#!/usr/bin/env node
/**
 * Lattice CI Citation Integrity & Verbatim Guard
 *
 * Zero-dependency guard enforcing strict separation between programmatically
 * verified primary-source excerpts ("VERIFIED_EXCERPT") and plain-English
 * summaries ("LATTICE_SUMMARY").
 *
 * Enforces:
 *   1. Every citation explicitly declares citationMode ("VERIFIED_EXCERPT" | "LATTICE_SUMMARY")
 *      and boolean verifiedVerbatim.
 *   2. Every "VERIFIED_EXCERPT" MUST carry a verified PDF #page=N anchor (for DIRECT_PDF),
 *      exact pageNumber, and tamper-evident SHA-256 verbatimVerification attestation whose
 *      normalizedSha256 matches sha256(normalizeVerbatim(verbatimQuote)).
 *   3. Every "LATTICE_SUMMARY" MUST have verifiedVerbatim === false and NO verbatimVerification
 *      attestation, forbidding quotation-mark or "Verified excerpt" presentation.
 *   4. Optional --cache-dir <dir> re-verifies EVERY "VERIFIED_EXCERPT" live as a literal
 *      contiguous normalized substring of the exact extracted PDF page in <dir>.
 *   5. Blocks regression of audited forensic misstatements (Sona ~Rs 1,000 Cr / 1004 inference,
 *      MTAR unverified ~70% AI data-centre fuel-cell claim, wrong-issuer Chambal Breweries PDF,
 *      and generic stock-quote URLs).
 *   6. Optional --check-ui verifies CitationReaderDialog.tsx gates quotation marks and
 *      "Verified" badges strictly behind isVerbatimVerified / VERIFIED_EXCERPT.
 *
 * Usage:
 *   node scripts/verify-citations.mjs
 *   node scripts/verify-citations.mjs --dataset path/to/dataset.json --cache-dir path/to/pdf_cache_clean
 *   node scripts/verify-citations.mjs --dataset path/to/dataset.json --check-ui
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ALLOWED_MODES = new Set(["VERIFIED_EXCERPT", "LATTICE_SUMMARY"]);
const FORBIDDEN_URL_PATTERNS = [
  /\/get-quote\/equity/i,
  /\/get-quotes/i,
  /stock-share-price/i,
  /vertexaisearch\.cloud\.google\.com/i,
  /AttachLive\//i, // Ephemeral BSE AttachLive URLs must be normalized to permanent AttachHis/
  /1df3bfe9-a8fe-4abb-9630-9792d252dc0c\.pdf/i, // Wrong-issuer Chambal Breweries filing previously linked to TITAGARH
];

const FORBIDDEN_DATASET_REGRESSIONS = [
  {
    id: "no-sona-inferred-1000cr",
    pattern: /~?\s*(?:Rs\.?|₹)\s*1,000\s*(?:Cr|crore).*robotics|robotics.*~?\s*(?:Rs\.?|₹)\s*1,000\s*(?:Cr|crore)/i,
    message:
      "Sona Comstar robotics order book is disclosed as ₹9 billion (₹900 crore) across 5 programs on Q2 FY27 Deck Slide 13 — do not infer ~Rs 1,000 Cr from rounded 4% × 25,100.",
  },
  {
    id: "no-sona-1004-key",
    pattern: /"roboticsPhysicalAiOrderBookApproxInrCr"\s*:\s*1004/,
    message:
      "Replace inferred roboticsPhysicalAiOrderBookApproxInrCr: 1004 with disclosed roboticsPhysicalAiOrderBookDisclosedInrCr: 900.",
  },
  {
    id: "no-mtar-unverified-70pct-ai-dc",
    pattern: /(?:~?67[\s–-]70%|~?70%).*(?:Bloom Energy|fuel[\s-]cells?).*(?:AI\s+data[\s-]cent)/i,
    message:
      "MTAR Q2 FY27 presentation does not attribute 70% of revenue to AI data-centre fuel cells (Clean Energy — Fuel Cells, Hydel & Others is 72% of H1 FY27; direct DC hardware is ₹45 Cr first-article SLB orders).",
  },
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

export function normalizeVerbatim(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00a0/g, " ")
    .replace(/[\u20b9₹]/g, "rs ")
    .replace(/\brs\.?\s*/g, "rs ")
    .replace(/[^a-z0-9.%]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sha256Hex(value) {
  return crypto.createHash("sha256").update(String(value), "utf8").digest("hex");
}

function stripFragment(url) {
  return String(url ?? "").split("#")[0];
}

function parsePageAnchor(url) {
  const m = String(url ?? "").match(/#page=(\d+)\b/i);
  return m ? Number(m[1]) : null;
}

function parseArgs(argv) {
  const opts = {
    dataset: path.resolve(process.cwd(), "packages/ontology/data/launch-dataset.json"),
    cacheDir: null,
    checkUi: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dataset" && argv[i + 1]) {
      opts.dataset = path.resolve(argv[++i]);
    } else if (arg === "--cache-dir" && argv[i + 1]) {
      opts.cacheDir = path.resolve(argv[++i]);
    } else if (arg === "--check-ui") {
      opts.checkUi = true;
    } else if (arg === "--json") {
      opts.json = true;
    }
  }
  return opts;
}

function collectCitations(dataset) {
  const collected = [];
  for (const theme of dataset.themeCards ?? dataset.themes ?? []) {
    for (const bucket of ["activeMembers", "exitedOrDivested"]) {
      for (const member of theme[bucket] ?? []) {
        (member.citations ?? []).forEach((cit, idx) => {
          collected.push({
            location: `${theme.themeId}.${bucket}.${member.nseSymbol}.citations[${idx}]`,
            citation: cit,
          });
        });
      }
    }
  }
  for (const bucket of ["crossSectorConnections", "acrossIndustries"]) {
    (dataset[bucket] ?? []).forEach((item, idx) => {
      if (item?.citation) {
        collected.push({
          location: `${bucket}[${idx}].${item.nseSymbol ?? "unknown"}.citation`,
          citation: item.citation,
        });
      }
    });
  }
  return collected;
}

function verifyCachedPageText(cacheDir, baseUrl, pageNumber, quote, docCache) {
  const urlHash = sha256Hex(baseUrl).slice(0, 16);
  if (!docCache.has(urlHash)) {
    const pagesPath = path.join(cacheDir, `${urlHash}.pages.json`);
    if (!fs.existsSync(pagesPath)) {
      docCache.set(urlHash, { ok: false, error: `Cached pages file missing: ${pagesPath}` });
    } else {
      docCache.set(urlHash, JSON.parse(fs.readFileSync(pagesPath, "utf8")));
    }
  }
  const doc = docCache.get(urlHash);
  if (!doc?.ok) {
    return { ok: false, error: doc?.error ?? "Unreadable cached document" };
  }
  const pageObj = (doc.pages ?? []).find((p) => p.page === pageNumber);
  if (!pageObj) {
    return { ok: false, error: `Page ${pageNumber} out of range (1..${doc.pageCount ?? 0})` };
  }
  const qNorm = normalizeVerbatim(quote);
  const pNorm = normalizeVerbatim(pageObj.text);
  if (!pNorm.includes(qNorm)) {
    return {
      ok: false,
      error: `Quote is NOT a verbatim normalized substring of cached page ${pageNumber} of ${baseUrl}`,
    };
  }
  return { ok: true, docSha256: doc.sha256 };
}

function checkUiCitationHonesty(repoRoot) {
  const errors = [];
  const dialogPath = path.join(repoRoot, "apps/web/src/components/CitationReaderDialog.tsx");
  if (!fs.existsSync(dialogPath)) return errors;
  const src = fs.readFileSync(dialogPath, "utf8");
  const usesGate =
    /isVerbatimVerified\s*\(/.test(src) ||
    /citationMode\s*===\s*["']VERIFIED_EXCERPT["']/.test(src);
  if (!usesGate) {
    errors.push(
      `UI guard failed (${path.relative(repoRoot, dialogPath)}): CitationReaderDialog must gate quotation marks and 'Verified' badge on isVerbatimVerified() / citationMode === "VERIFIED_EXCERPT", never unconditionally on verifiedInSource.`
    );
  }
  if (/\{\s*active\.citation\.verifiedInSource\s*&&/.test(src)) {
    errors.push(
      `UI guard failed (${path.relative(repoRoot, dialogPath)}): Found forbidden verifiedInSource-only 'Verified' badge condition; must require VERIFIED_EXCERPT.`
    );
  }
  return errors;
}

export function auditDatasetCitations(datasetPath, options = {}) {
  const rawText = fs.readFileSync(datasetPath, "utf8");
  const dataset = JSON.parse(rawText);
  const errors = [];
  const stats = {
    totalOccurrences: 0,
    uniqueCitations: 0,
    verifiedExcerpts: 0,
    latticeSummaries: 0,
    cacheCheckedExcerpts: 0,
  };

  // Global misstatement regression checks
  for (const reg of FORBIDDEN_DATASET_REGRESSIONS) {
    if (reg.pattern.test(rawText)) {
      errors.push(`[${reg.id}] ${reg.message}`);
    }
  }

  const allEntries = collectCitations(dataset);
  stats.totalOccurrences = allEntries.length;
  if (allEntries.length === 0) {
    errors.push(
      `Fail-closed guard: 0 citations collected from ${datasetPath} (expected dataset.themeCards or dataset.themes with citations).`
    );
  }
  const seenIds = new Set();
  const docCache = new Map();

  for (const { location, citation } of allEntries) {
    const cid = citation?.citationId ?? "<missing>";
    const isFirst = !seenIds.has(cid);
    seenIds.add(cid);

    const mode = citation?.citationMode;
    const verifiedVerbatim = citation?.verifiedVerbatim;
    const quote = String(citation?.verbatimQuote ?? "").trim();
    const url = String(citation?.sourceUrl ?? "").trim();
    const baseUrl = stripFragment(url);
    const linkKind = citation?.sourceLinkKind;

    if (!ALLOWED_MODES.has(mode)) {
      errors.push(
        `${location} (${cid}): missing or invalid citationMode="${mode}" (must be "VERIFIED_EXCERPT" or "LATTICE_SUMMARY").`
      );
      continue;
    }

    if (typeof verifiedVerbatim !== "boolean") {
      errors.push(`${location} (${cid}): verifiedVerbatim must be a strict boolean.`);
    }

    if (!url || !/^https?:\/\//i.test(url)) {
      errors.push(`${location} (${cid}): missing valid HTTP(S) sourceUrl.`);
    } else {
      for (const badRe of FORBIDDEN_URL_PATTERNS) {
        if (badRe.test(url)) {
          errors.push(`${location} (${cid}): forbidden sourceUrl "${url}" matched ${badRe}.`);
        }
      }
    }

    const shortLabel = String(citation?.shortSourceLabel ?? "").trim();
    if (shortLabel.length < 4 || shortLabel.length > 38) {
      errors.push(
        `${location} (${cid}): shortSourceLabel must be 4–38 chars (got "${shortLabel}").`
      );
    }

    if (quote.length < 12) {
      errors.push(`${location} (${cid}): verbatimQuote/summary text must be >= 12 chars.`);
    }

    if (mode === "VERIFIED_EXCERPT") {
      if (isFirst) stats.verifiedExcerpts += 1;

      if (verifiedVerbatim !== true) {
        errors.push(
          `${location} (${cid}): citationMode="VERIFIED_EXCERPT" requires verifiedVerbatim === true.`
        );
      }

      const anchorPage = parsePageAnchor(url);
      if (linkKind === "DIRECT_PDF") {
        if (!anchorPage || anchorPage < 1) {
          errors.push(
            `${location} (${cid}): DIRECT_PDF VERIFIED_EXCERPT must include exact #page=N anchor in sourceUrl ("${url}").`
          );
        }
        if (citation.pageNumber !== anchorPage) {
          errors.push(
            `${location} (${cid}): pageNumber (${citation.pageNumber}) must match URL #page=${anchorPage}.`
          );
        }
      }

      const att = citation?.verbatimVerification;
      if (!att || typeof att !== "object") {
        errors.push(
          `${location} (${cid}): VERIFIED_EXCERPT missing verbatimVerification SHA-256 attestation.`
        );
      } else {
        const expectedHash = sha256Hex(normalizeVerbatim(quote));
        if (att.normalizedSha256 !== expectedHash) {
          errors.push(
            `${location} (${cid}): verbatimVerification.normalizedSha256 mismatch (excerpt was edited without re-verifying against source PDF!).`
          );
        }
        if (att.sourceUrlSha256 !== sha256Hex(baseUrl)) {
          errors.push(
            `${location} (${cid}): verbatimVerification.sourceUrlSha256 does not match base sourceUrl.`
          );
        }
        const method = String(att.method ?? "");
        if (method === "PDFKIT_SHARD_VERIFIED_V1") {
          if (typeof att.shardId !== "string" || !/^shard_\d{2}$/.test(att.shardId)) {
            errors.push(
              `${location} (${cid}): PDFKIT_SHARD_VERIFIED_V1 requires valid shardId (e.g. "shard_01").`
            );
          }
        } else if (!SHA256_RE.test(String(att.sourceDocSha256 ?? ""))) {
          errors.push(
            `${location} (${cid}): verbatimVerification.sourceDocSha256 must be a 64-char hex SHA-256.`
          );
        }
        if (!ISO_DATE_RE.test(String(att.verifiedAt ?? ""))) {
          errors.push(
            `${location} (${cid}): verbatimVerification.verifiedAt must be ISO YYYY-MM-DD.`
          );
        }
        const expectedPage = linkKind === "DIRECT_PDF" ? anchorPage : 1;
        if (att.pageNumber !== expectedPage) {
          errors.push(
            `${location} (${cid}): verbatimVerification.pageNumber (${att.pageNumber}) != expected (${expectedPage}).`
          );
        }

        if (options.cacheDir && method !== "PDFKIT_SHARD_VERIFIED_V1") {
          const live = verifyCachedPageText(
            options.cacheDir,
            baseUrl,
            att.pageNumber,
            quote,
            docCache
          );
          if (!live.ok) {
            errors.push(`${location} (${cid}): LIVE CACHE CHECK FAILED — ${live.error}`);
          } else {
            if (isFirst) stats.cacheCheckedExcerpts += 1;
            if (live.docSha256 && live.docSha256 !== att.sourceDocSha256) {
              errors.push(
                `${location} (${cid}): cached sourceDocSha256 differs from attestation.`
              );
            }
          }
        }
      }
    } else if (mode === "LATTICE_SUMMARY") {
      if (isFirst) stats.latticeSummaries += 1;

      if (verifiedVerbatim !== false) {
        errors.push(
          `${location} (${cid}): LATTICE_SUMMARY MUST have verifiedVerbatim === false (never display as verified quote).`
        );
      }
      if (citation?.verbatimVerification !== null && citation?.verbatimVerification !== undefined) {
        errors.push(
          `${location} (${cid}): LATTICE_SUMMARY must NOT carry a verbatimVerification attestation.`
        );
      }
      if (/^["“].*["”]$/.test(quote)) {
        errors.push(
          `${location} (${cid}): LATTICE_SUMMARY text must not be wrapped in outer quotation marks.`
        );
      }
      const requireSummaryPageAnchor =
        options.requireSummaryPageAnchor ?? (dataset.schemaVersion !== "4.0.0");
      if (requireSummaryPageAnchor && linkKind === "DIRECT_PDF") {
        const anchorPage = parsePageAnchor(url);
        if (!anchorPage || anchorPage < 1) {
          errors.push(
            `${location} (${cid}): DIRECT_PDF LATTICE_SUMMARY should link directly to backing #page=N ("${url}").`
          );
        }
      }
    }
  }

  stats.uniqueCitations = seenIds.size;

  if (options.checkUi) {
    errors.push(...checkUiCitationHonesty(process.cwd()));
  }

  return { ok: errors.length === 0, stats, errors };
}

// CLI execution
const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const opts = parseArgs(process.argv.slice(2));
  const result = auditDatasetCitations(opts.dataset, {
    cacheDir: opts.cacheDir,
    checkUi: opts.checkUi,
  });

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(
      `Citation integrity check PASSED (${result.stats.uniqueCitations} unique / ${result.stats.totalOccurrences} occurrences: ` +
        `${result.stats.verifiedExcerpts} VERIFIED_EXCERPT, ${result.stats.latticeSummaries} LATTICE_SUMMARY` +
        (opts.cacheDir ? `, ${result.stats.cacheCheckedExcerpts} live-verified against PDF cache` : "") +
        `).`
    );
  } else {
    console.error(
      `Citation integrity check FAILED with ${result.errors.length} violation(s) across ${result.stats.uniqueCitations} unique citations:`
    );
    for (const err of result.errors.slice(0, 30)) {
      console.error(`  - ${err}`);
    }
    if (result.errors.length > 30) {
      console.error(`  ... and ${result.errors.length - 30} more violation(s).`);
    }
  }
  process.exit(result.ok ? 0 : 1);
}
