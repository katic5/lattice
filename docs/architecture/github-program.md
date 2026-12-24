# Lattice — GitHub Repository, Project v2 & Execution Program Blueprint (v4)

> **Scope Version:** v4 (Final — Synced 1:1 with `#51`–`#61`)
> **Synced Contracts:** Founder Decisions (`#55`), `@repo-engineer` Phase 1 (`#57`), `@nse-mcp-researcher` live MCP probe (`#58`), `@palette-researcher` *Alabaster & Mineral Atelier* (`#59`), `@abb-forensics` ABB Mar 1, 2026 forensic audit & 6-company verified Robotics roster (`#61`).
> **Execution Boundary:** Owned exclusively by `@github-pm` (blueprint & idempotent seeding scripts). Live workspace git initialization, private repo creation, and script execution are performed by `@repo-engineer` (`#51`).

---

## 1. Verified Local Environment & Locked Founder Decisions

### 1.1 Verified Local Mac Toolchain (Zero Paid Cloud / Zero Docker Required)
| Component | Verified Local State | Architectural Impact |
| :--- | :--- | :--- |
| **Hardware** | Apple Silicon (`arm64`), `16 GB RAM` | Supports local Python parsing, local SQLite 3.54 indexing, and local Stage 1 PWA dev at `$0/mo` |
| **Node.js & npm** | `node v26.15.1`, `npm 11.21.3` (`pnpm`/`bun` NOT installed) | Use native **`npm` workspaces**, built-in `node:test`, native `fetch`, built-in `node:sqlite` |
| **Python** | `python3 3.9.6` (`uv`/`poetry` NOT installed) | Core `services/classifier` runs on **Python 3.9+ stdlib** (`unittest`, `sqlite3`, `dataclasses`, `json`) out of the box; M1 ingestion adds open-source Apache-2.0 `pypdfium2` / MIT `Docling` / `Arelle` in a local `.venv` |
| **Database** | `sqlite3 3.54.0` (`docker`/`psql` NOT installed) | Local **SQLite 3.54** (`FTS5` full-text search + JSON + Recursive CTEs) compiled into static JSON / SQLite snapshots (`$0/mo`!) |
| **macOS Shell & JSON** | `GNU bash 3.2.57`, `/usr/bin/jq 1.7.1`, BSD `date` | Seeding scripts engineered & syntax-verified (`bash -n`) specifically for macOS Bash 3.2 |
| **Git & GitHub CLI** | `git 2.54.0` (`init.defaultBranch=main`), `gh 2.108.0` (`katic5`, ID `26967116`, HTTPS) | `user.name`/`user.email` configured repo-locally by `@repo-engineer` (`Karthik Singh` / `26967116+katic5@users.noreply.github.com`) |
| **GitHub OAuth Scopes** | `'gist'`, `'read:org'`, `'repo'`, `'workflow'` (**missing `project`**) | Split automation into **Phase A (`scripts/seed-github.sh` — runs immediately with `repo` scope)** and **Phase B (`scripts/setup-project-v2.sh` — runs after one-time `gh auth refresh -h github.com -s project`)** so repo + issue seeding NEVER blocks on interactive OAuth! |

### 1.2 Locked Founder Product & Engineering Decisions
| # | Decision Area | Locked Direction |
| :---: | :--- | :--- |
| **1** | **Repository & Visibility** | **Private** GitHub repository `katic5/lattice`, proprietary personal project (`UNLICENSED`), zero commercial lock-in. |
| **2** | **Client Scope** | **Stage 1 ONLY (`apps/web`)**: Light-first, mobile-first installable PWA deployed on free static/hobby hosting (local / Vercel Hobby / Cloudflare Pages). Native mobile app deferred indefinitely. In M0, `apps/web` stays a clean documented workspace stub (wireframes first — no website built in M0). |
| **3** | **Infrastructure Cost** | **`$0/mo` Personal Local-First Stack**: Native `npm` workspaces, Python 3 local scripts, local SQLite 3.54, open-source parsing (`pypdfium2`/`Docling`/`Arelle`), static JSON/SQLite snapshots. Zero mandatory paid cloud services. |
| **4** | **Market Universe & Themes** | **India NSE 500 (NIFTY 500)** in `₹` INR across **30 Launch Themes spanning all 16 User Theme Archetypes** (keeping `country_iso2`/`native_currency` nullable for optional future expansion). |
| **5** | **Visual Identity** | **Light-First *Alabaster & Mineral Atelier*** (`#59`): `#F7F4EE` Warm Alabaster Washi canvas, `#FDFCF9` Soft Ivory cards, `#F0EBE1` Soft Linen citation inset, `#1C1F24` Sumi Ink (`16.11:1 AAA`), `#1E4466` Deep Prussian Indigo signature accent, `Newsreader` + `Inter` (`tabular-nums`), 6 mineral/botanical pastel families (`F1`–`F6`, all `≥8.10:1 AAA`) across all 16 archetypes, quiet `#5A606A` secondary `₹` prices, and Editorial Split-Frame Folio Cards (natural daylight photography, zero dark scrims). |
| **6** | **3-Axis Classification** | Strictly separate **(1) Evidence Certainty**, **(2) Financial Materiality**, and **(3) Commercial Maturity** — NEVER collapsed into an opaque composite score. Every heuristic/threshold tagged `HYPOTHESIS_UNVALIDATED` until verified against real primary disclosures and independent human review (zero false precision). |
| **7** | **Variable Theme Membership** | Underlying primary-source evidence determines roster size (e.g., **6 verified active NIFTY 500 companies** in Robotics: `SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`, plus **1 archived exit**: `ABB`), grouped transparently by Commercial Maturity & Financial Materiality. |
| **8** | **Credibility Gate #0** | **ABB India March 1, 2026 Robotics Divestiture (`test_abb_march_2026.py`, `#61`)**: Board Jan 26, 2026 → Postal Ballot Feb 27, 2026 → BTA slump sale effective **Mar 1, 2026** (`₹1,568.20 Cr` to `ABB Robotics India Pvt. Ltd.`, Ind AS 105 Discontinued Operations). Real-world **April 9, 2026 CY25 AR (39 days post-exit)** publication-lag trap defeated by `fiscal_period_end_date <= event_effective_date`; `B&R` excluded as unlisted fellow subsidiary (`eta_own=0.00`). ABB retained in Electrification / Motion / Automation / MV-LV Grid themes. |
| **9** | **Free EOD Data & Official NSE MCP** | Replaceable `MarketDataProvider` port (`services/market-data`, `#58`) targeting live **`nse-bhavcopy-redis-mcp v1.0.0`** (`https://mcp.nseindia.in/bhavcopy/cm/mcp`, open Streamable HTTP, 25 tools, `7,202` symbols, `get_bulk_quote` [10 sequential calls w/ 1s delay = NIFTY 500], `get_cache_status` health check, `get_corporate_actions` split guard on `|dayChangePct|>15%`, NEVER calling `force_gc`). Browser CORS restricted to `*.nseindia.*` → local 1×/day sync after 18:30 IST into SQLite `eod_quotes` → `quotes-latest.json` (`~35 KB gz`, `$0/mo`) + UDiFF Bhavcopy CSV fallback + `ind_nifty500list.csv` ISIN master. Fail-closed `CommercialLicenseRequiredError` on `LATTICE_DEPLOYMENT_MODE` or `LATTICE_ENV === 'commercial'`, and **zero AI/ML training or scoring on NSE MCP data** per NSE Dec 2026 Terms. |
| **10** | **Editorial Neutrality & Navigation** | Calm, factual, primary-source framing prioritizing curiosity, comprehension, and independent reasoning. Secondary muted stock prices; zero candlestick charts; calm 3-tab mobile navigation (`Atlas · Search · Trails` / `Saved`); automated `lexicon-guard` blocking directional trade recommendations or hype vocabulary across all code, ontology, and copy; Archetype #13 (**Transition Watch**) uses balanced dual disclosures (Legacy Exposure + Management Pivot). |

---

## 2. Private Repository Blueprint (`katic5/lattice`)

### 2.1 Repository Metadata
- **Canonical Slug:** `katic5/lattice` (`--private`)
- **Description:** `Personal light-first mobile PWA mapping Indian NSE 500 businesses across 16 real-economy theme archetypes, value chains, and verifiable primary-source corporate filings.`
- **Settings:** Issues `enabled`, Projects `enabled`, Wiki `disabled` (all specs versioned in `docs/`).

### 2.2 Local-First Monorepo Directory Tree (1:1 Parity with `#51`–`#54`)

```text
lattice/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── feature.yml                   # Structured engineering task
│   │   ├── forensic-case.yml             # Corporate action / divestiture / misclassification audit case
│   │   ├── data-source.yml               # Filing extractor or replaceable MarketDataProvider adapter task
│   │   └── bug.yml                       # Bug report with citation/classification reproduction steps
│   ├── PULL_REQUEST_TEMPLATE.md          # Includes neutrality lexicon, 3-axis & SEBI non-advisory checklist
│   └── workflows/
│       └── ci.yml                        # Runs `npm test` + `python3 -m unittest` + Neutrality Lexicon Guard
├── apps/
│   └── web/                              # Stage 1 Light-First Mobile PWA (M0 documented stub -> M3 implementation)
│       ├── package.json
│       └── README.md
├── packages/
│   ├── tokens/                           # Light-first editorial palette, 16-archetype pastel tokens & WCAG AAA/AA tests
│   │   ├── src/{colors.css,tokens.mjs,tokens.d.ts}
│   │   └── test/contrast.test.mjs
│   ├── contracts/                        # 3-Axis schema, variable ThemeCard, max-2 Citation, MarketDataProvider port & Lexicon Guard
│   │   ├── src/{classification.mjs,classification.d.ts,lexicon-guard.mjs}
│   │   └── test/contracts.test.mjs
│   └── ontology/                         # 16 Archetypes, 30 NIFTY 500 themes, ABB-corrected verified seed dataset & integrity tests
│       ├── data/{archetypes.json,themes.json,robotics-verified-seed.json}
│       ├── src/index.mjs
│       └── test/ontology.test.mjs
├── services/
│   ├── classifier/                       # Python 3.9+ stdlib 3-Axis engine, epoch divestiture break, anti-inversion gates & SQLite exporter
│   │   ├── src/{models.py,engine.py,sqlite_store.py}
│   │   └── tests/{test_abb_march_2026.py,test_invariants.py}
│   ├── market-data/                      # Replaceable MarketDataProvider port + Official NSE MCP + UDiFF Bhavcopy CSV + commercial guard
│   │   ├── src/{port.mjs,port.d.ts,registry.mjs}
│   │   ├── src/adapters/{nse-mcp-bhavcopy.mjs,nse-bhavcopy-csv.mjs,fixture-provider.mjs,commercial-stub.mjs}
│   │   └── test/market-data.test.mjs
│   └── ingestion/                        # M1 local Python BSE/NSE Single Filing System + CRISIL/ICRA + pypdfium2/Docling/Arelle parser
├── assets/
│   └── themes/                           # Light-first editorial theme photography/artwork + local WebP/AVIF asset manifest
├── docs/
│   ├── architecture/                     # System, data pipeline, 3-axis classification, adversarial audit & ontology specs
│   ├── research/                         # ABB Mar 2026 forensic audit, Official NSE MCP protocol/ToS report & editorial palette study
│   ├── ux/                               # Light-first mobile UX spec, visual direction & wireframe component map
│   └── wireframes/                       # 5 light-first mobile architectural wireframe sketches (`wireframe_01`..`05.png`)
├── evals/
│   └── review-set/                       # Independently human-reviewed NSE 500 disclosure examples & forensic regression fixtures
├── scripts/
│   ├── check-lexicon.mjs                 # Repo-wide Neutrality Lexicon Guard (`npm run lint:lexicon`)
│   ├── seed-github.sh                    # Phase A (runs immediately with `repo` scope): labels, milestones & 25 issues
│   └── setup-project-v2.sh               # Phase B (runs after `gh auth refresh -h github.com -s project`): Project v2 board & fields
├── package.json                          # Native `npm` workspaces (`packages/*`, `services/market-data`, `apps/web`)
├── DISCLAIMER.md                         # SEBI RA educational/non-advisory notice + NSE MCP non-commercial / no-AI-training terms
├── CONTRIBUTING.md                       # Branching, testing, forensic verification & neutrality rules
├── .gitignore                            # Node, Python `.venv`, SQLite scratch DBs, raw filing PDFs, macOS
└── README.md                             # Product vision, 3-axis model, ABB Test #0, light-first visuals, local run commands & roadmap
```

### 2.3 `README.md` Blueprint Structure
1. **Editorial Thesis:** *Lattice — A personal, light-first mobile PWA for understanding Indian NSE 500 listed businesses across 16 real-economy theme archetypes, value chains, and verifiable primary corporate filings.*
2. **Core Design Principles:**
   - **3 Distinct Transparent Axes** (*Evidence Certainty*, *Financial Materiality*, *Commercial Maturity*) with explicit `HYPOTHESIS_UNVALIDATED` disclosure until empirically verified on real filings.
   - **Variable Evidence-Driven Theme Rosters** (no forced stock count; active companies grouped transparently with an explicit `exited_or_divested` audit trail).
   - **In-Context Max-2 Verifiable Citations** (non-padding; dynamic per-theme explanation anchored to BSE/NSE Annual Reports, Quarterly Presentations, and Reg-30 Concall Transcripts).
   - **Curiosity First, Prices Secondary** (quiet muted daily EOD reference prices via replaceable `MarketDataProvider`; zero candlestick charts or directional trade language).
   - **Canonical Credibility Gate (`test_abb_march_2026.py`)** proving epoch-aware corporate-action handling against ABB India's March 2026 Robotics divestiture.
3. **Wireframes & Light-First Visual Direction:** Embedded links to `docs/wireframes/wireframe_01..05.png` and `assets/themes/`.
4. **Local Quickstart (`$0/mo`):** `npm test` + `python3 -m unittest discover -s services/classifier/tests -v`.
5. **Legal & Data Licensing Boundary:** Prominent link to `DISCLAIMER.md` (SEBI RA educational boundary + Official NSE MCP non-commercial & no-AI-training terms + commercial swap checklist).

---

## 3. GitHub Labels Taxonomy (15 Labels)

All 15 labels use verified 6-character hex codes compatible with idempotent `gh label create --force`.

### 3.1 Area Labels (`area:*`)
| Label | Color | Description |
| :--- | :---: | :--- |
| `area:ontology` | `7057FF` | 6-axis economic ontology, 16 theme archetypes, 30 NIFTY 500 themes & value-chain graph |
| `area:data-pipeline` | `0E8A16` | Local BSE/NSE filings, CRISIL/ICRA, pypdfium2/Docling/Arelle parsing, quote anchoring & NSE MCP EOD |
| `area:classification` | `D93F0B` | 3-axis classification engine, epoch divestiture breaks, anti-inversion gates & max-2 citations |
| `area:ux-pwa` | `1D76DB` | Stage 1 Light-First Mobile PWA (`apps/web`), Home, Search, Variable Cards, Citation Drawer & Trails |
| `area:assets` | `FBCA04` | Light-first editorial theme artwork, warm-paper palette tokens, WCAG AAA/AA contrast & WebP/AVIF |
| `area:infra` | `5319E7` | Native npm workspaces, local SQLite 3.54, GitHub CI, neutrality linter & zero-cost deployment |

### 3.2 Priority Labels (`priority:*`)
| Label | Color | Description |
| :--- | :---: | :--- |
| `priority:P0-critical` | `B60205` | Credibility invariant (e.g. ABB divestiture gate), SEBI/MCP compliance, or milestone blocker |
| `priority:P1-high` | `D93F0B` | Core milestone deliverable on the critical path |
| `priority:P2-medium` | `FBCA04` | Important enhancement or secondary deliverable |
| `priority:P3-low` | `C5DEF5` | Polish or post-Beta commercial-readiness preparation |

### 3.3 Type Labels (`type:*`)
| Label | Color | Description |
| :--- | :---: | :--- |
| `type:epic` | `3E4B9E` | Multi-issue milestone umbrella tracking an end-to-end capability |
| `type:feature` | `0075CA` | Core engineering implementation or user-facing PWA capability |
| `type:research` | `D4C5F9` | Forensic corporate-action audit, NSE MCP protocol check, or editorial design study |
| `type:eval` | `006B75` | Human-reviewed disclosure verification, empirical hypothesis testing & forensic regression tests |
| `type:compliance` | `E99695` | SEBI non-advisory boundary, Neutrality Lexicon Guard, NSE MCP ToS & commercial license swap |

---

## 4. Phased Execution Milestones (M0 – M4 | `$0/mo` Personal Local-First India NSE 500)

> **Empirical Humility Rule:** All milestone exit criteria rely on **observable, independently verifiable engineering tests and human disclosure reviews** — never on unvalidated synthetic benchmark thresholds or premature accuracy claims.

| Milestone | Timeline | Focus | Verifiable Exit Criteria & Gates |
| :--- | :--- | :--- | :--- |
| **M0: Private Repo, 3-Axis Core Packages, ABB Test #0 & Replaceable NSE MCP** | **Week 1 (In Progress)** | Private `katic5/lattice`, executable Node 26 + Python 3.9 foundation, light-first palette tokens, ABB Mar 2026 forensic test & NSE MCP adapter | • Private repo `katic5/lattice` live on GitHub with green `.github/workflows/ci.yml` (`npm test` + `python3 -m unittest`)<br>• `packages/tokens` passes executable WCAG 2.1 contrast tests (`≥7:1` AAA primary ink, `≥4.5:1` AA pastel badges)<br>• `packages/contracts` & `packages/ontology` pass 3-axis validation, variable-membership checks, max-2 citation constraints, zero-banned-vocabulary lexicon audit, and post-ABB March 2026 verified seed checks<br>• `services/classifier` passes **Canonical Test Case #0 (`test_abb_march_2026.py`)** proving ABB India is excluded from active Robotics while retained in Electrification/Motion/Grid, plus SQLite 3.54 FTS5/CTE round-trip tests<br>• `services/market-data` passes replaceable `MarketDataProvider` hot-swap tests, NSE UDiFF CSV parsing, Official NSE MCP JSON-RPC tests, and `CommercialLicenseRequiredError` enforcement<br>• All light-first wireframes (`5`), light-first theme artworks (`4`), forensic/MCP/palette research docs, and specs committed; `apps/web` stays a clean stub (zero premature website code) |
| **M1: Local India Filing Ingestion & 50-Stock Human-Reviewed Disclosure Set** | **Weeks 2–3** | `$0/mo` local Python BSE/NSE Single Filing + CRISIL/ICRA ingestion, `pypdfium2`/`Docling`/`Arelle` parsing, verbatim anchoring & human-reviewed ground truth | • ≥50 NSE 500 companies ingested locally from BSE/NSE Single Filing System (ARs, Q-PPTs, SEBI Reg-30 Concalls & Material Events, Ind-AS XBRL, BRSR, Form AOC-1) + CRISIL/ICRA with immutable SHA-256 local archive<br>• Clean-room open-source local parser (Apache-2.0 `pypdfium2` + MIT `Docling` + `Arelle` XBRL) preserves `fiscal_period_end_date`, `event_effective_date`, speaker diarization & `table_scope` (`COMPANY_ACTUAL` vs `INDUSTRY_TAM`)<br>• Zero-hallucination persistence gate achieves **100% verbatim substring & numeric-token verification** + local cropped WebP page proofs + official BSE/NSE `#page=N` links<br>• **50-Stock Independent Human-Reviewed Disclosure Set** assembled with real 3-axis labels (Evidence Certainty, Financial Materiality, Commercial Maturity), verified max-2 citations, and corporate-action / divestiture edge cases |
| **M2: Empirical Validation of 3-Axis Classifier, Variable Rosters & All 16 Archetypes** | **Weeks 4–6** | Empirically test & calibrate every `HYPOTHESIS_UNVALIDATED` rule on real disclosures; add Transition Watch, Macro/Commodity & Financial-DNA classifiers | • Every `HYPOTHESIS_UNVALIDATED` rule in `services/classifier` tested empirically against the 50-stock human-reviewed set; error analysis report documents real failure modes, rule updates, and verified agreement rates (replacing assumptions with measured evidence)<br>• All corporate-action & anti-inversion regression tests pass (ABB March 2026 divestiture, fellow-subsidiary exclusion e.g. `HONAUT`/Intelligrated, customer-vs-supplier inversion, RPA exclusion, MD&A macro-boilerplate suppression, copy-paste deduplication)<br>• Archetype #13 (**Transition Watch**) produces balanced dual-sided citations (`Legacy Exposure` + `Management Pivot`) with 100% Neutrality Lexicon Guard pass<br>• Archetypes #4/#11 (**Macro & Commodity Exposure**) use audited Ind-AS 107 Para 40 FX/Rate/Commodity disclosures; Archetype #16 (**Financial Characteristics**) validates Negative Working Capital with MCA Schedule III overdue-payable / CARO 2020 distress guards & Pricing Power<br>• Non-padding Max-2 Citation Selector + Single-Citation Atomic Faithfulness verifier validated on real filings across variable-size theme rosters (3-company narrow themes through 20-company broad themes) |
| **M3: Stage 1 Light-First Mobile PWA MVP (15 Themes)** | **Weeks 7–10** | Build `apps/web` Stage 1 Light-First Mobile PWA consuming local SQLite / static JSON snapshots + secondary EOD quotes (`$0/mo` deployment) | • Light-first editorial PWA (`apps/web`) verified at `390×844` using `packages/tokens` warm whites, subtle pastels, deep ink typography, quiet secondary `₹` EOD prices, zero candlestick charts, and calm 3-tab dock (`Atlas · Search · Trails`)<br>• Home ("Economy Atlas") ships with `[ All | Large | Mid | Small ]` NSE 500 cap-tier filter, `All 16 ▾` Archetype sheet, light-first framed theme cards, and "Continue Your Trail" strip<br>• Variable-Membership Theme Cards group companies clearly by Commercial Maturity & Financial Materiality (plus subtle collapsed "Exited / Divested" disclosure note where applicable, e.g., ABB India in Robotics)<br>• Full-width Inline Max-2 Citation Drawer proves dynamic context swap across themes (e.g., Sona Comstar's distinct 3-axis profile & citations in Robotics vs EV Components vs China+1) with highlighted page crop modal & BSE/NSE `#page=N` deep-link<br>• Vertical Causal Value-Chain Flow Ladder, Reversible Breadcrumb Trail, Smart Search (with Working Capital clarity toggle), Company Economic Profile, and 15 light-first editorial theme card artworks (`<60 KB` AVIF/WebP) pass E2E mobile tests on free static/hobby hosting |
| **M4: Full NIFTY 500 (500 Stocks × 30 Themes), Automated Local Sync & Personal Beta** | **Weeks 11–14** | Scale local pipeline & remaining 15 light-first artworks to all 500 NSE 500 companies × 30 themes (16 archetypes), automate EOD/Reg-30 sync & launch Personal Beta | • Local ingestion, 3-axis classification, and remaining 15 light-first theme assets cover **all 500 NIFTY 500 companies across 30 themes (100% of 16 Archetypes)** compiled into SQLite 3.54 / static snapshots at **`$0/mo`** recurring infra cost<br>• Automated daily post-close EOD quote sync (`10` batched `get_bulk_quote` calls via Official NSE MCP after 18:30 IST, with UDiFF Bhavcopy CSV fallback) strictly isolated from ML/classification pipelines (`no-AI-training` invariant enforced in CI)<br>• Scheduled local BSE/NSE Reg-30 corporate-action watcher flags divestitures, demergers, and M&A events before stale Annual Reports can misclassify a company<br>• Stratified human review across the 500-company universe + lightweight "Flag Citation / Report Corporate Action" review workflow + Personal Beta live, alongside a completed **Commercial-Readiness License Swap Checklist** (`MarketDataProvider` commercial upgrade + SEBI legal review) |

---

## 5. Detailed Initial Backlog — 25 Scoped GitHub Issues (5 Epics + 20 Execution Issues)

> **Synchronization Note:** Every title below matches `scripts/seed-github.sh` byte-for-byte. All M0 foundation issues (`I01`–`I07`) map 1:1 to the real local packages and test suites being initialized by `@repo-engineer`, `@ontology-coder`, `@classifier-coder`, and `@nse-mcp-coder`.

---

### Milestone M0: Repo, 3-Axis Core Packages, ABB Test #0 & NSE MCP (Week 1)

#### I01 — `[EPIC] M0: Private Repo, 3-Axis Core Packages, Canonical ABB Test #0 & Replaceable NSE MCP`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Labels:** `type:epic`, `area:infra`, `priority:P0-critical`
- **Workstream:** `Infra & Compliance` | **Validation:** `Forensic Verified` | **Effort:** `M` | **Blocked by:** None
- **Acceptance Criteria:**
  - [ ] All M0 child issues (`I02`–`I07`) completed with 100% passing CI (`npm test` + `python3 -m unittest`).
  - [ ] Private repository `katic5/lattice` live with verified docs, 5 light-first wireframes, 4 light-first theme artworks, and seeded backlog.

#### I02 — `Initialize private repo katic5/lattice, native npm workspaces, CI workflows & M0 documentation`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:feature`, `area:infra`, `priority:P0-critical`
- **Workstream:** `Infra & Compliance` | **Validation:** `N/A` | **Effort:** `S` | **Blocked by:** None
- **Acceptance Criteria:**
  - [ ] Initialize git (`main`) in `/Users/katic/Documents/Projects/Lattice` with root `package.json` (native `npm` workspaces: `packages/*`, `services/market-data`, `apps/web`), `.gitignore`, `CONTRIBUTING.md`, issue/PR templates, and `.github/workflows/ci.yml`.
  - [ ] Keep `apps/web/` as a clean documented Stage-1 PWA workspace stub (NO premature website build).
  - [ ] Commit final architecture, forensic, MCP, palette, UX specs under `docs/`, 5 light-first wireframe PNGs under `docs/wireframes/`, and 4 light-first theme artworks under `assets/themes/`, then push to private `katic5/lattice`.

#### I03 — `Enforce SEBI non-advisory guardrails, executable Neutrality Lexicon Guard & NSE MCP licensing terms`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:compliance`, `area:infra`, `priority:P0-critical`
- **Workstream:** `Infra & Compliance` | **Validation:** `Forensic Verified` | **Effort:** `S` | **Blocked by:** `I02`
- **Acceptance Criteria:**
  - [ ] Author `DISCLAIMER.md` covering SEBI RA educational/non-advisory boundaries (zero directional trade calls, zero broker affiliate links) and Official NSE MCP Terms of Use (personal non-commercial display only; strictly zero AI/ML model training on NSE MCP data).
  - [ ] Implement executable `packages/contracts/src/lexicon-guard.mjs` and repo-wide `scripts/check-lexicon.mjs` (`npm run lint:lexicon`) rejecting banned advisory/hype phrases across ontology, theses, docs, and UI strings in CI.
  - [ ] Verify zero AGPL dependencies across Node and Python workspaces.

#### I04 — `Build packages/tokens with light-first editorial color palette, 16-archetype pastels & WCAG contrast tests`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:feature`, `area:assets`, `priority:P0-critical`
- **Workstream:** `Visual Assets` | **Validation:** `Forensic Verified` | **Effort:** `S` | **Blocked by:** `I02`
- **Acceptance Criteria:**
  - [ ] Implement `packages/tokens/src/colors.css`, `tokens.mjs`, and `tokens.d.ts` from `@palette-researcher` (`#59` *Alabaster & Mineral Atelier*: `#F7F4EE` canvas, `#FDFCF9` card, `#F0EBE1` inset, `#1C1F24` Sumi Ink, `#1E4466` Deep Prussian Indigo, 6 mineral/botanical pastel families `F1`–`F6` across 16 archetypes, 3-axis status pills, and quiet `#5A606A` secondary price ink).
  - [ ] Pass executable `packages/tokens/test/contrast.test.mjs` (`node --test`) verifying all 90 contrast pairs (`≥7:1` AAA primary ink & pastel families `≥8.10:1`, `≥4.5:1` AA secondary labels).

#### I05 — `Build packages/contracts & packages/ontology with 3-axis schema, 16 archetypes & ABB-corrected NIFTY 500 seed`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:feature`, `area:ontology`, `priority:P0-critical`
- **Workstream:** `Ontology & Research` | **Validation:** `Forensic Verified` | **Effort:** `M` | **Blocked by:** `I02`, `I03`
- **Acceptance Criteria:**
  - [ ] Implement strict 3-axis contracts (`evidenceCertainty`, `financialMateriality`, `commercialMaturity` — no opaque composite score), `hypothesisTag` metadata, variable-length `ThemeCard` schema, max-2 `Citation` schema, and `MarketDataProvider` port in `packages/contracts`.
  - [ ] Author `packages/ontology/data/{archetypes.json,themes.json,robotics-verified-seed.json}` covering all 16 archetypes, 30 NIFTY 500 themes, value-chain edges, verified **6 active Robotics companies (`SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`)**, **`ABB` recorded as `DIVESTED_EXITED` on Mar 1, 2026** (retained in Electrification/Motion/Automation/MV-LV Grid), **`ENRIN`** added to HV Transformers, and Sona Comstar's honest 3-axis shift across themes (`Pilot / MoU` in Robotics vs `At Scale` in EV Components & Railway Modernisation).
  - [ ] Pass `node --test` proving referential integrity, zero banned lexicon strings across all ontology files, variable membership (3 and 20 companies both valid), and ABB India excluded from active Robotics.

#### I06 — `Build Python 3-axis classification engine, Canonical ABB March 2026 Divestiture Test & SQLite 3.54 store`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:feature`, `area:classification`, `priority:P0-critical`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Forensic Verified` | **Effort:** `M` | **Blocked by:** `I02`, `I05`
- **Acceptance Criteria:**
  - [ ] Implement Python 3.9+ stdlib `services/classifier/src/{models.py,engine.py,sqlite_store.py}` with strict 3-axis dataclasses, `HYPOTHESIS_UNVALIDATED` metadata, epoch-aware divestiture break (`fiscal_period_end_date <= exit_effective_date`), anti-inversion/fellow-sub/RPA/boilerplate gates, non-padding max-2 citation selector, and local SQLite 3.54 FTS5 + Recursive CTE exporter.
  - [ ] Pass `python3 -m unittest discover -s services/classifier/tests -v` including **Canonical Test Case #0 (`test_abb_march_2026.py`)** proving ABB India's **April 9, 2026 CY25 AR** (`fiscal_period_end_date = 2025-12-31`) cannot resurrect ABB into Robotics after its **Mar 1, 2026** slump sale (`₹1,568.20 Cr`, Ind AS 105) while preserving its retained themes & excluding unlisted fellow-sub `B&R`, plus Sona Comstar multi-card, `HONAUT`/`SCHAEFFLER` parent/fellow-sub exclusion, `KAYNES` factory-user exclusion, variable roster, neutrality, and SQLite round-trip tests.

#### I07 — `Build replaceable services/market-data with Official NSE MCP Bhavcopy adapter, UDiFF CSV fallback & commercial guard`
- **Milestone:** `M0: Repo, 3-Axis Core & ABB Test` | **Parent:** `I01` | **Labels:** `type:feature`, `area:data-pipeline`, `priority:P0-critical`
- **Workstream:** `Market Data (MCP)` | **Validation:** `Forensic Verified` | **Effort:** `M` | **Blocked by:** `I02`, `I03`
- **Acceptance Criteria:**
  - [ ] Implement `MarketDataProvider` port (`src/port.mjs`), config-driven `src/registry.mjs`, `NseMcpBhavcopyAdapter` (targeting `https://mcp.nseindia.in/bhavcopy/cm/mcp` `nse-bhavcopy-redis-mcp v1.0.0` via `get_bulk_quote` [50/call], `get_cache_status` health check, `get_corporate_actions` split guard on `|dayChangePct|>15%`, NEVER calling `force_gc`, `commercialPermitted: false`), `NsePublicBhavcopyCsvAdapter` (UDiFF EQ series parser + `ind_nifty500list.csv` ISIN master), `FixtureProvider`, and `CommercialStubAdapter`.
  - [ ] Enforce fail-closed `CommercialLicenseRequiredError` when any non-commercial adapter is loaded under `LATTICE_DEPLOYMENT_MODE=commercial` or `LATTICE_ENV=commercial` and ensure local 1×/day post-18:30 IST EOD SQLite/JSON caching (`quotes-latest.json`, `~35 KB gz`).
  - [ ] Pass `services/market-data/test/market-data.test.mjs` (`node --test`).

---

### Milestone M1: Local India Filing Ingestion & 50-Stock Human-Reviewed Disclosure Set (Weeks 2–3)

#### I08 — `[EPIC] M1: Local BSE/NSE Filing Ingestion, Verbatim Anchoring & 50-Stock Human-Reviewed Set`
- **Milestone:** `M1: Local Filings & Review Set` | **Labels:** `type:epic`, `area:data-pipeline`, `priority:P0-critical`
- **Workstream:** `Data & Filings` | **Validation:** `Hypothesis` | **Effort:** `L` | **Blocked by:** `I01`
- **Acceptance Criteria:**
  - [ ] All M1 child issues (`I09`–`I11`) completed on local Apple Silicon at `$0/mo`.
  - [ ] 50 NSE 500 stocks archived, parsed, 100% verbatim-anchored, and independently reviewed for empirical M2 validation.

#### I09 — `Build local BSE/NSE Single Filing System (Reg 30/31/33/34), BRSR XBRL & CRISIL/ICRA fetchers`
- **Milestone:** `M1: Local Filings & Review Set` | **Parent:** `I08` | **Labels:** `type:feature`, `area:data-pipeline`, `priority:P0-critical`
- **Workstream:** `Data & Filings` | **Validation:** `N/A` | **Effort:** `L` | **Blocked by:** `I03`, `I06`
- **Acceptance Criteria:**
  - [ ] Implement polite, rate-limited local Python fetchers in `services/ingestion` pulling BSE/NSE Annual Reports, Quarterly PPTs, SEBI Reg-30 Concall Transcripts & Corporate-Action / Divestiture filings, Ind-AS & BRSR XBRL, Form AOC-1 subsidiary tables, and CRISIL/ICRA rationales.
  - [ ] Store raw filings locally with SHA-256 deduplication and explicit `fiscal_period_end_date` + `event_effective_date` metadata in SQLite 3.54.
  - [ ] Fetch ≥2 primary document types each for 50 representative NSE 500 companies spanning all 16 theme archetypes.

#### I10 — `Implement local pypdfium2/Docling/Arelle parser, 15-class section classifier & verbatim quote/crop anchor`
- **Milestone:** `M1: Local Filings & Review Set` | **Parent:** `I08` | **Labels:** `type:feature`, `area:data-pipeline`, `priority:P0-critical`
- **Workstream:** `Data & Filings` | **Validation:** `Hypothesis` | **Effort:** `L` | **Blocked by:** `I09`
- **Acceptance Criteria:**
  - [ ] Parse Ind-AS/BRSR XBRL (`Arelle`) and PDFs/PPTs/transcripts (Apache-2.0 `pypdfium2` + MIT `Docling`) locally on Apple Silicon without paid APIs.
  - [ ] Implement 15-class `section_type` classifier, Concall Speaker Diarizer (isolating analyst questions from management statements), `is_macro_overview_boilerplate` detector, `subject_is_filing_entity` coreference lock, and Form AOC-1 ownership attribution.
  - [ ] Enforce deterministic 100% verbatim substring + numeric-token verification (`<= 1.05 * consolidated_rev`, `table_scope` lock) and generate cropped local `<150 KB` WebP highlighted page proofs with official BSE/NSE `#page=N` links.

#### I11 — `Assemble 50-stock NSE 500 Independent Human-Reviewed Disclosure Set & Corporate-Action Regression Suite`
- **Milestone:** `M1: Local Filings & Review Set` | **Parent:** `I08` | **Labels:** `type:eval`, `area:classification`, `priority:P0-critical`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Forensic Verified` | **Effort:** `L` | **Blocked by:** `I05`, `I10`
- **Acceptance Criteria:**
  - [ ] Independently review primary filings across 50 NSE 500 companies to record ground-truth 3-axis labels (`Evidence Certainty`, `Financial Materiality`, `Commercial Maturity`) and gold verbatim citations in `evals/review-set/`.
  - [ ] Expand forensic corporate-action regression fixtures beyond ABB India (`test_abb_march_2026.py`) to cover real 2025–2026 cases from `#61`: `SIEMENS`→`ENRIN` HV Grid demerger & Innomotics LV Motors sale (Jun 1, 2026), `SCHAEFFLER` German-parent humanoid boundary (`eta_own=0.00`), `KAYNES` factory-automation user exclusion, `HONAUT` Intelligrated double exclusion, `TATAMOTORS` Brabo wind-down, `MTARTECH` Bloom SOFC data-centre classification, copy-paste boilerplate, and distressed payable stretching.
  - [ ] Build local CLI evaluation script comparing `services/classifier` outputs against the human-reviewed set transparently per axis (no opaque composite score).

---

### Milestone M2: Empirical Validation of 3-Axis Classifier & All 16 Archetypes (Weeks 4–6)

#### I12 — `[EPIC] M2: Empirical 3-Axis Validation, Non-Padding Max-2 Citations & 16-Archetype Coverage`
- **Milestone:** `M2: Empirical 3-Axis Validation` | **Labels:** `type:epic`, `area:classification`, `priority:P0-critical`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Hypothesis` | **Effort:** `XL` | **Blocked by:** `I08`
- **Acceptance Criteria:**
  - [ ] All M2 child issues (`I13`–`I16`) empirically validated against `evals/review-set/` with transparent error analysis and zero unverified claims.
  - [ ] All forensic regression tests, variable-membership invariants, and Neutrality Lexicon Guard checks green in CI.

#### I13 — `Empirically validate & refine 3-axis classification rules & variable roster grouping on 50-stock review set`
- **Milestone:** `M2: Empirical 3-Axis Validation` | **Parent:** `I12` | **Labels:** `type:eval`, `area:classification`, `priority:P0-critical`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Hypothesis` | **Effort:** `L` | **Blocked by:** `I06`, `I11`
- **Acceptance Criteria:**
  - [ ] Evaluate every `HYPOTHESIS_UNVALIDATED` rule across Evidence Certainty, Financial Materiality, and Commercial Maturity against the 50-stock human-reviewed set; promote verified rules to `EMPIRICALLY_VALIDATED` with date/sample-size provenance and revise or prune failing rules.
  - [ ] Implement local open-source hybrid retrieval (SQLite FTS5 + local embeddings/reranker running within 16 GB Apple Silicon RAM) with Facet-Aware Fact-Identity deduplication so paraphrased echoes across PPT/AR/concall cannot inflate evidence certainty.
  - [ ] Verify variable-size theme rosters cleanly group active companies by Commercial Maturity & Financial Materiality and isolate `exited_or_divested` companies without padding or truncation.

#### I14 — `Harden non-padding Max-2 Citation Selector & Single-Citation Atomic Faithfulness Verifier`
- **Milestone:** `M2: Empirical 3-Axis Validation` | **Parent:** `I12` | **Labels:** `type:feature`, `area:classification`, `priority:P0-critical`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Hypothesis` | **Effort:** `M` | **Blocked by:** `I10`, `I13`
- **Acceptance Criteria:**
  - [ ] Enforce non-padding selection of `1` or `2` distinct verified citations per `(company, theme)` maximizing facet & document-type complementarity (never adding a redundant or weak 2nd citation just to hit 2).
  - [ ] Enforce Single-Citation Atomic Claim Verification (every factual/numeric claim in the 1–2 sentence theme explanation must be entailed by a single verbatim citation — blocking cross-citation synthesis errors) plus `lexicon-guard` enforcement.
  - [ ] Empirically audit Sona Comstar and 15+ multi-theme NSE 500 companies to confirm distinct, accurate explanations and citations under each theme card.

#### I15 — `Implement Archetype #16 Financial Characteristics classifiers (Negative WC Anti-Distress & Pricing Power)`
- **Milestone:** `M2: Empirical 3-Axis Validation` | **Parent:** `I12` | **Labels:** `type:feature`, `area:classification`, `priority:P1-high`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Hypothesis` | **Effort:** `M` | **Blocked by:** `I09`, `I13`
- **Acceptance Criteria:**
  - [ ] Extract 5Y Ind-AS financial ratios from XBRL into local SQLite (`payable_normalized_ocf_to_ebitda`, CCC/NWC days, MCA Schedule III `>180d`/MSME overdue payables, CARO 2020 distress flags, gross margin stability, Ind-AS 115 recurring revenue).
  - [ ] Implement separate, transparent rules for `dna_cash_generative_wc` (**Negative Working Capital** with payable-stretching anti-distress filter), `dna_disciplined_wc` (search alias: `"Positive Working Capital"`), and `dna_pricing_power` (combining financial margins with concall price-pass-through disclosures).
  - [ ] Validate empirically against real NIFTY 500 cases in `evals/review-set/` (zero distressed payable-stretchers misclassified as healthy negative working capital).

#### I16 — `Implement Archetype #13 Transition Watch (Dual-Citation) & Archetype #4/#11 Ind-AS 107 Macro/Commodity classifiers`
- **Milestone:** `M2: Empirical 3-Axis Validation` | **Parent:** `I12` | **Labels:** `type:feature`, `area:classification`, `priority:P1-high`
- **Workstream:** `3-Axis Classifier` | **Validation:** `Hypothesis` | **Effort:** `M` | **Blocked by:** `I03`, `I13`, `I14`
- **Acceptance Criteria:**
  - [ ] Implement Archetype #13 (**Transition Watch** / `DISRUPTION_HEADWIND`) classifying filing-backed structural transition exposure with mandatory balanced dual citations (`Legacy Exposure` + `Management Pivot Progress`) and strict `lexicon-guard` compliance (zero directional trade language).
  - [ ] Implement Archetypes #4 (*Macroeconomic*) & #11 (*Commodity Exposure*) fusing audited **Ind-AS 107 Para 40** FX/Rate sensitivity notes, Sec 134(3)(m) Net Forex, and commodity cost disclosures (distinguishing beneficiaries vs headwind producers on crude/copper/gas shifts).
  - [ ] Validate empirically against real NSE 500 examples in `evals/review-set/`.

---

### Milestone M3: Stage 1 Light-First Mobile PWA MVP — 15 Themes (Weeks 7–10)

#### I17 — `[EPIC] M3: Stage 1 Light-First Mobile PWA MVP (Home, Search, 15 Variable Theme Cards & Rabbit-Holes)`
- **Milestone:** `M3: Stage 1 Light-First PWA MVP` | **Labels:** `type:epic`, `area:ux-pwa`, `priority:P0-critical`
- **Workstream:** `Light-First PWA` | **Validation:** `N/A` | **Effort:** `XL` | **Blocked by:** `I12`
- **Acceptance Criteria:**
  - [ ] All M3 child issues (`I18`–`I21`) completed and verified at `390×844` mobile viewport on `$0/mo` static/hobby hosting.
  - [ ] Visual, accessibility, and neutrality audit confirms warm light-first palette, secondary quiet `₹` prices, zero candlestick charts, variable theme membership, max-2 citations, and zero banned vocabulary.

#### I18 — `Build local SQLite-to-Static-JSON Snapshot Compiler & typed PWA data layer ($0/mo serving)`
- **Milestone:** `M3: Stage 1 Light-First PWA MVP` | **Parent:** `I17` | **Labels:** `type:feature`, `area:infra`, `priority:P0-critical`
- **Workstream:** `Infra & Compliance` | **Validation:** `N/A` | **Effort:** `M` | **Blocked by:** `I06`, `I07`, `I14`
- **Acceptance Criteria:**
  - [ ] Compile verified SQLite 3.54 classification tables, value-chain graph edges, and daily secondary EOD quotes (`services/market-data`) into compact, immutable static JSON/SQLite bundles (`<15 KB` gz per theme card) deployable at `$0/mo` (local / Cloudflare Pages / Vercel Hobby).
  - [ ] Preserve clean decoupling between slow filing-derived intelligence snapshots and daily post-close `₹` EOD quote overlays (`quotes-eod.json`), respecting NSE MCP personal-use attribution headers.
  - [ ] Include contract tests verifying `packages/contracts` schemas across every generated artifact.

#### I19 — `Produce & optimize 15 Light-First Editorial Theme Card artworks & local WebP/AVIF pipeline`
- **Milestone:** `M3: Stage 1 Light-First PWA MVP` | **Parent:** `I17` | **Labels:** `type:feature`, `area:assets`, `priority:P1-high`
- **Workstream:** `Visual Assets` | **Validation:** `N/A` | **Effort:** `M` | **Blocked by:** `I04`, `I05`
- **Acceptance Criteria:**
  - [ ] Produce cohesive light-first editorial artwork/photography for the initial 15 NSE 500 themes (extending the 4 verified M0 light-first `4:3` concept PNGs in *Alabaster & Mineral Atelier* north-window daylight on warm travertine/pastel morning skies, luminance `L ∈ [0.32, 0.78]`, zero dark studio voids, zero baked-in text).
  - [ ] Build local Sharp/WebP optimization script generating `<60 KB` responsive AVIF/WebP variants + placeholder manifest with automated WCAG contrast verification.

#### I20 — `Build Stage 1 PWA Home ('Economy Atlas'), 16-Archetype Sheet, 15 Variable Theme Cards & Max-2 Citation Drawer`
- **Milestone:** `M3: Stage 1 Light-First PWA MVP` | **Parent:** `I17` | **Labels:** `type:feature`, `area:ux-pwa`, `priority:P0-critical`
- **Workstream:** `Light-First PWA` | **Validation:** `N/A` | **Effort:** `L` | **Blocked by:** `I04`, `I18`, `I19`
- **Acceptance Criteria:**
  - [ ] Build `apps/web` light-first Home ("Economy Atlas"): `[ All | Large | Mid | Small ]` NSE 500 cap-tier filter, `All 16 ▾` Archetype Bottom Sheet, light-first framed Theme Cards, "Continue Your Trail" strip, calm 3-tab dock (`Atlas · Search · Trails`), and educational footer disclaimer.
  - [ ] Build full-width Variable-Membership Theme Cards grouped cleanly by Commercial Maturity & Financial Materiality (plus calm Transition Watch framing for Archetype #13 and collapsed "Exited / Divested" disclosure row where relevant — e.g., ABB India in Robotics). Rows emphasize company & 3-axis badges while keeping `₹` EOD price & muted day % visually secondary (**zero candlestick charts**).
  - [ ] Build full-width Inline Citation Drawer showing 1–2 sentence theme-specific thesis, explicit 3-axis pills, **strictly ≤2 verified citations** (opening cropped WebP page proof modal + official BSE/NSE `#page=N` link), and Bridge Theme links.

#### I21 — `Build Smart Search (WC Clarity), Vertical Value-Chain Flow Ladder, Reversible Trails & Company Profile`
- **Milestone:** `M3: Stage 1 Light-First PWA MVP` | **Parent:** `I17` | **Labels:** `type:feature`, `area:ux-pwa`, `priority:P1-high`
- **Workstream:** `Light-First PWA` | **Validation:** `N/A` | **Effort:** `L` | **Blocked by:** `I18`, `I20`
- **Acceptance Criteria:**
  - [ ] Build local instant Smart Search (FTS5 / client index) with 16-archetype curiosity prompts, multi-lens tag intersection (`Robotics + Positive Working Capital` with clear 1-line Working Capital Disciplined vs Negative Working Capital toggle), and direct theme/company jump.
  - [ ] Build Vertical Causal Value-Chain Flow Ladder ("Follow the Thread") using physical economic verbs (no spiderweb graph), reversible Breadcrumb Trail persisted in localStorage/IndexedDB, saved trails/reading list, and Company Economic Profile ("Full Business Map") showing all theme memberships & 3-axis disclosures without chart clutter.
  - [ ] Pass mobile `390×844` E2E verification and Lighthouse PWA/accessibility checks (`≥95` Accessibility).

---

### Milestone M4: Full NIFTY 500 (500 Stocks × 30 Themes), Daily Sync & Personal Beta (Weeks 11–14)

#### I22 — `[EPIC] M4: Full NIFTY 500 Coverage (500 Stocks × 30 Themes), Local Delta Sync & Personal Beta`
- **Milestone:** `M4: NIFTY 500 Scale & Personal Beta` | **Labels:** `type:epic`, `area:infra`, `priority:P1-high`
- **Workstream:** `Infra & Compliance` | **Validation:** `Hypothesis` | **Effort:** `XL` | **Blocked by:** `I17`
- **Acceptance Criteria:**
  - [ ] All M4 child issues (`I23`–`I25`) completed within `$0/mo` personal infrastructure baseline.
  - [ ] All 500 NIFTY 500 companies classified across 30 themes (16 archetypes) with automated daily EOD + Reg-30 corporate-action sync and empirical audit complete.

#### I23 — `Scale local ingestion, 3-axis classification & remaining 15 light-first artworks to all 500 NIFTY 500 stocks × 30 themes`
- **Milestone:** `M4: NIFTY 500 Scale & Personal Beta` | **Parent:** `I22` | **Labels:** `type:feature`, `area:data-pipeline`, `priority:P1-high`
- **Workstream:** `Data & Filings` | **Validation:** `Hypothesis` | **Effort:** `XL` | **Blocked by:** `I13`, `I16`, `I19`
- **Acceptance Criteria:**
  - [ ] Run incremental local batch ingestion & 3-axis classification across all **500 NIFTY 500 companies** and **30 Launch Themes (all 16 Archetypes)** into local SQLite 3.54 + static PWA snapshot bundles (`$0/mo` infra).
  - [ ] Produce remaining 15 light-first editorial theme artworks (`16..30`) passing WCAG contrast & `<60 KB` AVIF/WebP checks.
  - [ ] Verify variable-membership rosters across all 30 themes have zero empty/broken citations and zero banned vocabulary.

#### I24 — `Automate daily NSE MCP EOD quote sync & BSE/NSE Reg-30 divestiture/demerger delta monitor`
- **Milestone:** `M4: NIFTY 500 Scale & Personal Beta` | **Parent:** `I22` | **Labels:** `type:feature`, `area:data-pipeline`, `priority:P1-high`
- **Workstream:** `Market Data (MCP)` | **Validation:** `N/A` | **Effort:** `M` | **Blocked by:** `I07`, `I23`
- **Acceptance Criteria:**
  - [ ] Configure scheduled local / GitHub Actions post-close job (after 18:30 IST on NSE trading days) syncing all 500 NIFTY 500 secondary EOD prices in `10` batched `get_bulk_quote` calls via Official NSE MCP (auto-falling back to UDiFF Bhavcopy CSV + checking `get_corporate_actions` for splits/bonuses).
  - [ ] Enforce CI boundary guaranteeing NSE MCP data is NEVER imported or read by `services/classifier` (`no-AI-training` compliance).
  - [ ] Add daily BSE/NSE Reg-30 corporate-action monitor detecting divestitures, demergers, and M&A announcements and triggering immediate epoch-aware re-classification for affected companies.

#### I25 — `Run stratified NIFTY 500 empirical audit, add citation-flag workflow, launch Personal Beta & document Commercial Swap Gate`
- **Milestone:** `M4: NIFTY 500 Scale & Personal Beta` | **Parent:** `I22` | **Labels:** `type:eval`, `area:infra`, `priority:P1-high`
- **Workstream:** `Infra & Compliance` | **Validation:** `Forensic Verified` | **Effort:** `M` | **Blocked by:** `I21`, `I24`
- **Acceptance Criteria:**
  - [ ] Conduct stratified independent human review across all 16 theme archetypes in the 500-company dataset; publish honest per-axis error rates, edge cases fixed, and known limitations in `docs/architecture/empirical-audit-m4.md`.
  - [ ] Add lightweight "Flag Citation / Report Corporate Action" workflow creating structured GitHub Issues (`forensic-case.yml`) for manual verification.
  - [ ] Deploy Personal Beta on `$0/mo` static hosting and finalize `docs/compliance/commercial-launch-checklist.md` (documenting exact `LATTICE_MARKET_DATA_PROVIDER` commercial license swap to NSE Data & Analytics + SEBI RA legal review required before any commercial release).

---

## 6. GitHub Projects v2 Board Design

**Project Title:** `Lattice — Personal NSE 500 Roadmap` (owned by `katic5`, linked to private `katic5/lattice`)

### 6.1 Field Schema (Built-In vs Custom)
> **Critical GitHub Projects v2 Rule:** `Status` and `Milestone` are reserved built-in fields. Never pass `"Status"` or `"Milestone"` to `gh project field-create`. Native `Milestone` auto-syncs `M0`–`M4`; extend native `Status` in Web UI to `Backlog / Ready / In Progress / In Review / Done`. Automate these 6 custom fields via `scripts/setup-project-v2.sh`:

| Field Name | Provisioning | Data Type | Options / Format |
| :--- | :--- | :--- | :--- |
| **Status** | Built-in (customize in Web UI) | `SINGLE_SELECT` | `Backlog`, `Ready`, `In Progress`, `In Review`, `Done` |
| **Milestone** | Built-in (auto-synced from `katic5/lattice`) | `MILESTONE` | `M0` through `M4` |
| **Workstream** | Custom via `gh project field-create` | `SINGLE_SELECT` | `Ontology & Research`, `Data & Filings`, `3-Axis Classifier`, `Market Data (MCP)`, `Light-First PWA`, `Visual Assets`, `Infra & Compliance` |
| **Validation Status** | Custom via `gh project field-create` | `SINGLE_SELECT` | `Hypothesis`, `Empirically Tested`, `Forensic Verified`, `N/A` |
| **Effort** | Custom via `gh project field-create` | `SINGLE_SELECT` | `XS (<=0.5d)`, `S (1-2d)`, `M (3-5d)`, `L (1-2w)`, `XL (2w+)` |
| **Priority** | Custom via `gh project field-create` | `SINGLE_SELECT` | `P0-Critical`, `P1-High`, `P2-Medium`, `P3-Low` |
| **Start Date** | Custom via `gh project field-create` | `DATE` | `YYYY-MM-DD` (drives Roadmap Timeline) |
| **Target Date** | Custom via `gh project field-create` | `DATE` | `YYYY-MM-DD` (drives Roadmap Timeline) |

### 6.2 Saved Views (2-Minute Web UI Setup After Phase B)
*(GitHub's public `gh project` CLI does not yet expose `createProjectV2View`; run `gh project view <N> --web` after Phase B to save these 4 views:)*

| View Name | Layout | Filter | Grouping / Axes | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Kanban Board** | Board | `-label:type:epic` | Columns: `Status` · Swimlanes: `Milestone` | Daily execution flow across active milestone |
| **2. Roadmap Timeline** | Roadmap | *(All items)* | Dates: `Start Date` → `Target Date` · Group by: `Milestone` · Zoom: `Quarter` | 14-week M0–M4 milestone & dependency visibility |
| **3. Classification & Filings** | Table | `workstream:"3-Axis Classifier","Data & Filings","Ontology & Research","Market Data (MCP)"` | Group by: `Milestone` · Sort by: `Priority` | Forensic accuracy, 3-axis empirical validation & NSE MCP track |
| **4. Light-First PWA & Design** | Board | `workstream:"Light-First PWA","Visual Assets"` | Columns: `Status` · Sort by: `Priority` | Stage 1 editorial PWA, warm-paper tokens & 30 theme artworks |

---

## 7. Ready-to-Execute Idempotent Scripts (macOS Bash 3.2.57 Verified)

Split cleanly into **Phase A** (runs immediately by `@repo-engineer` using existing `repo` scope — zero OAuth hang!) and **Phase B** (one-command Project v2 sync once the founder grants `project` scope).

### 7.1 Phase A — `scripts/seed-github.sh` (Runs Immediately with Current `repo` Scope)

```bash
#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Lattice — Phase A: Idempotent Labels, Milestones & 25 Issues Seeder
# Requires ONLY existing `repo` OAuth scope (never hangs on missing `project`!)
# Verified for: macOS Bash 3.2.57, BSD date, jq 1.7.1, gh 2.108.0
# Usage:
#   START_DATE=2026-12-24 bash scripts/seed-github.sh
# ==============================================================================

FULL_REPO="${LATTICE_REPO:-katic5/lattice}"
START_DATE="${START_DATE:-$(date -u +%Y-%m-%d)}"

add_days() {
  date -u -j -v+"$1"d -f "%Y-%m-%d" "$START_DATE" +"%Y-%m-%d"
}

echo "▶ [1/4] Verifying repository ${FULL_REPO}..."
command -v gh >/dev/null || { echo "ERROR: gh CLI not found"; exit 1; }
command -v jq >/dev/null || { echo "ERROR: jq not found"; exit 1; }
gh repo view "$FULL_REPO" >/dev/null || { echo "ERROR: Repo ${FULL_REPO} does not exist yet"; exit 1; }

# ------------------------------------------------------------------------------
echo "▶ [2/4] Seeding 15 GitHub Labels (idempotent via --force)..."
create_label() {
  gh label create "$1" --repo "$FULL_REPO" --color "$2" --description "$3" --force >/dev/null
}

# Area
create_label "area:ontology"       "7057FF" "6-axis economic ontology, 16 theme archetypes, 30 NIFTY 500 themes & value-chain graph"
create_label "area:data-pipeline"  "0E8A16" "Local BSE/NSE filings, CRISIL/ICRA, pypdfium2/Docling/Arelle, quote anchoring & NSE MCP EOD"
create_label "area:classification" "D93F0B" "3-axis classification engine, epoch divestiture breaks, anti-inversion gates & max-2 citations"
create_label "area:ux-pwa"         "1D76DB" "Stage 1 Light-First Mobile PWA (apps/web), Home, Search, Variable Cards, Citation Drawer & Trails"
create_label "area:assets"         "FBCA04" "Light-first editorial theme artwork, warm-paper palette tokens, WCAG AAA/AA contrast & WebP/AVIF"
create_label "area:infra"          "5319E7" "Native npm workspaces, local SQLite 3.54, GitHub CI, neutrality linter & zero-cost deployment"

# Priority
create_label "priority:P0-critical" "B60205" "Credibility invariant (ABB divestiture gate), SEBI/MCP compliance, or milestone blocker"
create_label "priority:P1-high"     "D93F0B" "Core milestone deliverable on the critical path"
create_label "priority:P2-medium"   "FBCA04" "Important enhancement or secondary deliverable"
create_label "priority:P3-low"      "C5DEF5" "Polish or post-Beta commercial-readiness preparation"

# Type
create_label "type:epic"       "3E4B9E" "Multi-issue milestone umbrella tracking an end-to-end capability"
create_label "type:feature"    "0075CA" "Core engineering implementation or user-facing PWA capability"
create_label "type:research"   "D4C5F9" "Forensic corporate-action audit, NSE MCP protocol check, or editorial design study"
create_label "type:eval"       "006B75" "Human-reviewed disclosure verification, empirical hypothesis testing & forensic regression tests"
create_label "type:compliance" "E99695" "SEBI non-advisory boundary, Neutrality Lexicon Guard, NSE MCP ToS & commercial license swap"

echo "  ✓ 15 labels synced."

# ------------------------------------------------------------------------------
echo "▶ [3/4] Creating Milestones M0–M4 (idempotent)..."
EXISTING_MILESTONES="$(gh api "repos/${FULL_REPO}/milestones?state=all" --jq '.[].title')"

ensure_milestone() {
  local title="$1" desc="$2" due_days="$3"
  if grep -Fxq "$title" <<< "$EXISTING_MILESTONES"; then
    echo "  ✓ Milestone exists: $title"
  else
    local due_iso
    due_iso="$(add_days "$due_days")T23:59:59Z"
    gh api "repos/${FULL_REPO}/milestones" -X POST \
      -f title="$title" \
      -f description="$desc" \
      -f due_on="$due_iso" >/dev/null
    echo "  + Created milestone: $title (due ${due_iso%T*})"
  fi
}

M0="M0: Repo, 3-Axis Core & ABB Test"
M1="M1: Local Filings & Review Set"
M2="M2: Empirical 3-Axis Validation"
M3="M3: Stage 1 Light-First PWA MVP"
M4="M4: NIFTY 500 Scale & Personal Beta"

ensure_milestone "$M0" "Week 1: Private repo, native npm + Python 3.9 foundation, light-first tokens, 3-axis engine, Canonical ABB Mar 2026 test & replaceable NSE MCP adapter." 7
ensure_milestone "$M1" "Weeks 2-3: $0/mo local BSE/NSE Single Filing + CRISIL/ICRA ingestion, pypdfium2/Docling/Arelle parser, verbatim anchoring & 50-stock human-reviewed set." 21
ensure_milestone "$M2" "Weeks 4-6: Empirical validation of 3-axis hypotheses on real disclosures, non-padding max-2 citations, Transition Watch, Macro/Commodity & Financial DNA." 42
ensure_milestone "$M3" "Weeks 7-10: Stage 1 Light-First Mobile PWA MVP (apps/web) with 15 variable-membership NSE 500 theme cards, quiet secondary INR prices & vertical trails." 70
ensure_milestone "$M4" "Weeks 11-14: Full NIFTY 500 (500 companies x 30 themes, 16 archetypes), automated daily NSE MCP EOD + Reg-30 corporate-action sync & Personal Beta." 98

# ------------------------------------------------------------------------------
echo "▶ [4/4] Seeding 25 Backlog Issues with --parent & --blocked-by links (idempotent)..."
ISSUE_MAP_FILE="$(mktemp)"
trap 'rm -f "$ISSUE_MAP_FILE"' EXIT

get_issue_num() {
  awk -F'\t' -v k="$1" '$1 == k { print $2; exit }' "$ISSUE_MAP_FILE"
}

EXISTING_ISSUES_JSON="$(gh issue list --repo "$FULL_REPO" --state all --limit 200 --json number,title,url)"

seed_issue() {
  local key="$1" title="$2" milestone="$3" labels="$4" parent_key="$5" blocked_keys="$6" raw_body="$7"
  local body url num
  body="$(printf '%b' "$raw_body")"

  url="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .url' <<< "$EXISTING_ISSUES_JSON" | head -n 1)"
  num="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .number' <<< "$EXISTING_ISSUES_JSON" | head -n 1)"

  if [[ -z "$url" ]]; then
    local extra_args=()
    if [[ -n "$parent_key" ]]; then
      local pnum
      pnum="$(get_issue_num "$parent_key")"
      [[ -n "$pnum" ]] && extra_args+=(--parent "$pnum")
    fi
    if [[ -n "$blocked_keys" ]]; then
      local blocked_csv="" bnum bk
      IFS=',' read -ra bkeys <<< "$blocked_keys"
      for bk in "${bkeys[@]}"; do
        bnum="$(get_issue_num "$bk")"
        if [[ -n "$bnum" ]]; then
          blocked_csv="${blocked_csv:+${blocked_csv},}${bnum}"
        fi
      done
      [[ -n "$blocked_csv" ]] && extra_args+=(--blocked-by "$blocked_csv")
    fi

    url="$(gh issue create --repo "$FULL_REPO" \
      --title "$title" \
      --milestone "$milestone" \
      --label "$labels" \
      --body "$body" \
      ${extra_args[@]+"${extra_args[@]}"})"
    num="${url##*/}"
    echo "  + Created #${num} (${key}): ${title}"
  else
    echo "  ✓ Exists  #${num} (${key}): ${title}"
  fi

  printf '%s\t%s\n' "$key" "$num" >> "$ISSUE_MAP_FILE"
}

# --- M0 Issues ---
seed_issue "I01" "[EPIC] M0: Private Repo, 3-Axis Core Packages, Canonical ABB Test #0 & Replaceable NSE MCP" \
  "$M0" "type:epic,area:infra,priority:P0-critical" "" "" \
  "Milestone M0 umbrella tracking private repo init, light-first editorial tokens, 3-axis contracts & ontology, Python classifier + Canonical ABB March 2026 Divestiture Test, and replaceable Official NSE MCP market-data adapter."

seed_issue "I02" "Initialize private repo katic5/lattice, native npm workspaces, CI workflows & M0 documentation" \
  "$M0" "type:feature,area:infra,priority:P0-critical" "I01" "" \
  "- [ ] Initialize git (main) with native npm workspaces (packages/*, services/market-data, apps/web), .gitignore, CONTRIBUTING.md, issue/PR templates & .github/workflows/ci.yml\n- [ ] Keep apps/web/ as a documented Stage-1 PWA workspace stub (NO website build in M0)\n- [ ] Commit final specs under docs/, 5 light-first wireframes under docs/wireframes/ & 4 light-first theme artworks under assets/themes/, then push to private katic5/lattice"

seed_issue "I03" "Enforce SEBI non-advisory guardrails, executable Neutrality Lexicon Guard & NSE MCP licensing terms" \
  "$M0" "type:compliance,area:infra,priority:P0-critical" "I01" "I02" \
  "- [ ] Author DISCLAIMER.md covering SEBI RA educational boundaries (zero directional trade calls, zero broker affiliate links) & Official NSE MCP Terms of Use (personal non-commercial display only; zero AI/ML training)\n- [ ] Implement executable packages/contracts/src/lexicon-guard.mjs & scripts/check-lexicon.mjs (npm run lint:lexicon) rejecting banned advisory/hype phrases in CI\n- [ ] Verify zero AGPL dependencies across workspaces"

seed_issue "I04" "Build packages/tokens with light-first editorial color palette, 16-archetype pastels & WCAG contrast tests" \
  "$M0" "type:feature,area:assets,priority:P0-critical" "I01" "I02" \
  "- [ ] Implement packages/tokens/src/{colors.css,tokens.mjs,tokens.d.ts} with warm whites, deep ink typography, subtle 16-archetype pastels, calm Transition Watch & quiet secondary price ink\n- [ ] Pass packages/tokens/test/contrast.test.mjs proving >=7:1 AAA primary ink & >=4.5:1 AA pastel badges"

seed_issue "I05" "Build packages/contracts & packages/ontology with 3-axis schema, 16 archetypes & ABB-corrected NIFTY 500 seed" \
  "$M0" "type:feature,area:ontology,priority:P0-critical" "I01" "I02,I03" \
  "- [ ] Implement strict 3-axis contracts (evidenceCertainty, financialMateriality, commercialMaturity), hypothesisTag metadata, variable-length ThemeCard, max-2 Citation & MarketDataProvider port\n- [ ] Author packages/ontology/data/{archetypes.json,themes.json,robotics-verified-seed.json} with ABB India marked EXITED_DIVESTED in Robotics & Sona Comstar's honest 3-axis shift across themes\n- [ ] Pass node --test proving referential integrity, zero banned lexicon strings & variable membership"

seed_issue "I06" "Build Python 3-axis classification engine, Canonical ABB March 2026 Divestiture Test & SQLite 3.54 store" \
  "$M0" "type:feature,area:classification,priority:P0-critical" "I01" "I02,I05" \
  "- [ ] Implement Python 3.9+ stdlib services/classifier/src/{models.py,engine.py,sqlite_store.py} with 3-axis dataclasses, HYPOTHESIS_UNVALIDATED tags, epoch divestiture break, anti-inversion/fellow-sub/RPA/boilerplate gates, non-padding max-2 citations & SQLite 3.54 FTS5/CTE exporter\n- [ ] Pass python3 -m unittest discover -s services/classifier/tests -v incl. Canonical Test Case #0 (test_abb_march_2026.py) & invariants"

seed_issue "I07" "Build replaceable services/market-data with Official NSE MCP Bhavcopy adapter, UDiFF CSV fallback & commercial guard" \
  "$M0" "type:feature,area:data-pipeline,priority:P0-critical" "I01" "I02,I03" \
  "- [ ] Implement MarketDataProvider port, registry, NseMcpBhavcopyAdapter (https://mcp.nseindia.in/bhavcopy/cm/mcp, commercialPermitted: false), NsePublicBhavcopyCsvAdapter, FixtureProvider & CommercialStubAdapter\n- [ ] Enforce hard CommercialLicenseRequiredError under LATTICE_DEPLOYMENT_MODE=commercial & local 1/day EOD cache\n- [ ] Pass services/market-data/test/market-data.test.mjs (node --test)"

# --- M1 Issues ---
seed_issue "I08" "[EPIC] M1: Local BSE/NSE Filing Ingestion, Verbatim Anchoring & 50-Stock Human-Reviewed Set" \
  "$M1" "type:epic,area:data-pipeline,priority:P0-critical" "" "I01" \
  "Milestone M1 umbrella: ingest 50 NSE 500 companies locally at $0/mo, enforce 100% verbatim quote anchoring, and build an independent human-reviewed disclosure dataset."

seed_issue "I09" "Build local BSE/NSE Single Filing System (Reg 30/31/33/34), BRSR XBRL & CRISIL/ICRA fetchers" \
  "$M1" "type:feature,area:data-pipeline,priority:P0-critical" "I08" "I03,I06" \
  "- [ ] Rate-limited local Python fetchers for BSE/NSE ARs, Q-PPTs, SEBI Reg-30 Concalls & Material Events, Ind-AS/BRSR XBRL, Form AOC-1 & CRISIL/ICRA rationales\n- [ ] Store raw filings locally with SHA-256 dedup & explicit fiscal_period_end_date + event_effective_date in SQLite 3.54\n- [ ] Ingest >=2 primary doc types each for 50 NSE 500 companies spanning all 16 archetypes"

seed_issue "I10" "Implement local pypdfium2/Docling/Arelle parser, 15-class section classifier & verbatim quote/crop anchor" \
  "$M1" "type:feature,area:data-pipeline,priority:P0-critical" "I08" "I09" \
  "- [ ] Parse XBRL (Arelle) & PDFs/PPTs/transcripts (Apache-2.0 pypdfium2 + MIT Docling) locally on Apple Silicon ($0/mo)\n- [ ] Implement 15-class section_type classifier, Speaker Diarizer, macro-boilerplate detector, subject_is_filing_entity lock & Form AOC-1 extractor\n- [ ] Enforce 100% verbatim substring + numeric lock (<=1.05*consolidated_rev, table_scope) & generate local <150KB WebP page crops"

seed_issue "I11" "Assemble 50-stock NSE 500 Independent Human-Reviewed Disclosure Set & Corporate-Action Regression Suite" \
  "$M1" "type:eval,area:classification,priority:P0-critical" "I08" "I05,I10" \
  "- [ ] Independently review real primary disclosures across 50 NSE 500 companies to establish ground-truth 3-axis labels & gold citations in evals/review-set/\n- [ ] Expand corporate-action regression fixtures beyond ABB Mar 2026 (demergers, early MoUs, fellow-sub boundaries, customer inversions, payable stretching)\n- [ ] Build local per-axis evaluation CLI without collapsing into an opaque composite score"

# --- M2 Issues ---
seed_issue "I12" "[EPIC] M2: Empirical 3-Axis Validation, Non-Padding Max-2 Citations & 16-Archetype Coverage" \
  "$M2" "type:epic,area:classification,priority:P0-critical" "" "I08" \
  "Milestone M2 umbrella: empirically test every HYPOTHESIS_UNVALIDATED rule on real disclosures and complete all 16 theme archetype classifiers."

seed_issue "I13" "Empirically validate & refine 3-axis classification rules & variable roster grouping on 50-stock review set" \
  "$M2" "type:eval,area:classification,priority:P0-critical" "I12" "I06,I11" \
  "- [ ] Test every HYPOTHESIS_UNVALIDATED threshold across Evidence Certainty, Financial Materiality & Commercial Maturity against evals/review-set/; publish honest error analysis & promote validated rules\n- [ ] Add local open-source hybrid retrieval (SQLite FTS5 + local embeddings within 16 GB RAM) & Facet-Aware Fact-Identity dedup\n- [ ] Verify variable-size rosters group cleanly by Commercial Maturity & Financial Materiality while isolating exited_or_divested companies"

seed_issue "I14" "Harden non-padding Max-2 Citation Selector & Single-Citation Atomic Faithfulness Verifier" \
  "$M2" "type:feature,area:classification,priority:P0-critical" "I12" "I10,I13" \
  "- [ ] Non-padding selection of 1-2 distinct verified citations maximizing facet & doc-type complementarity\n- [ ] Enforce Single-Citation Atomic Claim Verification (blocking cross-citation synthesis errors) + lexicon-guard check\n- [ ] Empirically audit Sona Comstar & 15+ multi-theme NSE 500 companies across distinct theme cards"

seed_issue "I15" "Implement Archetype #16 Financial Characteristics classifiers (Negative WC Anti-Distress & Pricing Power)" \
  "$M2" "type:feature,area:classification,priority:P1-high" "I12" "I09,I13" \
  "- [ ] Extract 5Y Ind-AS financials from XBRL into local SQLite (payable_normalized_ocf_to_ebitda, CCC/NWC, MCA Schedule III >180d/MSME overdue, CARO 2020, GM stability, Ind-AS 115 recurring rev)\n- [ ] Implement transparent rules for dna_cash_generative_wc (Negative WC w/ payable-stretching distress filter), dna_disciplined_wc (Positive WC alias) & dna_pricing_power\n- [ ] Validate empirically against real NSE 500 cases in evals/review-set/"

seed_issue "I16" "Implement Archetype #13 Transition Watch (Dual-Citation) & Archetype #4/#11 Ind-AS 107 Macro/Commodity classifiers" \
  "$M2" "type:feature,area:classification,priority:P1-high" "I12" "I03,I13,I14" \
  "- [ ] Implement Archetype #13 (Transition Watch / DISRUPTION_HEADWIND) with mandatory balanced dual citations (Legacy Exposure + Management Pivot) & strict lexicon-guard compliance\n- [ ] Implement Archetypes #4 & #11 using audited Ind-AS 107 Para 40 FX/Rate notes, Sec 134(3)(m) Net Forex & commodity cost disclosures\n- [ ] Validate empirically on real NSE 500 examples in evals/review-set/"

# --- M3 Issues ---
seed_issue "I17" "[EPIC] M3: Stage 1 Light-First Mobile PWA MVP (Home, Search, 15 Variable Theme Cards & Rabbit-Holes)" \
  "$M3" "type:epic,area:ux-pwa,priority:P0-critical" "" "I12" \
  "Milestone M3 umbrella: build Stage 1 light-first editorial mobile PWA (apps/web) on $0/mo static/hobby hosting with 15 variable-membership NSE 500 theme cards."

seed_issue "I18" "Build local SQLite-to-Static-JSON Snapshot Compiler & typed PWA data layer ($0/mo serving)" \
  "$M3" "type:feature,area:infra,priority:P0-critical" "I17" "I06,I07,I14" \
  "- [ ] Compile SQLite 3.54 classifications, value-chain edges & secondary daily EOD quotes into compact static JSON/SQLite bundles (<15KB gz/card) for $0/mo hosting\n- [ ] Decouple filing intelligence snapshots from daily INR EOD quote overlays (quotes-eod.json) with NSE MCP personal-use attribution\n- [ ] Contract-test all compiled JSON payloads against packages/contracts"

seed_issue "I19" "Produce & optimize 15 Light-First Editorial Theme Card artworks & local WebP/AVIF pipeline" \
  "$M3" "type:feature,area:assets,priority:P1-high" "I17" "I04,I05" \
  "- [ ] Produce cohesive light-first editorial artwork for initial 15 NSE 500 themes (natural daylight/warm-paper aesthetic, zero clichés, zero baked-in text)\n- [ ] Local Sharp/WebP pipeline generating <60KB responsive AVIF/WebP variants + placeholder manifest & automated WCAG contrast checks"

seed_issue "I20" "Build Stage 1 PWA Home ('Economy Atlas'), 16-Archetype Sheet, 15 Variable Theme Cards & Max-2 Citation Drawer" \
  "$M3" "type:feature,area:ux-pwa,priority:P0-critical" "I17" "I04,I18,I19" \
  "- [ ] Light-first Home ('Economy Atlas') with [ All | Large | Mid | Small ] filter, All 16 Archetype sheet, framed Theme Cards, Continue Your Trail & calm 3-tab dock (Atlas / Search / Trails)\n- [ ] Variable-membership Theme Cards grouped by Commercial Maturity & Financial Materiality (+ calm Transition Watch & collapsed Exited/Divested audit note) with quiet secondary INR price/day% & zero candlestick charts\n- [ ] Full-width Inline Citation Drawer with 3-axis pills, strictly <=2 verified citations (cropped WebP modal + BSE/NSE #page=N link) & Bridge Theme links"

seed_issue "I21" "Build Smart Search (WC Clarity), Vertical Value-Chain Flow Ladder, Reversible Trails & Company Profile" \
  "$M3" "type:feature,area:ux-pwa,priority:P1-high" "I17" "I18,I20" \
  "- [ ] Local Smart Search with 16-archetype curiosity prompts & multi-lens tag intersection (incl. Working Capital Disciplined vs Negative WC explainer)\n- [ ] Vertical Causal Value-Chain Flow Ladder ('Follow the Thread') with physical economic verbs, reversible Breadcrumb Trail, saved trails & Company Economic Profile\n- [ ] Pass 390x844 mobile E2E & Lighthouse Accessibility >=95 checks"

# --- M4 Issues ---
seed_issue "I22" "[EPIC] M4: Full NIFTY 500 Coverage (500 Stocks × 30 Themes), Local Delta Sync & Personal Beta" \
  "$M4" "type:epic,area:infra,priority:P1-high" "" "I17" \
  "Milestone M4 umbrella: cover all 500 NIFTY 500 companies across 30 themes (16 archetypes), automate daily NSE MCP EOD & Reg-30 corporate-action delta sync, and launch Personal Beta at $0/mo."

seed_issue "I23" "Scale local ingestion, 3-axis classification & remaining 15 light-first artworks to all 500 NIFTY 500 stocks × 30 themes" \
  "$M4" "type:feature,area:data-pipeline,priority:P1-high" "I22" "I13,I16,I19" \
  "- [ ] Run incremental local batch ingestion & 3-axis classification across all 500 NIFTY 500 companies & 30 Launch Themes into SQLite 3.54 + static PWA snapshots ($0/mo)\n- [ ] Produce remaining 15 light-first theme artworks (16..30) passing WCAG & <60KB gates\n- [ ] Verify variable rosters across all 30 themes have zero broken citations & zero banned vocabulary"

seed_issue "I24" "Automate daily NSE MCP EOD quote sync & BSE/NSE Reg-30 divestiture/demerger delta monitor" \
  "$M4" "type:feature,area:data-pipeline,priority:P1-high" "I22" "I07,I23" \
  "- [ ] Scheduled post-close job (after 18:30 IST) syncing 500 NIFTY 500 secondary EOD quotes in 10 batched get_bulk_quote calls via Official NSE MCP (UDiFF CSV fallback + get_corporate_actions split guard)\n- [ ] Enforce CI boundary ensuring NSE MCP data is never read by services/classifier (no-AI-training compliance)\n- [ ] Daily BSE/NSE Reg-30 corporate-action watcher triggering immediate epoch-aware reclassification on divestitures/demergers"

seed_issue "I25" "Run stratified NIFTY 500 empirical audit, add citation-flag workflow, launch Personal Beta & document Commercial Swap Gate" \
  "$M4" "type:eval,area:infra,priority:P1-high" "I22" "I21,I24" \
  "- [ ] Stratified human disclosure review across all 16 archetypes in 500-stock universe; publish honest per-axis error report & known limitations\n- [ ] Add 'Flag Citation / Report Corporate Action' link creating structured GitHub Issues (forensic-case.yml)\n- [ ] Launch Personal Beta on $0/mo static hosting & finalize docs/compliance/commercial-launch-checklist.md (NSE commercial data license swap + SEBI RA review)"

echo "▶ Phase A complete! Summary:"
echo "  • Repo:       https://github.com/${FULL_REPO}"
echo "  • Labels:     $(gh label list --repo "$FULL_REPO" --limit 100 --json name --jq 'length')"
echo "  • Milestones: $(gh api "repos/${FULL_REPO}/milestones?state=all" --jq 'length')"
echo "  • Issues:     $(gh issue list --repo "$FULL_REPO" --state all --limit 100 --json number --jq 'length')"
echo "  • Optional Phase B (Project v2): run 'gh auth refresh -h github.com -s project && bash scripts/setup-project-v2.sh'"
```

### 7.2 Phase B — `scripts/setup-project-v2.sh` (One-Command Project v2 Setup After `project` OAuth Grant)

```bash
#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Lattice — Phase B: Idempotent GitHub Projects v2 Board, Fields & Issue Sync
# Prerequisite (one-time interactive grant):
#   gh auth refresh -h github.com -s project
# Usage:
#   START_DATE=2026-12-24 bash scripts/setup-project-v2.sh
# ==============================================================================

FULL_REPO="${LATTICE_REPO:-katic5/lattice}"
PROJECT_TITLE="Lattice — Personal NSE 500 Roadmap"
START_DATE="${START_DATE:-$(date -u +%Y-%m-%d)}"

add_days() {
  date -u -j -v+"$1"d -f "%Y-%m-%d" "$START_DATE" +"%Y-%m-%d"
}

AUTH_OUT="$(gh auth status 2>&1 || true)"
if ! grep -q "project" <<< "$AUTH_OUT"; then
  echo "ERROR: gh token lacks 'project' scope. Run once interactively:"
  echo "  gh auth refresh -h github.com -s project"
  exit 1
fi

echo "▶ [1/3] Creating or locating Project v2 '${PROJECT_TITLE}'..."
PROJECT_NUM="$(gh project list --owner "@me" --format json --jq ".projects[] | select(.title == \"${PROJECT_TITLE}\") | .number" | head -n 1 || true)"
if [[ -z "$PROJECT_NUM" ]]; then
  PROJECT_NUM="$(gh project create --owner "@me" --title "$PROJECT_TITLE" --format json --jq '.number')"
  echo "  + Created Project v2 #${PROJECT_NUM}"
else
  echo "  ✓ Project v2 #${PROJECT_NUM} already exists"
fi

gh project link "$PROJECT_NUM" --owner "@me" --repo "$FULL_REPO" >/dev/null 2>&1 || true

echo "▶ [2/3] Ensuring 6 custom Project v2 fields (preserving built-in Status & Milestone)..."
EXISTING_FIELDS="$(gh project field-list "$PROJECT_NUM" --owner "@me" --format json --jq '.fields[].name')"

ensure_field() {
  local name="$1" dtype="$2" opts="${3:-}"
  if grep -Fxq "$name" <<< "$EXISTING_FIELDS"; then
    echo "  ✓ Field exists: $name"
  else
    if [[ "$dtype" == "SINGLE_SELECT" ]]; then
      gh project field-create "$PROJECT_NUM" --owner "@me" \
        --name "$name" --data-type "SINGLE_SELECT" --single-select-options "$opts" >/dev/null
    else
      gh project field-create "$PROJECT_NUM" --owner "@me" \
        --name "$name" --data-type "$dtype" >/dev/null
    fi
    echo "  + Created field: $name ($dtype)"
  fi
}

ensure_field "Workstream"        "SINGLE_SELECT" "Ontology & Research,Data & Filings,3-Axis Classifier,Market Data (MCP),Light-First PWA,Visual Assets,Infra & Compliance"
ensure_field "Validation Status" "SINGLE_SELECT" "Hypothesis,Empirically Tested,Forensic Verified,N/A"
ensure_field "Effort"            "SINGLE_SELECT" "XS (<=0.5d),S (1-2d),M (3-5d),L (1-2w),XL (2w+)"
ensure_field "Priority"          "SINGLE_SELECT" "P0-Critical,P1-High,P2-Medium,P3-Low"
ensure_field "Start Date"        "DATE"
ensure_field "Target Date"       "DATE"

echo "▶ [3/3] Attaching & populating all seeded issues from ${FULL_REPO}..."
ISSUES_JSON="$(gh issue list --repo "$FULL_REPO" --state all --limit 200 --json url,title)"

sync_item() {
  local title="$1" workstream="$2" validation="$3" effort="$4" priority="$5" start_off="$6" end_off="$7"
  local url
  url="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .url' <<< "$ISSUES_JSON" | head -n 1)"
  [[ -z "$url" ]] && { echo "  ! Skipped (issue not found): $title"; return 0; }

  gh project item-add "$PROJECT_NUM" --owner "@me" --url "$url" >/dev/null 2>&1 || true
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Workstream"        --value "$workstream" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Validation Status" --value "$validation" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Effort"            --value "$effort" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Priority"          --value "$priority" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Start Date"        --date "$(add_days "$start_off")" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Target Date"       --date "$(add_days "$end_off")" >/dev/null
  echo "  ✓ Synced: $title"
}

sync_item "[EPIC] M0: Private Repo, 3-Axis Core Packages, Canonical ABB Test #0 & Replaceable NSE MCP" "Infra & Compliance" "Forensic Verified" "M (3-5d)" "P0-Critical" 0 7
sync_item "Initialize private repo katic5/lattice, native npm workspaces, CI workflows & M0 documentation" "Infra & Compliance" "N/A" "S (1-2d)" "P0-Critical" 0 2
sync_item "Enforce SEBI non-advisory guardrails, executable Neutrality Lexicon Guard & NSE MCP licensing terms" "Infra & Compliance" "Forensic Verified" "S (1-2d)" "P0-Critical" 1 3
sync_item "Build packages/tokens with light-first editorial color palette, 16-archetype pastels & WCAG contrast tests" "Visual Assets" "Forensic Verified" "S (1-2d)" "P0-Critical" 1 4
sync_item "Build packages/contracts & packages/ontology with 3-axis schema, 16 archetypes & ABB-corrected NIFTY 500 seed" "Ontology & Research" "Forensic Verified" "M (3-5d)" "P0-Critical" 1 6
sync_item "Build Python 3-axis classification engine, Canonical ABB March 2026 Divestiture Test & SQLite 3.54 store" "3-Axis Classifier" "Forensic Verified" "M (3-5d)" "P0-Critical" 2 7
sync_item "Build replaceable services/market-data with Official NSE MCP Bhavcopy adapter, UDiFF CSV fallback & commercial guard" "Market Data (MCP)" "Forensic Verified" "M (3-5d)" "P0-Critical" 2 7
sync_item "[EPIC] M1: Local BSE/NSE Filing Ingestion, Verbatim Anchoring & 50-Stock Human-Reviewed Set" "Data & Filings" "Hypothesis" "L (1-2w)" "P0-Critical" 8 21
sync_item "Build local BSE/NSE Single Filing System (Reg 30/31/33/34), BRSR XBRL & CRISIL/ICRA fetchers" "Data & Filings" "N/A" "L (1-2w)" "P0-Critical" 8 15
sync_item "Implement local pypdfium2/Docling/Arelle parser, 15-class section classifier & verbatim quote/crop anchor" "Data & Filings" "Hypothesis" "L (1-2w)" "P0-Critical" 10 19
sync_item "Assemble 50-stock NSE 500 Independent Human-Reviewed Disclosure Set & Corporate-Action Regression Suite" "3-Axis Classifier" "Forensic Verified" "L (1-2w)" "P0-Critical" 12 21
sync_item "[EPIC] M2: Empirical 3-Axis Validation, Non-Padding Max-2 Citations & 16-Archetype Coverage" "3-Axis Classifier" "Hypothesis" "XL (2w+)" "P0-Critical" 22 42
sync_item "Empirically validate & refine 3-axis classification rules & variable roster grouping on 50-stock review set" "3-Axis Classifier" "Hypothesis" "L (1-2w)" "P0-Critical" 22 33
sync_item "Harden non-padding Max-2 Citation Selector & Single-Citation Atomic Faithfulness Verifier" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P0-Critical" 32 42
sync_item "Implement Archetype #16 Financial Characteristics classifiers (Negative WC Anti-Distress & Pricing Power)" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P1-High" 26 37
sync_item "Implement Archetype #13 Transition Watch (Dual-Citation) & Archetype #4/#11 Ind-AS 107 Macro/Commodity classifiers" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P1-High" 29 40
sync_item "[EPIC] M3: Stage 1 Light-First Mobile PWA MVP (Home, Search, 15 Variable Theme Cards & Rabbit-Holes)" "Light-First PWA" "N/A" "XL (2w+)" "P0-Critical" 43 70
sync_item "Build local SQLite-to-Static-JSON Snapshot Compiler & typed PWA data layer ($0/mo serving)" "Infra & Compliance" "N/A" "M (3-5d)" "P0-Critical" 43 51
sync_item "Produce & optimize 15 Light-First Editorial Theme Card artworks & local WebP/AVIF pipeline" "Visual Assets" "N/A" "M (3-5d)" "P1-High" 43 51
sync_item "Build Stage 1 PWA Home ('Economy Atlas'), 16-Archetype Sheet, 15 Variable Theme Cards & Max-2 Citation Drawer" "Light-First PWA" "N/A" "L (1-2w)" "P0-Critical" 50 63
sync_item "Build Smart Search (WC Clarity), Vertical Value-Chain Flow Ladder, Reversible Trails & Company Profile" "Light-First PWA" "N/A" "L (1-2w)" "P1-High" 58 70
sync_item "[EPIC] M4: Full NIFTY 500 Coverage (500 Stocks × 30 Themes), Local Delta Sync & Personal Beta" "Infra & Compliance" "Hypothesis" "XL (2w+)" "P1-High" 71 98
sync_item "Scale local ingestion, 3-axis classification & remaining 15 light-first artworks to all 500 NIFTY 500 stocks × 30 themes" "Data & Filings" "Hypothesis" "XL (2w+)" "P1-High" 71 86
sync_item "Automate daily NSE MCP EOD quote sync & BSE/NSE Reg-30 divestiture/demerger delta monitor" "Market Data (MCP)" "N/A" "M (3-5d)" "P1-High" 80 91
sync_item "Run stratified NIFTY 500 empirical audit, add citation-flag workflow, launch Personal Beta & document Commercial Swap Gate" "Infra & Compliance" "Forensic Verified" "M (3-5d)" "P1-High" 88 98

echo "▶ Phase B complete! Open board: $(gh project view "$PROJECT_NUM" --owner "@me" --format json --jq '.url')"
```
