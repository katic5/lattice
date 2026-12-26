# Lattice

**A personal, light-first, mobile-first PWA atlas covering all 500 official NIFTY 500 businesses across 106 plain-English real-economy themes, 18 families, causal value chains, and audited primary corporate disclosures.**

> **Stage 1 Complete NIFTY 500 Atlas Live Locally:** Lattice runs locally (`npm run dev` or `npm run build && npm run preview`) with **500 / 500 official Dec 23, 2026 NIFTY 500 issuers** (`496 EQ`, `3 RR` Office REITs, `1 BE`), **106 LIVE themes across 18 families** (`90` business-activity themes covering 100% of NIFTY 500 + `8` financial-characteristic themes + `8` macro scenarios; `1,061` active memberships + `2` archived exits), **16 hand-drawn technical pen-and-ink illustrations**, **500 / 500 live Official NSE Bhavcopy MCP EOD quotes**, **1,212 audited primary-source citations** (`772` SHA-256 verified verbatim excerpts + `440` honestly labeled Lattice summaries; `0` generic quote pages, `0` ephemeral `AttachLive/` links), decoupled 500-company search (`1,500/1,500` exact identity tests), independent second-review factual audit (`docs/audits/second-review-audit.md`), and multi-viewport live browser QA across `360×800`, `390×844`, `768×1024`, and `1440×900` (`docs/ux/ui-critic.md`).

---

## Run Lattice Locally (`$0/mo` — Zero External Paid Services)

**Requirements:** Node.js `>= 22` (`npm >= 10`), Python `>= 3.9`, SQLite `>= 3.35` (verified on macOS Apple Silicon with Node `v26.15.1`, Python `3.9.6`, SQLite `3.54.0`).

```bash
# 1. Install workspace dependencies (Vite + React 19 + lucide-react for apps/web)
npm install

# 2. Launch the Stage 1 Light-First PWA locally (http://localhost:5173/)
npm run dev

# Or build & preview the production bundle (http://localhost:4173/)
npm run build && npm run preview
```

### Verification & Local Data Pipeline Commands

```bash
# Run the full verification suite (JS workspaces + Python classifier + citation guard + lexicon guard)
npm test

# Typecheck & build Stage 1 PWA
npm run typecheck && npm run build

# Verify citation integrity & UI verbatim-honesty contract across compiled snapshot
npm run verify:citations

# Rebuild local SQLite 3.54 (FTS5 + Recursive CTEs) & apps/web/public/data/atlas-snapshot.json
npm run build:snapshot

# Refresh all 500 secondary EOD quotes live via Official NSE Bhavcopy MCP (personal mode only)
npm run sync:eod

# Optional live read-only Official NSE Bhavcopy MCP test
LATTICE_RUN_LIVE_MCP_TEST=1 node --test services/market-data/test/market-data.test.mjs
```

---

## Core Design & Editorial Principles

1. **Complete Official NIFTY 500 Coverage (`500 / 500`) & Decoupled Search**
   Grounded in the immutable official NSE Indices NIFTY 500 roster (`packages/ontology/data/nifty500-2026-12-23.csv`, SHA-256 verified). Search (`packages/ontology/src/search.mjs`) operates independently of editorial curation across all 500 symbols, registered names, ISINs, verified aliases, and plain-English activity phrases (e.g., `Cupid`, `HDFCBANK`, `RELIANCE`, `urbanisation`, `SIP`, `demat`, `gold loans`, `wastewater`, `IVD` kept strictly distinct from `IVF`), returning explicit outcomes (`MATCHES`, `FILTERED_OUT` with 1-click escape, dated `OUTSIDE_INDEX`, `NO_MATCH`).
2. **Three Distinct Theme Kinds — Plain English Everywhere**
   - **What they sell (`90` LIVE `BUSINESS_ACTIVITY` themes):** Specific plain-English business themes covering 100% of NIFTY 500 (including **Urbanisation** with **12 navigable subthemes** & `109` deduplicated companies, and **22 Financial Services verticals** with **3 structured Money-Flow Journeys** — `SIP Flow`, `Equity Trade Flow`, `Home Mortgage Flow`).
   - **How cash moves (`8` LIVE `FINANCIAL_CHARACTERISTIC` themes):** Strictly optional secondary cross-industry lenses (`Negative Operating Working Capital` cleanly separated from `Pricing Power`; industrial cash-cycle ratios never applied to banks, insurers, NBFCs, or brokers).
   - **What could change (`8` LIVE `MACRO_SCENARIO` themes):** Explicit shock, transmission path, time horizon, counterforce, and failure condition (including balanced dual-citation **Transition Watch**).
3. **Citation Integrity & Verbatim Honesty (`scripts/verify-citations.mjs`)**
   Every citation explicitly separates:
   - **`VERIFIED_EXCERPT` (`772`):** Programmatically verified verbatim text copied from a specific `#page=N` of the linked primary filing PDF (enforced by SHA-256 attestation in CI).
   - **`LATTICE_SUMMARY` (`440`):** Honest plain-English synthesis backed by verified filing pages — rendered **without quotation marks** and **never** with a fake "Verified" badge.
   All links resolve to permanent direct primary documents (`nsearchives.nseindia.com`, permanent BSE `AttachHis/`, or official company IR PDFs — `0` generic `/get-quote/equity/` pages and `0` ephemeral `AttachLive/` links, enforced in CI).
4. **Light-First Editorial System (*Alabaster & Mineral Atelier*) & Hand-Drawn Technical Ink**
   Warm Alabaster (`#F7F4EE`) canvas, Soft Ivory (`#FDFCF9`) cards, Soft Linen (`#F0EBE1`) citation wells, Deep Sumi Ink (`#1C1F24`, 16.11:1 WCAG AAA), Deep Prussian Indigo (`#1E4466`) accent, `Newsreader` + `Inter` (`tabular-nums`), **16 hand-drawn charcoal & Prussian-indigo technical pen-and-ink illustrations** (`assets/illustrations/sketch_*.png`, normalized pure `#FFFFFF` ground blending invisibly via `mix-blend-mode: multiply`), quiet muted `#5A606A` secondary `₹` EOD prices (zero candlestick charts), and bespoke folded-map / lens / winding-trail navigation icons (**`Atlas · Search · Trails`**).
5. **Three-Level Progressive Disclosure & Three Separate Transparent Dimensions**
   - **Level 1 (Discovery):** Asymmetric editorial Home with Urbanisation lead card, curated themes, `Across Industries` strip, full 106-theme Directory (`#/themes`), and company-first Theme pages with clean collapsed rows (zero pill clutter).
   - **Level 2 (Understanding):** Expanding a company shows one compact plain-English 3-fact line (**Evidence**, **Share of business**, **Stage** — never collapsed into an opaque composite score), a crisp 2-sentence factual summary, and strictly **1 or 2** single-line source links.
   - **Level 3 (Evidence Verification):** Clicking a source opens a native `<dialog>` reader (automatically closed on browser Back) displaying the verified excerpt or Lattice summary, filing period, context, and a pinned direct **`Open PDF ↗`** / **`Open disclosure ↗`** link.
6. **Forensic Credibility Gates (`test_abb_march_2026.py`)**
   - **Canonical Test Case #0 — ABB India March 1, 2026 Robotics Divestiture:** Blocks resurrection from ABB's April 9, 2026 CY25 Annual Report (`fiscal_period_end_date <= exit_effective_date`), excludes unlisted fellow subsidiary `B&R India`, preserves ABB India's retained Automation/Electrification/Motion/Grid themes, and keeps `ABB` cleanly archived as exited in `Robotics`.
   - **Canonical Test Case #1 — Sona Comstar Q2 FY27 Reconciliation (`SONACOMS`):** Grounded directly in Q2 FY27 Investor Presentation Slide 13 (`#page=14`: **₹9 billion / ₹900 crore**, `4%` rounded of ₹251 billion 10-year net order book across 5 programs), Earnings Call Transcript (`#page=16`), and Press Release (`#page=2`) — classified **`Orders secured`** (`SCALING_ORDER_BOOK`) while holding **`Small (<5%)`** on current realized revenue (1% FY26 & H1 FY27).
7. **`$0/mo` Personal Local-First Stack & Replaceable NSE MCP Data Port**
   Native `npm` workspaces, Python 3.9+ stdlib, local SQLite 3.54 (`FTS5` + Recursive CTEs), Vite static PWA bundle, and a swappable `MarketDataProvider` port (`services/market-data`) syncing all **500 / 500** NIFTY 500 EOD quotes via Official NSE Bhavcopy MCP (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) with compound corporate-action adjustment (verified live on `BOSCHLTD` simultaneous 3:1 bonus + 5:1 split), fail-closed `CommercialLicenseRequiredError` guards, and a hard Zero-AI-Training air-gap isolating market quotes from `services/classifier/`.

---

## Repository Layout

```text
lattice/
├── apps/
│   └── web/                  # Stage 1 Light-First Mobile-First Editorial PWA (Vite + React 19 + TS)
│       ├── public/data/      # Compiled 500-company atlas-snapshot.json & 500/500 live quotes-latest.json
│       ├── public/illustrations/ # 16 pure-white hand-drawn technical ink sketches (mix-blend-mode: multiply)
│       ├── public/themes/    # 12 archival daylight editorial theme plates (1152x864, 4:3)
│       └── src/              # AppShell, HomeAtlas, ThemeDirectory, ThemeDetail, ValueChain, Search, Trails, CompanyProfile
├── packages/
│   ├── tokens/               # Light-first Alabaster & Mineral Atelier CSS/JS tokens + WCAG AAA/AA tests
│   ├── contracts/            # Strict 3-axis contracts, direct-source URL guards, MarketDataProvider port & lexicon guard
│   └── ontology/             # Official 500-company roster, 106-theme catalogue, nifty500-atlas.json & decoupled search engine
├── services/
│   ├── classifier/           # Python 3.9+ stdlib 3-axis engine, forensic regression tests & SQLite 3.54 snapshot builder
│   └── market-data/          # Replaceable MarketDataProvider port + Official NSE MCP Bhavcopy + 500-symbol sync-eod.mjs
├── assets/
│   ├── illustrations/        # 16 canonical 512x512 hand-drawn pen-and-ink technical spot illustrations
│   └── themes/               # 12 canonical daylight editorial concept plates
├── docs/
│   ├── audits/               # Coverage diagnostic, citation integrity report, second-review audit & JSON audit ledgers
│   ├── architecture/         # System architecture, local data pipeline, LCE v3.1 engine, ontology & GitHub program
│   ├── research/             # Complete 106-theme catalogue, Independent Reality Audit, verified URL ledger & forensic studies
│   ├── ux/                   # Light-first UX architecture, wireframe specs, visual asset guide & multi-viewport UI QA report
│   └── wireframes/           # 5 verified light-first mobile storyboard wireframes (wireframe_01..05.png)
├── scripts/
│   ├── verify-citations.mjs  # Automated CI citation integrity, SHA-256 verbatim attestation & UI honesty guard
│   ├── check-lexicon.mjs     # Zero-dependency Neutral Editorial Lexicon guard (CI + local)
│   ├── seed-github.sh        # Idempotent Phase A seeder for labels, M0–M4 milestones & 25 scoped issues
│   └── setup-project-v2.sh   # Idempotent Phase B GitHub Projects v2 board & custom field sync
├── DISCLAIMER.md             # SEBI non-advisory notice + Official NSE MCP Dec 2026 personal-use & no-AI-training terms
└── CONTRIBUTING.md           # Editorial neutrality, 3-axis integrity & zero-paid-infra contribution guidelines
```

---

## Audit & Verification Reports (`docs/audits/`)

- [Before/After NIFTY 500 Coverage & Search Diagnostic](docs/audits/coverage-diagnostic.md)
- [Citation Integrity & Sona/ABB/MTAR Forensic Report](docs/audits/citation-integrity-report.md)
- [Independent Second-Review Economic & Factual Audit (incl. Journey #6 Reader Test Script)](docs/audits/second-review-audit.md)
- [Complete Plain-English Theme Catalogue (`106` LIVE · `15` Deferred · `8` Rejected)](docs/research/theme-catalogue.md)
- [Multi-Viewport Live Browser UI QA Report (`360×800`, `390×844`, `768×1024`, `1440×900`)](docs/ux/ui-critic.md)
- [`v0.5.0` (Phase 5) Desktop & Mobile Screenshot Gallery (`20` captures)](docs/screenshots/v0.5.0/README.md)

---

## Legal & Data Licensing Notice

Lattice is strictly an educational, personal corporate-disclosure research tool and is **not** SEBI-registered investment advice or a commercial market-data product. See [DISCLAIMER.md](DISCLAIMER.md) for full SEBI non-advisory boundaries and Official NSE India MCP personal-use / no-AI-training terms.
