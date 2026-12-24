# Lattice

**A personal, light-first, mobile-first PWA atlas for exploring Indian NSE 500 businesses across 16 real-economy theme archetypes, causal value chains, and verifiable primary corporate disclosures.**

> **Stage 1 Status (Milestone M0 Foundation):** Core zero-dependency packages (`@lattice/tokens`, `@lattice/contracts`, `@lattice/ontology`), the local Python 3-axis classification engine + SQLite 3.54 store (`services/classifier`), the replaceable Official NSE MCP EOD adapter (`services/market-data`), light-first editorial wireframes (`docs/wireframes/`), and daylight theme artwork (`assets/themes/`) are live and test-verified. `apps/web/` is intentionally held as a documented Milestone M3 stub pending wireframe review.

---

## Core Design Principles

1. **Curiosity & Comprehension First — Prices Visually Secondary**
   Lattice is built to help readers discover unexpected, economically meaningful relationships between businesses and verify them directly in primary BSE/NSE disclosures. Daily EOD `₹` prices sit quietly in muted stone ink (`#5A606A`) as secondary context—with zero candlestick charts, zero advisory ratings, and a calm 3-tab mobile dock (**`Atlas · Search · Trails`**).
2. **Light-First Editorial System (*Alabaster & Mineral Atelier*)**
   Warm Alabaster (`#F7F4EE`) stage canvas, Soft Ivory (`#FDFCF9`) cards, Soft Linen (`#F0EBE1`) citation wells, Deep Sumi Ink (`#1C1F24`, 16.11:1 WCAG AAA), Deep Prussian Indigo (`#1E4466`) accent, and 6 mineral/botanical pastel families (`F1`–`F6`, all `>= 8.10:1 AAA`) spanning all 16 theme archetypes—including dedicated Warm Stone-Amber (`#F7E8D0` / `#623B0C`) for Archetype #13 (**Transition Watch**). Natural daylight photography uses Split-Frame Folio Cards and Inset Daylight Plates with zero text over photography.
3. **Three Separate Transparent Dimensions (No Opaque Composite Score)**
   Every `(company, theme)` classification is surfaced across three distinct, unblended axes:
   - **Evidence Certainty:** `Audited / Statutory` · `Filing Disclosed` · `Early Disclosure` · `Exited / Divested` · `Insufficient / Excluded`
   - **Financial Materiality:** `Primary (>25%)` · `Meaningful (5–25%)` · `Minor (<5%)` · `Undisclosed (<10% Ind-AS)` · `None / Exited`
   - **Commercial Maturity:** `At Scale` · `Scaling / Order Book` · `Pilot / MoU / R&D` · `Divested / Winding Down`
   All initial numeric rules and thresholds are explicitly tagged `HYPOTHESIS_UNVALIDATED` until empirically tested against real primary filings and independent human review.
4. **Variable Evidence-Driven Theme Membership**
   Underlying disclosure evidence—never an arbitrary fixed stock count—determines roster size. Active companies are grouped transparently by Commercial Maturity and Financial Materiality, alongside a collapsed archival disclosure footer for recent exits and divestitures.
5. **Canonical Credibility Gate — ABB India March 1, 2026 Robotics Divestiture (`test_abb_march_2026.py`)**
   Effective **March 1, 2026**, ABB India executed a Business Transfer Agreement transferring its Robotics division via slump sale for ₹1,568.20 Cr (booked under Ind AS 105 Discontinued Operations in Q1 CY26). Even when ABB India circulated its CY25 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) on **April 9, 2026 (39 days post-exit)**, Lattice's epoch gate (`fiscal_period_end_date <= exit_effective_date`) prevents resurrection into active Robotics, excludes unlisted fellow subsidiary `B&R India`, preserves ABB India's retained Electrification/Motion/Process Automation/MV-LV Grid themes, and leaves **6 verified active NIFTY 500 businesses** in `thm_robotics` (`SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`) plus **1 archived exit (`ABB`)**.
6. **In-Context Max-2 Verifiable Citations**
   Every active membership surfaces strictly **1 or 2** non-padded verbatim citations anchored to primary filings (Annual Reports, Quarterly Presentations, SEBI Reg-30 disclosures, XBRL notes). Multi-theme businesses (e.g., Sona Comstar across Robotics, EV Components, and Railway Modernisation) display distinct, context-specific theses and 3-axis labels under each theme.
7. **`$0/mo` Personal Local-First Stack & Replaceable NSE MCP Data Port**
   Built for local execution on standard personal hardware (Node.js native `npm` workspaces, Python 3.9+ stdlib, local SQLite 3.54 `FTS5` + `JSON` + Recursive CTEs, static/free-tier Stage 1 PWA hosting). Free EOD quotes sit behind a swappable `MarketDataProvider` port (`services/market-data`) supporting the official NSE Bhavcopy MCP server (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) and NSE/BSE UDiFF CSV fallbacks, with fail-closed `CommercialLicenseRequiredError` guards and a strict Zero-AI-Training air-gap isolating market quotes from `services/classifier/`.

---

## Repository Layout

```text
lattice/
├── packages/
│   ├── tokens/               # Light-first Alabaster & Mineral Atelier CSS/JS tokens + WCAG AAA/AA contrast tests
│   ├── contracts/            # Strict 3-axis contracts, variable ThemeCard, max-2 Citation, MarketDataProvider port & lexicon guard
│   └── ontology/             # 16 Theme Archetypes, 30 NIFTY 500 themes, value-chain edges & post-ABB March 2026 verified seed
├── services/
│   ├── classifier/           # Python 3.9+ stdlib 3-axis engine, ABB Mar 2026 epoch tests, adversarial invariants & SQLite 3.54 FTS5/CTE store
│   └── market-data/          # Replaceable MarketDataProvider port + Official NSE MCP Bhavcopy + UDiFF CSV + commercial guard + SQLite EOD cache
├── apps/
│   └── web/                  # Stage 1 Light-First Mobile PWA stub (implementation scheduled for M3 after wireframe review)
├── docs/
│   ├── architecture/         # System architecture, local data pipeline, LCE v3.1 engine, critic audit, ontology & GitHub program
│   ├── research/             # ABB Mar 2026 forensic audit, Official NSE MCP live probe & Light-First palette contrast study
│   ├── ux/                   # Light-first UX architecture, wireframe specs & visual asset pipeline spec
│   └── wireframes/           # 5 verified light-first mobile storyboard wireframes (wireframe_01..05.png)
├── assets/
│   └── themes/               # 4 verified daylight editorial concept artworks (4:3, L in [0.32, 0.78])
├── scripts/
│   ├── check-lexicon.mjs     # Zero-dependency Neutral Editorial Lexicon guard (CI + local)
│   ├── seed-github.sh        # Idempotent Phase A seeder for labels, M0–M4 milestones & 25 scoped issues
│   └── setup-project-v2.sh   # Optional Phase B GitHub Projects v2 board & custom field sync
├── DISCLAIMER.md             # SEBI non-advisory notice + Official NSE MCP Dec 2026 personal-use & no-AI-training terms
└── CONTRIBUTING.md           # Editorial neutrality, 3-axis integrity & zero-paid-infra contribution guidelines
```

---

## Wireframes & Light-First Visual Direction

### Mobile Wireframe Storyboards (`docs/wireframes/`)
1. [01 — Home ("Economy Atlas · NSE 500")](docs/wireframes/wireframe_01_home.png)
2. [02 — Robotics Theme View (6 Active + Archived ABB Exit)](docs/wireframes/wireframe_02_robotics_card.png)
3. [03 — Inline 3-Axis & Max-2 Citation Drawer (Sona Comstar)](docs/wireframes/wireframe_03_stock_citation_drawer.png)
4. [04 — Causal Value-Chain Trail & Cross-Sector Connection (MTAR)](docs/wireframes/wireframe_04_value_chain_rabbit_hole.png)
5. [05 — Smart Search & Multi-Lens Explorer](docs/wireframes/wireframe_05_search_explorer.png)

### Daylight Editorial Theme Artworks (`assets/themes/`)
- [Industrial Robotics & Autonomous Systems](assets/themes/theme_robotics.png) (`F1 Dusty Periwinkle`)
- [Precision Engineering & Components](assets/themes/theme_precision_engineering.png) (`F2 Olive-Sand Linen`)
- [China+1 Manufacturing Shift](assets/themes/theme_china_plus_one.png) (`F3 Botanical Sage`)
- [Transformer & Power Grid Bottlenecks](assets/themes/theme_clean_energy_grid.png) (`F1 Dusty Periwinkle`)

---

## Local Quickstart (`$0/mo` — Zero External Paid Services)

**Requirements:** Node.js `>= 22` (`npm >= 10`), Python `>= 3.9`, SQLite `>= 3.35` (verified on macOS Apple Silicon with Node `v26.15.1`, Python `3.9.6`, SQLite `3.54.0`).

```bash
# Run the full verification suite (all JS workspaces + Python classifier + lexicon guard)
npm test

# Individual checks
npm run test:js        # @lattice/tokens, @lattice/contracts, @lattice/ontology, @lattice/market-data
npm run test:py        # Python 3-axis engine, Canonical ABB Mar 2026 Test #0 & SQLite FTS5/CTE invariants
npm run lint:lexicon   # Neutral editorial vocabulary check across all repository text files

# Optional live read-only Official NSE Bhavcopy MCP health & bulk-quote check (personal mode only)
LATTICE_RUN_LIVE_MCP_TEST=1 node --test services/market-data/test/market-data.test.mjs
```

---

## Execution Roadmap (`M0` – `M4`)

- **M0 (Current):** Private repo `katic5/lattice`, native `npm` workspaces, light-first palette tokens, 3-axis contracts & ontology, Python classifier + Canonical ABB March 2026 Divestiture Test, replaceable Official NSE MCP adapter, specs, and wireframes.
- **M1:** Local `$0/mo` BSE/NSE Single Filing System + CRISIL/ICRA fetchers, `pypdfium2`/`Docling`/`Arelle` parsers, 100% verbatim quote anchoring, and a 50-stock independent human-reviewed disclosure set.
- **M2:** Empirical validation of all `HYPOTHESIS_UNVALIDATED` 3-axis rules on real disclosures, non-padding max-2 atomic faithfulness verification, Transition Watch dual citations, Ind-AS 107 Macro/Commodity, and Negative Working Capital anti-distress guards.
- **M3:** Stage 1 Light-First Mobile PWA (`apps/web`) covering 15 variable-membership NSE 500 themes, quiet secondary `₹` EOD quotes, inline citation drawers, vertical value-chain trails, and smart search on `$0/mo` static hosting.
- **M4:** Scale to all 500 NIFTY 500 businesses × 30 themes (16 archetypes), automated post-close NSE MCP EOD & Reg-30 corporate-action delta sync, stratified empirical audit, Personal Beta, and Commercial License Swap Gate.

To create and sync the optional GitHub Projects v2 board once `project` OAuth scope is granted:

```bash
gh auth refresh -h github.com -s project && bash scripts/setup-project-v2.sh
```

---

## Legal & Data Licensing Notice

Lattice is strictly an educational, personal corporate-disclosure research tool and is **not** SEBI-registered investment advice or a commercial market-data product. See [DISCLAIMER.md](DISCLAIMER.md) for full SEBI non-advisory boundaries and Official NSE India MCP personal-use / no-AI-training terms.
