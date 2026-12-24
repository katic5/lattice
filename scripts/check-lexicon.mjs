#!/usr/bin/env node
/**
 * Lattice Neutral Editorial Lexicon Checker
 *
 * Zero-dependency CI & local guard enforcing non-advisory editorial language
 * and variable evidence-driven theme membership across repository text files.
 *
 * Inline opt-out for negative test fixtures or explicit policy quotations:
 *   - Single line: include `lexicon-ignore` on the line
 *   - Block: wrap between `lexicon-ignore-start` and `lexicon-ignore-end`
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const IGNORED_DIRS = new Set([
  ".git",
  "node_modules",
  "__pycache__",
  ".venv",
  "venv",
  "dist",
  "build",
  ".next",
  "out",
  "coverage",
]);

const IGNORED_FILES = new Set([
  "scripts/check-lexicon.mjs",
  "package-lock.json",
]);

const TEXT_EXTENSIONS = new Set([
  ".md",
  ".txt",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".jsx",
  ".json",
  ".py",
  ".yml",
  ".yaml",
  ".html",
  ".css",
  ".sql",
]);

const RULES = [
  {
    id: "no-conviction-language",
    pattern: /\bconviction\b/i,
    message:
      "Avoid advisory/conviction wording; use transparent Evidence Certainty, Financial Materiality, and Commercial Maturity labels.",
  },
  {
    id: "no-gems-language",
    pattern: /\b(hidden\s+gems?|my\s+gems?|save\s+gem)\b/i,
    message:
      "Avoid promotional 'gem' wording; use neutral editorial terms such as Trails, Saved, or Atlas.",
  },
  {
    id: "no-top-pick-language",
    pattern: /\btop\s+picks?\b/i,
    message: "Avoid stock-picking or recommendation wording.",
  },
  {
    id: "no-buy-sell-advisory",
    pattern:
      /\b(strong\s+(buy|sell)|(buy|sell)\s*[/|]\s*(sell|buy|hold)|(buy|sell)\s+(rating|recommendation|recommendations|signal|signals|call|calls|target|targets|alert|alerts))\b/i,
    message: "Avoid buy/sell advisory ratings, signals, or recommendations.",
  },
  {
    id: "no-forced-top-10",
    pattern: /\btop[\s-]?10\b/i,
    message:
      "Avoid arbitrary fixed-count rankings; theme membership must vary strictly with primary disclosure evidence.",
  },
];

function collectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(ROOT, fullPath).split(path.sep).join("/");
    if (entry.isDirectory()) {
      collectFiles(fullPath, out);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(relPath)) continue;
      if (TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        out.push({ fullPath, relPath });
      }
    }
  }
  return out;
}

function scanFile({ fullPath, relPath }) {
  const content = fs.readFileSync(fullPath, "utf8");
  const lines = content.split(/\r?\n/);
  const violations = [];
  let inIgnoreBlock = false;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.includes("lexicon-ignore-start")) {
      inIgnoreBlock = true;
      continue;
    }
    if (line.includes("lexicon-ignore-end")) {
      inIgnoreBlock = false;
      continue;
    }
    if (inIgnoreBlock || line.includes("lexicon-ignore")) {
      continue;
    }

    for (const rule of RULES) {
      const match = line.match(rule.pattern);
      if (match) {
        violations.push({
          file: relPath,
          line: i + 1,
          ruleId: rule.id,
          matched: match[0],
          message: rule.message,
        });
      }
    }
  }

  return violations;
}

const files = collectFiles(ROOT);
const allViolations = [];
for (const file of files) {
  allViolations.push(...scanFile(file));
}

if (allViolations.length > 0) {
  console.error(`Lexicon check failed with ${allViolations.length} violation(s):`);
  for (const v of allViolations) {
    console.error(`  ${v.file}:${v.line} [${v.ruleId}] matched "${v.matched}" — ${v.message}`);
  }
  process.exit(1);
}

console.log(`Lexicon check passed (${files.length} files scanned, 0 violations).`);
