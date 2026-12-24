# Lattice

**A personal, light-first, mobile-first PWA atlas for exploring Indian NSE 500 businesses across 16 real-economy theme archetypes, causal value chains, and verifiable primary corporate disclosures.**

> **Stage 1 Live Local PWA Ready (Phase 4 Editorial Redesign):** Lattice runs locally (`npm run dev` or `npm run build && npm run preview`) with **12 deeply verified, variable-membership NSE 500 Launch Theme Cards** (**50 live-verified NSE 500 issuers, 71 active memberships, 2 archived corporate exits**), **12 hand-drawn technical pen-and-ink spot illustrations** (`mix-blend-mode: multiply` over warm paper), **129/129 live HTTP-verified direct primary document URLs** (`126 DIRECT_PDF` + `3 DIRECT_FILING_PAGE`, zero generic ticker quote pages), **50/50 live Official NSE Bhavcopy MCP EOD quotes**, an independent economic-reality audit (`docs/research/independent-reality-audit.md`), and multi-round mobile/desktop live browser QA (`docs/ux/ui-critic.md`).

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
# Run the full verification suite (all JS workspaces + Python classifier + lexicon guard)
npm test

# Typecheck & build Stage 1 PWA
npm run typecheck && npm run build

# Rebuild local SQLite 3.54 (FTS5 + Recursive CTEs) & apps/web/public/data/atlas-snapshot.json
npm run build:snapshot

# Refresh secondary EOD quotes live via Official NSE Bhavcopy MCP (personal mode only)
npm run sync:eod

# Optional live read-only Official NSE Bhavcopy MCP test
LATTICE_RUN_LIVE_MCP_TEST=1 node --test services/market-data/test/market-data.test.mjs
```

---

## Core Design & Editorial Principles

1. **Curiosity & Comprehension First — Prices Visually Secondary**
   Lattice is built for discovering economically meaningful relationships across businesses and verifying them directly in primary BSE/NSE disclosures. Daily EOD `₹` prices sit quietly in muted stone ink (`#5A606A`) by default—zero candlestick charts, zero advisory ratings, zero permanent desktop sidebars, and a calm 3-tab navigation (**`Atlas · Search · Trails`**) using bespoke folded-map, lens, and winding-trail line icons.
2. **Light-First Editorial System (*Alabaster & Mineral Atelier*) & Hand-Drawn Technical Ink**
   Warm Alabaster (`#F7F4EE`) canvas, Soft Ivory (`#FDFCF9`) cards, Soft Linen (`#F0EBE1`) citation wells, Deep Sumi Ink (`#1C1F24`, 16.11:1 WCAG AAA), Deep Prussian Indigo (`#1E4466`) signature accent, `Newsreader` + `Inter` (`tabular-nums`), and subtle hand-drawn charcoal & Prussian-indigo technical pen-and-ink spot illustrations (`assets/illustrations/sketch_*.png`) blended seamlessly onto warm paper via `mix-blend-mode: multiply`. Dedicated Warm Stone-Amber (`#F7E8D0` / `#623B0C`) frames Archetype #13 (**Transition Watch**).
3. **Three-Level Progressive Disclosure & Three Separate Transparent Dimensions**
   - **Level 1 (Discovery):** Immediate 3-column desktop Theme Index + `Across Industries` strip above the fold; company-first Theme pages with clean collapsed rows (name, plain-English role, quiet `₹` price — zero pill clutter).
   - **Level 2 (Understanding):** Expanding a company reveals one compact plain-English 3-fact strip (**Evidence**, **Share of business**, **Stage** — never collapsed into a single score), a crisp 2-sentence factual summary, and strictly **1 or 2** single-line primary source links.
   - **Level 3 (Evidence Verification):** Clicking a source opens a native `<dialog>` reader displaying the highlighted excerpt, filing context, and a direct **`Open PDF ↗`** / **`Open disclosure ↗`** link to the exact BSE/NSE/IR document (`0` generic stock-quote pages, enforced in CI).
   All initial numeric rules and thresholds remain explicitly tagged `HYPOTHESIS_UNVALIDATED` until empirically tested against automated full-filing parses and independent human review. Realized materiality never divides multi-year order books or capex by 1-year revenue (stock-vs-flow invariant enforced in `services/classifier`).
4. **Variable Evidence-Driven Theme Membership**
   Underlying primary disclosure evidence—never an arbitrary fixed stock count—determines roster size (currently ranging from 4 to 7 active issuers across the 12 launch themes), grouped cleanly by Commercial Maturity alongside collapsible archival disclosure footers for recent exits and demergers.
5. **Forensic Credibility Gates (`test_abb_march_2026.py`)**
   - **Canonical Test Case #0 — ABB India March 1, 2026 Robotics Divestiture:** Effective March 1, 2026, ABB India transferred its Robotics division via slump sale for ₹1,568.20 Cr (Ind AS 105 Discontinued Operations). Even when ABB India circulated its CY25 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) on April 9, 2026 (39 days post-exit), Lattice's epoch gate (`fiscal_period_end_date <= exit_effective_date`) blocks resurrection into active Robotics, excludes unlisted fellow subsidiary `B&R India`, preserves ABB India's retained Electrification, Motion, Process Automation, MV/LV Grid, and Bengaluru IE5 magnet-free motor themes, and leaves **6 verified active NIFTY 500 businesses** in `thm_robotics` (`SIEMENS`, `CRAFTSMAN`, `SONACOMS`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`) plus **1 archived exit (`ABB`)**.
   - **Canonical Test Case #1 — Sona Comstar Q2 FY27 Order-Book Upgrade (`SONACOMS`):** Independently audited Q2 FY27 disclosures (Oct 26, 2026; ₹25,100 Cr net order book, ~4% / ~₹1,004 Cr Robotics & Physical AI across 5 contracted programs; early-ramp quarterly revenue `<5%`) upgrade Sona Comstar from `Pilot / MoU / R&D` to **`Scaling / Order Book`** while honestly keeping `Financial Materiality = Minor (<5%)`.
6. **Exact Direct Primary Document Links & Independent Economic Reality Audit**
   Every active membership surfaces strictly **1 or 2** non-padded primary-source citations (paired `Legacy Exposure` + `Disclosed Pivot` citations for Archetype #13 *Transition Watch*) linked directly to HTTP-verified BSE/NSE/company PDF filings (`129/129` verified in [verified-source-urls.md](docs/research/verified-source-urls.md), zero generic `/get-quote/equity/` pages). Every company-theme claim across all 12 launch themes was independently challenged against live public filings in [independent-reality-audit.md](docs/research/independent-reality-audit.md).
7. **`$0/mo` Personal Local-First Stack & Replaceable NSE MCP Data Port**
   Built for local execution on personal hardware (native `npm` workspaces, Python 3.9+ stdlib, local SQLite 3.54 `FTS5` + Recursive CTEs, Vite static PWA bundle). Free EOD quotes sit behind a swappable `MarketDataProvider` port (`services/market-data`) supporting the official NSE Bhavcopy MCP server (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) with compound corporate-action adjustment (verified live on `BOSCHLTD` simultaneous 3:1 bonus + 5:1 split) and UDiFF CSV fallbacks, fail-closed `CommercialLicenseRequiredError` guards, and a hard Zero-AI-Training air-gap isolating market quotes from `services/classifier/`.

---

## 12 Launch Theme Cards (`apps/web`)

1. **Robotics & Autonomous Systems** (`6 active · 1 exited`) — `SIEMENS`, `CRAFTSMAN`, `SONACOMS`, `ZENTEC`, `BHARATFORG`, `TATAELXSI` (+ archived `ABB`)
2. **Precision Engineering & Components** (`6 active`) — `MTARTECH`, `SCHAEFFLER`, `BHARATFORG`, `CRAFTSMAN`, `ELECON`, `SONACOMS`
3. **EV Components & Powertrain** (`6 active`) — `SONACOMS`, `UNOMINDA`, `ENDURANCE`, `MOTHERSON`, `EXIDEIND`, `KAYNES`
4. **Semiconductor OSAT & ESDM** (`6 active`) — `KAYNES`, `CGPOWER`, `AMBER`, `DIXON`, `SYRMA`, `DATAPATTNS`
5. **Transformer & Power Grid Bottlenecks** (`7 active · 1 demerged`) — `POWERINDIA`, `ENRIN`, `GVT&D`, `APARINDS`, `CGPOWER`, `TARIL`, `ABB` (+ archived `SIEMENS` HV Grid)
6. **Data-Centre Power & Cooling** (`7 active`) — `MTARTECH`, `CUMMINSIND`, `BLUESTARCO`, `ABB`, `HONAUT`, `POWERINDIA`, `SIEMENS`
7. **Rare-Earth-Free Motors & Critical De-Risking** (`5 active`) — `SONACOMS`, `UNOMINDA`, `ABB`, `CGPOWER`, `GMDCLTD`
8. **China+1 Manufacturing Shift** (`7 active`) — `DIVISLAB`, `NAVINFLUOR`, `SRF`, `PIIND`, `DIXON`, `SONACOMS`, `SYRMA`
9. **Falling Crude Oil Beneficiaries** (`5 active · inverse ONGC excluded`) — `INDIGO`, `BERGEPAINT`, `ASIANPAINT`, `PIDILITIND`, `MRF`
10. **Transition Watch — Structural Tech & Energy Shifts** (`5 active · Archetype #13 dual citations`) — `EXIDEIND`, `BOSCHLTD`, `CASTROLIND`, `TCS`, `INFY`
11. **Negative Working Capital & Pricing Power** (`5 active · TRENT/INDIGO excluded`) — `CDSL`, `COLPAL`, `BRITANNIA`, `NESTLEIND`, `HINDUNILVR`
12. **Railway Modernisation & Rolling Stock** (`6 active`) — `TITAGARH`, `RVNL`, `JWL`, `SIEMENS`, `SONACOMS`, `ABB`

---

## Repository Layout

```text
lattice/
├── apps/
│   └── web/                  # Stage 1 Light-First Mobile-First Editorial PWA (Vite + React 19 + TS)
│       ├── public/data/      # Compiled atlas-snapshot.json & live 50-symbol quotes-latest.json
│       ├── public/illustrations/ # 12 pure-white hand-drawn technical ink sketches (mix-blend-mode: multiply)
│       ├── public/themes/    # 12 archival daylight editorial theme plates (1152x864, 4:3)
│       └── src/              # AppShell, HomeAtlas, ThemeDetail, ValueChain, Search, Trails, CompanyProfile
├── packages/
│   ├── tokens/               # Light-first Alabaster & Mineral Atelier CSS/JS tokens + WCAG AAA/AA tests
│   ├── contracts/            # Strict 3-axis contracts, direct-source URL guards, MarketDataProvider port & lexicon guard
│   └── ontology/             # 16 Archetypes, 30 NIFTY 500 themes, launch-dataset.json (12 themes / 50 issuers / 129 direct URLs)
├── services/
│   ├── classifier/           # Python 3.9+ stdlib 3-axis engine, ABB Mar 2026 & SONACOMS Q2 FY27 tests, SQLite 3.54 snapshot builder
│   └── market-data/          # Replaceable MarketDataProvider port + Official NSE MCP Bhavcopy + live sync-eod.mjs + commercial guard
├── assets/
│   ├── illustrations/        # 12 canonical 512x512 hand-drawn pen-and-ink technical spot illustrations
│   └── themes/               # 12 canonical daylight editorial concept plates
├── docs/
│   ├── architecture/         # System architecture, local data pipeline, LCE v3.1 engine, ontology & GitHub program
│   ├── research/             # Independent Reality Audit, 129-URL verification ledger, ABB/Q2 FY27 forensics, NSE MCP probe & palette study
│   ├── ux/                   # Light-first UX architecture, wireframe specs, visual asset guide & live UI QA critique
│   └── wireframes/           # 5 verified light-first mobile storyboard wireframes (wireframe_01..05.png)
├── scripts/
│   ├── check-lexicon.mjs     # Zero-dependency Neutral Editorial Lexicon guard (CI + local)
│   ├── seed-github.sh        # Idempotent Phase A seeder for labels, M0–M4 milestones & 25 scoped issues
│   └── setup-project-v2.sh   # Idempotent Phase B GitHub Projects v2 board & custom field sync
├── DISCLAIMER.md             # SEBI non-advisory notice + Official NSE MCP Dec 2026 personal-use & no-AI-training terms
└── CONTRIBUTING.md           # Editorial neutrality, 3-axis integrity & zero-paid-infra contribution guidelines
```

---

## Execution Roadmap (`M0` – `M4` · Project v2 Board Live)

- **M0 (Done — `7/7` issues closed):** Private repo `katic5/lattice`, native `npm` workspaces, light-first palette tokens, 3-axis contracts & ontology, Python classifier + Canonical ABB March 2026 Divestiture Test, replaceable Official NSE MCP adapter, specs, and wireframes.
- **M1 (In Progress):** Independent economic reality audit (`#11`, initial 12-theme/50-issuer audit completed in `docs/research/independent-reality-audit.md`) + local `$0/mo` BSE/NSE Single Filing System fetchers & `pypdfium2`/`Docling`/`Arelle` byte-exact PDF anchoring.
- **M2:** Empirical validation of all `HYPOTHESIS_UNVALIDATED` 3-axis rules on automated full-filing parses and independent human review across all 16 archetypes.
- **M3 (MVP Live Locally):** Stage 1 Light-First Mobile-First PWA (`apps/web`) shipped locally with 12 verified themes, 12 daylight plates, live NSE MCP EOD quotes, inline max-2 citation reader, vertical causal value-chain explorer, smart multi-lens search, Transition Watch, Full Business Maps, and local Trails notebook; expandable to 15 themes & free static deployment.
- **M4:** Scale to all 500 NIFTY 500 businesses × 30 themes (16 archetypes), automated post-close NSE MCP EOD & Reg-30 corporate-action delta sync, stratified empirical audit, Personal Beta, and Commercial License Swap Gate.

---

## Legal & Data Licensing Notice

Lattice is strictly an educational, personal corporate-disclosure research tool and is **not** SEBI-registered investment advice or a commercial market-data product. See [DISCLAIMER.md](DISCLAIMER.md) for full SEBI non-advisory boundaries and Official NSE India MCP personal-use / no-AI-training terms.
