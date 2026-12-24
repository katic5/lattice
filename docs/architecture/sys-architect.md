# Lattice — Local-First Personal System Architecture Specification (v3 — Stage 1 PWA · `$0/mo`)

**Role:** Principal System & Cloud Architect (`@sys-architect`)  
**Scope:** Stage 1 Mobile-First Light-Editorial PWA (`apps/web`), Zero-Paid-Infrastructure Local-First Stack (`$0/mo`), SQLite 3.54 Schema & Query Engine, Replaceable Free EOD Market Data (`MarketDataProvider` + Official NSE MCP), 3-Axis Transparent Classification Storage, Local Open-Source Pipeline, and SEBI RA / NSE MCP Legal Guardrails  
**Active Universe:** India **NIFTY 500 (NSE 500)** across all **16 User Theme Archetypes** with **variable evidence-driven membership** (zero arbitrary fixed stock counts; zero opaque single scores; zero paid infrastructure commitments).  
**Swarm Cross-Contract Synchronization:** Verified against Founder Directives (`#55`), Official NSE MCP Research (`#56`, `#58`) & Live Code (`#68`), Root Repo Scaffold (`#57`), *Alabaster & Mineral Atelier* Light-First Palette (`#59`), ABB March 2026 Forensic Audit (`#61`), Execution Roadmap (`#62`), Data Pipeline v3 (`#65`), UX Architecture v4 (`#66`), and LCE v3 (`#67`).

---

## 0. Executive Architectural Summary & Core Design Principles

Lattice is built initially as a **personal, local-first economic research atlas** for Indian NIFTY 500 businesses — prioritizing **curiosity, comprehension, verifiable primary-source filings, and independent reasoning** over brokerage clutter, paid cloud servers, or black-box rankings. Stock prices and daily changes are treated strictly as **secondary contextual metadata**.

Every architectural choice below is tailored directly to the founder's verified local environment (**Apple Silicon `arm64` Mac, 16 GB RAM, `node v26.15.1`, `npm 11.21.3`, `python3 3.9.6`, `sqlite3 3.54.0`, `gh 2.108.0`, `git 2.54.0` — no Docker, Postgres daemon, `pnpm`, or `uv` required**) and enforces six hard principles:

1. **Zero Paid Infrastructure (`$0/mo`) & Local-First Simplicity:** All filing parsing, 3-axis classification, SQLite 3.54 indexing (WAL + FTS5 + JSON1 + Recursive CTEs), and daily EOD quote syncing run cleanly on the local Apple Silicon machine using Node 26 + Python 3.9+ stdlib + open-source tools. The Stage 1 Mobile-First PWA (`apps/web`) consumes pre-compiled, compact static JSON bundles hosted locally or on free static tiers (`Cloudflare Pages Free` / `Vercel Hobby`) — eliminating paid cloud databases, Redis clusters, GPU containers, and paid commercial data subscriptions during personal validation.
2. **Stage 1 Only — Light-First Editorial Mobile PWA (`apps/web`):** Native mobile apps (Expo / Swift / Kotlin) are intentionally deferred. The Stage 1 PWA implements the *Alabaster & Mineral Atelier* light-first design system (`#59`: `#F7F4EE` Warm Alabaster canvas, `#FDFCF9` Soft Ivory cards, `#1C1F24` Sumi Ink typography, `#5A606A` quiet secondary `₹` prices, `#1E4466` Deep Prussian Indigo accent, 6 mineral/botanical pastel families across all 16 archetypes, Split-Frame Folio photography with zero heavy dark scrims, and calm `Atlas · Search · Trails` navigation).
3. **3 Separate Transparent Classification Dimensions & Hypothesis Honesty:** Lattice dismantles single opaque scores and false precision. Every `(company, theme)` relationship exposes **three strictly separate axes** — **`Evidence Certainty`**, **`Financial Materiality`**, and **`Commercial Maturity`** — alongside explicit `hypothesis_status` (`HYPOTHESIS_UNVALIDATED` until empirically verified against real disclosures and independent human review) and **variable theme membership** (e.g., **6 active NIFTY 500 companies + 1 archived exit (`ABB`)** in Robotics rather than an artificial 10-stock slot count).
4. **Epoch-Aware Corporate-Action Integrity (Verified on ABB India March 1, 2026 Exit):** As demonstrated in Canonical Test Case #0 (`#61`), ABB India divested its Robotics division effective **March 1, 2026** (slump sale for ₹1,568.20 Cr, Ind AS 105 Discontinued Operations), yet dispatched its CY25 Annual Report (`fiscal_period_end_date = 2025-12-31`) **39 days later on April 9, 2026**. The schema and classifier gate periodic disclosures on `fiscal_period_end_date <= event_effective_date` so historical Annual Reports can never resurrect divested businesses, cleanly archiving `ABB` as `EXITED_DIVESTED` in Robotics while preserving its continuing Electrification, Motion, and Process Automation themes.
5. **Replaceable Free EOD Market Data (`MarketDataProvider` Port + Official NSE MCP):** Uses NSE's open, no-auth `nse-bhavcopy` MCP server (`https://mcp.nseindia.in/bhavcopy/cm/mcp`, `25` live tools, `10` sequential `get_bulk_quote` batches of 50 symbols = full NIFTY 500 in ~12s) behind a clean hexagonal port with local UDiFF CSV fallbacks and a commercial stub. Because NSE restricts browser CORS to `*.nseindia.*` domains, syncing runs locally **once per trading day after 18:30 IST** into local SQLite -> static `quotes-latest.json` (~35 KB gz).
6. **Hard Legal Air-Gaps (NSE MCP Terms `15/12/2026` & SEBI RA Boundaries):**
   - **Fail-Closed Commercial Guard:** Any non-commercial adapter (`nse-mcp`, `bhavcopy-csv`, `fixture`) throws `CommercialLicenseRequiredError` when `LATTICE_DEPLOYMENT_MODE=commercial` or `LATTICE_ENV=commercial`.
   - **Zero-AI-Training Air-Gap:** Per NSE's December 15, 2026 Terms of Use prohibiting AI/ML training on NSE MCP data, `services/classifier/` never reads `eod_quotes` — prices are strictly read-only secondary visual metadata.
   - **Neutrality Lexicon CI Guard:** `scripts/check-lexicon.mjs` and `packages/contracts/src/lexicon-guard.mjs` reject advisory or hype language automatically on every test run and PR.

### High-Level Local-First Personal Architecture (`$0/mo`)

```mermaid
flowchart TB
    subgraph LocalMac["Local Apple Silicon Mac (16 GB RAM · $0/mo Compute & Storage)"]
        subgraph Filings["Primary Corporate Disclosures (Air-Gapped from Prices)"]
            DOCS["Local Filing Archive (~/.lattice/archive/)\nBSE/NSE Reg 30 PDFs, ARs, Concalls, Ind-AS XBRL"]
            CLS["services/classifier (Python 3.9+ stdlib)\nEpoch Divestiture Gate + 3-Axis Classifier\nMax-2 Verified Citations + Lexicon Guard"]
        end

        subgraph Prices["Secondary EOD Market Data (Replaceable Port · 1x/day post-18:30 IST)"]
            MCP["Official NSE MCP Server\nhttps://mcp.nseindia.in/bhavcopy/cm/mcp\n(10x get_bulk_quote + get_corporate_actions)"]
            CSV["Free Fallbacks\nNSE/BSE UDiFF CSV · Fixture Provider\nCommercial Stub (Future Swap)"]
            MD["services/market-data (Node 26 ESM)\nMarketDataProvider Port\nFail-Closed CommercialLicenseRequiredError"]
        end

        SQLITE[("Local SQLite 3.54 (WAL Mode)\nFTS5 Full-Text · JSON1 · Recursive CTEs\nCore Atlas Tables | Air-Gapped eod_quotes")]
        EXPORT["Static Snapshot Compiler (Node 26 / Python)\nBuilds Compact Versioned JSON Bundles\n+ Local Page Preview Crops (<150 KB WebP)"]
    end

    subgraph Packages["Shared Native npm Workspaces (packages/*)"]
        TOK["packages/tokens\nAlabaster & Mineral Atelier Light CSS/TS"]
        CON["packages/contracts\n3-Axis DTOs, Variable Roster, Lexicon Guard"]
        ONT["packages/ontology\n16 Archetypes, 30 NIFTY 500 Themes, Verified Seeds"]
    end

    subgraph Stage1PWA["Stage 1 Mobile-First PWA (apps/web · $0/mo Static Hosting)"]
        STATIC["Static JSON + WebP Assets\nhome-atlas.json · themes/{slug}.json\nsearch-index.json · quotes-latest.json (~35 KB gz)"]
        PWA["Mobile-First Light-Editorial PWA (390x844)\nSplit-Frame Folio Cards · Quiet Secondary INR Prices\nClient IndexedDB Cache · Instant Trails"]
    end

    DOCS --> CLS
    ONT --> CLS
    CLS -->|"Writes 3-Axis Classifications & Citations"| SQLITE

    MCP -.->|"Local Server-Side Only (CORS-blocked in Browser)"| MD
    CSV --> MD
    MD -->|"Writes ONLY to Air-Gapped eod_quotes"| SQLITE

    SQLITE --> EXPORT
    TOK & CON & ONT --> PWA
    EXPORT --> STATIC --> PWA
```

---

## 1. Stage 1 Client Architecture & Repository Topology (Mobile-First PWA Only)

### 1.1 Why Stage 1 Mobile-First PWA Fits a Personal `$0/mo` Project

| Requirement | Stage 1 Mobile-First PWA (`apps/web` — **ACTIVE**) | Native App / Expo (Deferred Post-Validation) | Capacitor Wrapper (Rejected) |
| :--- | :--- | :--- | :--- |
| **Build & Operating Cost** | **$0/mo** — Static export runs on `localhost`, Cloudflare Pages Free, or Vercel Hobby; zero Apple ($99/yr) or Google Play developer fees. | Adds EAS build setup, store signing, Apple $99/yr fee, and review cycles before classification hypotheses are validated. | Adds Xcode/Android SDK overhead + Apple Guideline 4.2 rejection risk for a content/research atlas. |
| **Mobile Ergonomics (`390×844`)** | Full-width light-editorial reading canvas (`366–390px`), `13px` minimum body floor, native `<dialog>` citation reader, CSS GPU-composited drawers, `<120 KB` initial gzipped JS. | Overkill while iterating rapidly on 3-axis classification UX and citation presentation. | WebView scroll overhead on mid-range phones without native benefit. |
| **Offline & Speed on Cellular** | Static JSON snapshots + Service Worker + IndexedDB deliver **0ms** instant trail back-navigation and offline reading of explored themes. | Requires duplicating local sync logic. | Still requires static bundle export. |
| **Visual System (`#59`)** | Consumes `packages/tokens/src/colors.css` directly (`Newsreader` + `Inter` `tabular-nums`, *Alabaster & Mineral Atelier* warm-white palette, Split-Frame Folio cards with zero heavy dark scrims). | Requires separate NativeWind/StyleSheet translation layer. | Same CSS, unnecessary wrapper shell. |

### 1.2 Light-First Visual Token Architecture (`#59` Integration)

The Stage 1 PWA consumes zero ad-hoc hex values; all UI surfaces, typography, 3-axis badges, and 16-archetype pastel washes flow from `packages/tokens/`:
- **Warm-White Surfaces:** `--surface-canvas: #F7F4EE` (Warm Alabaster), `--surface-card: #FDFCF9` (Soft Ivory + `1px solid #E6E0D5` hairline), `--surface-inset: #F0EBE1` (Soft Linen citation inset), `--surface-quote-highlight: #F5ECD6`.
- **Deep Sumi Ink & Quiet Secondary Prices:** Primary Ink `#1C1F24` (16.11:1 AAA), Secondary Prose `#3D434D` (9.71:1 AAA), **Quiet Secondary `₹` Prices & Metadata `#5A606A`** (6.17:1 AA+ — intentionally muted behind company names and theses), restrained deltas (`#245940` Botanical Sage `+` / `#8C362F` Terracotta Rust `-` + optional monochrome toggle), and **Deep Prussian Indigo `#1E4466`** signature link/trail accent.
- **Light-First Card Framing (Zero Dark Scrims):** Home Theme Cards use **Split-Frame Folio** layout (daylight photograph in upper plate, typography + pastel archetype pill cleanly on `#FDFCF9` warm paper below); Expanded Theme Cards use **Inset Editorial Plate** (`16:9` framed plate beneath the `#F7F4EE` navigation bar).
- **Calm Navigation:** 3-tab mobile bottom dock (`Atlas · Search · Trails` or `Atlas · Search · Saved` — strictly zero promotional tabs or superlative labels).

### 1.3 Monorepo Directory Topology (Aligned 1:1 with `#57` & `#62`)

Uses **native `npm` workspaces** (Node 26 + `npm 11.21.3`) and **Python 3.9+ stdlib** — zero `pnpm`, `uv`, `poetry`, or Docker needed:

```text
lattice/
├── package.json                # Native npm workspaces: ["packages/*", "services/market-data", "apps/web"]
├── DISCLAIMER.md               # SEBI RA non-advisory notice + NSE MCP Dec 2026 personal-use Terms
├── CONTRIBUTING.md             # Local dev rules, hypothesis discipline, lexicon-guard compliance
├── .github/workflows/ci.yml    # Runs npm test + python3 unittest + node scripts/check-lexicon.mjs
├── apps/
│   └── web/                    # Stage 1 ONLY: Light-First Mobile PWA (M3 workspace stub — no website yet)
├── packages/
│   ├── tokens/                 # Alabaster & Mineral Atelier colors.css, tokens.mjs/.d.ts + WCAG contrast test
│   ├── contracts/              # 3-Axis Classification DTOs, Variable ThemeCard, Max-2 Citation, lexicon-guard
│   └── ontology/               # 16 User Archetypes, 30 NIFTY 500 themes, ABB-verified Robotics seed + tests
├── services/
│   ├── classifier/             # Python 3.9+ stdlib: 3-Axis Engine, Epoch Divestiture Operator, SQLite 3.54 store
│   │   ├── src/                # models.py, engine.py, sqlite_store.py
│   │   └── tests/              # test_abb_march_2026.py (Canonical Test Case #0), test_invariants.py
│   └── market-data/            # Node 26 ESM: MarketDataProvider port + 4 replaceable adapters + tests
│       └── src/adapters/       # nse-mcp-bhavcopy.mjs, nse-bhavcopy-csv.mjs, fixture-provider.mjs, commercial-stub.mjs
├── assets/
│   └── themes/                 # Light-first daylight editorial theme photography (4:3 / 16:9 plates)
├── docs/
│   ├── architecture/           # sys-architect.md, data-pipeline.md, scoring-scientist.md, taxonomy-architect.md
│   ├── research/               # abb-forensics.md, nse-mcp-researcher.md, palette-researcher.md
│   ├── ux/                     # ux-architect.md, visual-assets.md
│   └── wireframes/             # 5 Light-First NSE 500 mobile wireframe sketches + wireframe-studio.md
└── scripts/
    ├── check-lexicon.mjs       # Automated banned-vocabulary linter across docs, ontology, and code
    ├── seed-github.sh          # Idempotent GitHub labels, M0-M4 milestones, and 25 issues (macOS Bash 3.2)
    └── setup-project-v2.sh     # Optional Project v2 board setup post `gh auth refresh -s project`
```

---

## 2. Storage & Query Architecture (Local SQLite 3.54 vs Managed Cloud DBs)

### 2.1 Why Local SQLite 3.54 + Static JSON Snapshots Wins for Stage 1 (`$0/mo`)

| Dimension | Local SQLite 3.54 (WAL + FTS5 + JSON1 + Recursive CTEs) + Static JSON **(ACTIVE)** | Managed Cloud PostgreSQL 17 + `pgvector` + Redis (Deferred Phase 2+ Option) |
| :--- | :--- | :--- |
| **NIFTY 500 Footprint** | 500 companies, 30 themes, ~15k value-chain edges, ~500k parsed text chunks -> **~120–180 MB single `.sqlite` file**; loads cleanly inside 16 GB Apple Silicon RAM. | Requires external cloud account, TLS connection pooling, and $25–$65+/mo compute tier. |
| **Query Speed on Local Mac** | Theme roster: **`<1 ms`** · Contextual 3-axis + max-2 citations: **`<1 ms`** · 1–3 hop Recursive CTE trail: **`<3 ms`** · FTS5 multi-lens search: **`<5 ms`**. | Adds 15–30ms network RTT to cloud region even on warm cache. |
| **Zero-Daemon Portability** | Built natively into macOS (`sqlite3 3.54.0`), Python (`import sqlite3`), and Node 26 (`node:sqlite`). Zero Docker containers, zero background services, trivial Git-excluded file backups. | Requires Postgres server setup or paid cloud SaaS. |
| **Data-Source Air-Gap** | `eod_quotes` can even live in a **separate SQLite file** (`data/secondary-quotes.sqlite`) never opened by `services/classifier/`, providing physical filesystem proof of zero ML training on NSE MCP data! | Shared database requires role/schema permissions to maintain isolation. |
| **Upgrade Path (If Ever Commercialized)** | Standard ANSI SQL DDL + Recursive CTEs + repository interfaces map 1:1 to PostgreSQL 17 (`tsvector` + `pgvector 0.8`) later with zero domain-model rewrite! | Only justified once serving thousands of concurrent multi-writer external users. |

### 2.2 Entity-Relationship Diagram (Air-Gapped Primary Research vs Secondary EOD Quotes)

```mermaid
erDiagram
    COMPANIES ||--o{ PRIMARY_DOCUMENTS : "files"
    PRIMARY_DOCUMENTS ||--o{ EVIDENCE_SPANS : "grounds"
    COMPANIES ||--o{ EVIDENCE_SPANS : "subject_of"
    TAXONOMY_NODES ||--o{ EVIDENCE_SPANS : "relates_to"
    COMPANIES ||--o{ COMPANY_THEME_CLASSIFICATIONS : "classified_3_axis"
    TAXONOMY_NODES ||--o{ COMPANY_THEME_CLASSIFICATIONS : "variable_members"
    COMPANY_THEME_CLASSIFICATIONS ||--o{ COMPANY_THEME_CITATIONS : "max_2_verified"
    EVIDENCE_SPANS ||--o{ COMPANY_THEME_CITATIONS : "selected_as"
    COMPANIES ||--o{ COMPANY_FINANCIAL_DNA : "ind_as_metrics"
    COMPANIES ||--o{ COMPANY_MACRO_SENSITIVITIES : "ind_as_107_macro"
    TAXONOMY_NODES ||--o{ VALUE_CHAIN_EDGES : "causal_edges"
    CAPABILITIES ||--o{ VALUE_CHAIN_EDGES : "capability_bridges"
    USERS_LOCAL_TRAILS ||--o{ TRAIL_STEPS : "records_exploration"
    COMPANIES ||--o{ EOD_QUOTES_AIRGAPPED : "secondary_display_only"
    COMPANIES ||--o{ CORPORATE_ACTIONS_CACHE : "raw_price_guard"
```

### 2.3 Complete Verified SQLite 3.54 DDL Schema (`services/classifier/src/schema.sql`)

> **Verification Status:** Compilable directly in `sqlite3 3.54.0` (`PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;`). Contains zero opaque single confidence columns, zero fixed 10-stock assumptions, and clean physical air-gap separation for `eod_quotes`.

```sql
-- ============================================================================
-- LATTICE LOCAL-FIRST SCHEMA — SQLite 3.54 (WAL + FTS5 + JSON1 + Recursive CTE)
-- Stage 1 Scope: India NIFTY 500 (NSE 500) · 16 Theme Archetypes · $0/mo
-- ============================================================================
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ----------------------------------------------------------------------------
-- 1. COMPANIES (NIFTY 500 Security Master keyed by immutable ISIN)
-- ----------------------------------------------------------------------------
CREATE TABLE companies (
    isin                    TEXT PRIMARY KEY CHECK (length(isin) = 12),
    nse_symbol              TEXT UNIQUE NOT NULL,
    bse_scrip_code          TEXT UNIQUE,
    cin                     TEXT UNIQUE,
    slug                    TEXT UNIQUE NOT NULL,
    display_name            TEXT NOT NULL,
    legal_name              TEXT NOT NULL,
    primary_exchange        TEXT NOT NULL DEFAULT 'NSE',
    country_iso2            TEXT NOT NULL DEFAULT 'IN',           -- Phase 2+ extensible
    native_currency         TEXT NOT NULL DEFAULT 'INR',          -- Phase 2+ extensible
    universe_tier           TEXT NOT NULL CHECK (universe_tier IN (
                                'NIFTY_50','NIFTY_NEXT_50','NIFTY_MIDCAP_150',
                                'NIFTY_SMALLCAP_250','NSE_TOTAL_MARKET','GLOBAL_FUTURE'
                            )),
    cap_bucket              TEXT NOT NULL CHECK (cap_bucket IN ('LARGE','MID','SMALL')),
    is_bfsi                 INTEGER NOT NULL DEFAULT 0 CHECK (is_bfsi IN (0,1)),
    disclosure_richness     TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (disclosure_richness IN ('SPARSE','MEDIUM','HIGH')),
    parent_isin             TEXT REFERENCES companies(isin),
    entity_boundary_json    TEXT NOT NULL DEFAULT '{}',           -- Form AOC-1 / Ind-AS 24 excluded fellow subs
    -- Light-First Editorial Identity Tokens (#59 Alabaster & Mineral Atelier)
    monogram_initials       TEXT NOT NULL CHECK (length(monogram_initials) BETWEEN 1 AND 3),
    monogram_bg_hex         TEXT NOT NULL DEFAULT '#E8EFF6',
    monogram_ink_hex        TEXT NOT NULL DEFAULT '#1E4466',
    legacy_sector_label     TEXT,                                 -- e.g. 'Aerospace & Defense' (surfaces taxonomy contrast)
    business_one_liner      TEXT NOT NULL,                        -- Strictly factual economic essence
    ir_portal_url           TEXT,
    is_active               INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    updated_at              TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_companies_cap_active ON companies (cap_bucket, is_active);
CREATE INDEX idx_companies_symbol ON companies (nse_symbol);

-- ----------------------------------------------------------------------------
-- 2. MULTI-AXIS TAXONOMY, 16 THEME ARCHETYPES & CAPABILITY BRIDGES
-- ----------------------------------------------------------------------------
CREATE TABLE taxonomy_nodes (
    tag_id                  TEXT PRIMARY KEY,                     -- Canonical deterministic ID e.g. 'thm_robotics'
    slug                    TEXT UNIQUE NOT NULL,                 -- 'robotics'
    dimension               TEXT NOT NULL CHECK (dimension IN (
                                'SECTOR','THEME','VALUE_CHAIN_LAYER',
                                'FINANCIAL_DNA','MACRO_REGIME','GEO_CORRIDOR'
                            )),
    -- Exact 16 User Theme Archetypes
    theme_archetype         TEXT CHECK (theme_archetype IS NULL OR theme_archetype IN (
                                'INDUSTRY','TECHNOLOGY','VALUE_CHAIN','MACROECONOMIC',
                                'DEMOGRAPHIC','CONSUMER_BEHAVIOUR','GOVERNMENT_POLICY','GEOPOLITICAL',
                                'ENVIRONMENTAL','INFRASTRUCTURE','COMMODITY_EXPOSURE','BUSINESS_MODEL',
                                'ECONOMIC_DISRUPTION','INDUSTRY_BOTTLENECKS','CAPEX_CYCLES','FINANCIAL_CHARACTERISTICS'
                            )),
    polarity                TEXT NOT NULL DEFAULT 'BENEFICIARY_TAILWIND' CHECK (polarity IN (
                                'BENEFICIARY_TAILWIND','DISRUPTION_HEADWIND','DUAL_SENSITIVITY'
                            )),
    required_role_direction TEXT NOT NULL DEFAULT 'SUPPLIER_OR_BUILDER_ONLY' CHECK (required_role_direction IN (
                                'SUPPLIER_OR_BUILDER_ONLY','INPUT_OR_MACRO_BENEFICIARY',
                                'BUSINESS_MODEL_OR_FINANCIAL_RULE','DISRUPTION_EXPOSURE_AUDIT',
                                'ENABLEMENT_AND_PLATFORM','CORRIDOR_BENEFICIARY'
                            )),
    is_theme_card           INTEGER NOT NULL DEFAULT 0 CHECK (is_theme_card IN (0,1)),
    card_sort_priority      INTEGER NOT NULL DEFAULT 100,
    display_name            TEXT NOT NULL,
    short_tagline           TEXT NOT NULL,
    economic_overview       TEXT,
    -- Light-First Palette Tokens (#59 F1..F6 Mineral/Botanical Pastel Families)
    pastel_family           TEXT CHECK (pastel_family IS NULL OR pastel_family IN ('F1','F2','F3','F4','F5','F6')),
    pastel_bg_hex           TEXT DEFAULT '#E8EFF6',
    pastel_ink_hex          TEXT DEFAULT '#203D5B',
    hero_asset_path         TEXT,                                 -- 'assets/themes/theme_robotics.webp'
    hero_framing_pattern    TEXT DEFAULT 'SPLIT_FRAME_FOLIO',     -- SPLIT_FRAME_FOLIO | INSET_EDITORIAL_PLATE
    search_aliases_json     TEXT NOT NULL DEFAULT '[]',           -- e.g. ["Positive Working Capital"] on dna_disciplined_wc
    alias_explainer_note    TEXT,
    positive_anchors_json   TEXT NOT NULL DEFAULT '[]',
    negative_disambig_json  TEXT NOT NULL DEFAULT '[]',
    is_active               INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1))
);

CREATE INDEX idx_taxonomy_archetype_card ON taxonomy_nodes (theme_archetype, is_theme_card, card_sort_priority);

CREATE TABLE capabilities (
    capability_id           TEXT PRIMARY KEY,                     -- 'cap_roller_ball_screws'
    display_name            TEXT NOT NULL,
    physical_description    TEXT NOT NULL
);

-- ----------------------------------------------------------------------------
-- 3. PRIMARY DOCUMENTS & VERIFIED EVIDENCE SPANS (Epoch-Safe Provenance)
-- ----------------------------------------------------------------------------
CREATE TABLE primary_documents (
    doc_id                  TEXT PRIMARY KEY,
    company_isin            TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    doc_type                TEXT NOT NULL CHECK (doc_type IN (
                                'ANNUAL_REPORT','QUARTERLY_PPT','CONCALL_TRANSCRIPT',
                                'REG30_MATERIAL_EVENT','QUARTERLY_RESULTS_XBRL',
                                'BRSR_REPORT','DRHP_RHP','CREDIT_RATING'
                            )),
    title                   TEXT NOT NULL,
    fiscal_period           TEXT NOT NULL,                        -- 'CY2025', 'FY2026', 'Q1CY26'
    fiscal_year             INTEGER NOT NULL,
    fiscal_period_end_date  TEXT NOT NULL,                        -- ISO YYYY-MM-DD (defeats AR lag resurrection!)
    event_effective_date    TEXT,                                 -- ISO YYYY-MM-DD (e.g. '2026-03-01' ABB BTA close)
    publish_date            TEXT NOT NULL,                        -- ISO YYYY-MM-DD (e.g. '2026-04-09' ABB CY25 AR dispatch)
    source_exchange         TEXT NOT NULL,                        -- 'BSE','NSE','CRISIL','COMPANY_IR'
    source_url              TEXT NOT NULL,
    local_archive_path      TEXT,                                 -- Private local file path (~/.lattice/archive/...)
    content_sha256          TEXT NOT NULL,
    page_count              INTEGER,
    is_audited              INTEGER NOT NULL DEFAULT 0 CHECK (is_audited IN (0,1)),
    ingested_at             TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (company_isin, content_sha256)
);

CREATE INDEX idx_docs_company_dates ON primary_documents (company_isin, fiscal_period_end_date DESC, publish_date DESC);

CREATE TABLE evidence_spans (
    span_id                 TEXT PRIMARY KEY,
    doc_id                  TEXT NOT NULL REFERENCES primary_documents(doc_id) ON DELETE CASCADE,
    company_isin            TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    tag_id                  TEXT NOT NULL REFERENCES taxonomy_nodes(tag_id) ON DELETE CASCADE,
    section_type            TEXT NOT NULL CHECK (section_type IN (
                                'AUDITED_SEGMENT_NOTE','AUDITED_FINANCIAL_STATEMENT',
                                'IND_AS_105_DISCONTINUED_OPS','TECH_ABSORPTION_RD_ANNEXURE',
                                'BRSR_SUSTAINABILITY_XBRL','RELATED_PARTY_DISCLOSURE',
                                'CONCALL_QA','REG30_MATERIAL_EVENT','INVESTOR_PPT_SLIDE',
                                'DRHP_BUSINESS_OVERVIEW','RATING_RATIONALE','MDA',
                                'MDA_MACRO_ECONOMY_OVERVIEW','CONCALL_PREPARED_REMARKS',
                                'CHAIRMAN_LETTER','RISK_FACTORS','GOVERNANCE_CSR_BOILERPLATE'
                            )),
    is_macro_boilerplate    INTEGER NOT NULL DEFAULT 0 CHECK (is_macro_boilerplate IN (0,1)),
    entity_scope            TEXT NOT NULL DEFAULT 'CONSOLIDATED' CHECK (entity_scope IN (
                                'CONSOLIDATED','STANDALONE','WHOLLY_OWNED_SUBSIDIARY',
                                'PARTIAL_SUBSIDIARY_OR_JV','ASSOCIATE_INVESTMENT',
                                'FELLOW_SUBSIDIARY_EXCLUDED','PARENT_ENTITY_EXCLUDED'
                            )),
    subject_is_filing_entity INTEGER NOT NULL DEFAULT 1 CHECK (subject_is_filing_entity IN (0,1)),
    ownership_pct           REAL NOT NULL DEFAULT 100.0 CHECK (ownership_pct BETWEEN 0.0 AND 100.0),
    commercial_role         TEXT NOT NULL CHECK (commercial_role IN (
                                'DIRECT_PRODUCER_OEM','CORE_COMPONENT_ENABLER',
                                'UPSTREAM_MATERIAL_INFRA','SERVICE_INTEGRATOR',
                                'CLIENT_PROJECT_SERVICE','INTERNAL_USER_CUSTOMER',
                                'RISK_EXPOSED','FULL_THEME_EXIT','PARTIAL_SUBUNIT_DISPOSAL'
                            )),
    speaker_name            TEXT,
    speaker_role            TEXT CHECK (speaker_role IS NULL OR speaker_role IN ('MANAGEMENT','ANALYST','MODERATOR','UNKNOWN')),
    parent_question_summary TEXT,
    page_number             INTEGER NOT NULL,
    printed_page_label      TEXT,
    char_start              INTEGER,
    char_end                INTEGER,
    bbox_norm_json          TEXT,                                 -- Normalized top-left [0..1] multi-line PDF rects
    table_cell_ref_json     TEXT,
    table_title             TEXT,
    table_scope             TEXT CHECK (table_scope IS NULL OR table_scope IN ('COMPANY_ACTUAL','INDUSTRY_TAM','PEER_BENCHMARK')),
    exact_verbatim_quote    TEXT NOT NULL CHECK (length(exact_verbatim_quote) <= 600),
    context_before          TEXT,
    context_after           TEXT,
    preview_crop_path       TEXT,                                 -- Local static WebP crop (<150 KB)
    verification_status     TEXT NOT NULL DEFAULT 'PENDING' CHECK (verification_status IN (
                                'PENDING','EXACT_MATCH','NORMALIZED_MATCH',
                                'TABLE_CELL_VERIFIED','VISION_OCR_VERIFIED','REJECTED'
                            )),
    numeric_lock_passed     INTEGER NOT NULL DEFAULT 0 CHECK (numeric_lock_passed IN (0,1)),
    context_check_passed    INTEGER NOT NULL DEFAULT 0 CHECK (context_check_passed IN (0,1)),
    extracted_metrics_json  TEXT NOT NULL DEFAULT '{}',
    fiscal_period_end_date  TEXT NOT NULL,                        -- Epoch gating against divestitures
    event_effective_date    TEXT,                                 -- Effective date for Reg 30 exits/M&A
    doc_publish_date        TEXT NOT NULL
);

CREATE INDEX idx_spans_company_tag ON evidence_spans (company_isin, tag_id, fiscal_period_end_date DESC);

CREATE TABLE corporate_action_events (
    event_id                TEXT PRIMARY KEY,
    company_isin            TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    doc_id                  TEXT REFERENCES primary_documents(doc_id) ON DELETE SET NULL,
    action_type             TEXT NOT NULL CHECK (action_type IN (
                                'FULL_THEME_EXIT','PARTIAL_SUBUNIT_DISPOSAL',
                                'DEMERGER','ACQUISITION','SLUMP_SALE'
                            )),
    affected_tag_id         TEXT REFERENCES taxonomy_nodes(tag_id),
    affected_unit_name      TEXT NOT NULL,
    event_effective_date    TEXT NOT NULL,                        -- ISO YYYY-MM-DD (e.g. '2026-03-01' ABB BTA close)
    consideration_inr_cr    REAL,
    summary                 TEXT NOT NULL,
    recorded_at             TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_ca_events_company ON corporate_action_events (company_isin, event_effective_date DESC);

-- ----------------------------------------------------------------------------
-- 4. 3-AXIS TRANSPARENT CLASSIFICATIONS & STRICT MAX-2 NON-PADDED CITATIONS
--    (ZERO opaque single confidence scores; variable evidence-driven membership!)
-- ----------------------------------------------------------------------------
CREATE TABLE company_theme_classifications (
    company_isin            TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    tag_id                  TEXT NOT NULL REFERENCES taxonomy_nodes(tag_id) ON DELETE CASCADE,
    membership_status       TEXT NOT NULL CHECK (membership_status IN ('ACTIVE','EXITED_DIVESTED')),
    -- Axis 1: How certain we are that the company participates in the theme (synced w/ #67)
    evidence_certainty      TEXT NOT NULL CHECK (evidence_certainty IN (
                                'AUDITED_STATUTORY','FILING_DISCLOSED',
                                'EARLY_DISCLOSURE','EXITED_DIVESTED','INSUFFICIENT_OR_EXCLUDED'
                            )),
    -- Axis 2: How financially significant that participation is (synced w/ #67)
    financial_materiality   TEXT NOT NULL CHECK (financial_materiality IN (
                                'PRIMARY','MEANINGFUL','MINOR',
                                'UNDISCLOSED_BELOW_THRESHOLD','NONE_OR_EXITED'
                            )),
    -- Axis 3: How commercially mature that participation is (synced w/ #67)
    commercial_maturity     TEXT NOT NULL CHECK (commercial_maturity IN (
                                'AT_SCALE','SCALING_ORDER_BOOK',
                                'PILOT_MOU_RD','DIVESTED_WINDING_DOWN'
                            )),
    -- Contextual Value-Chain Role on (company, theme) edge
    value_chain_role        TEXT CHECK (value_chain_role IS NULL OR value_chain_role IN (
                                'vcr_L1_raw_materials','vcr_L2_specialty_inputs',
                                'vcr_L3_precision_subsystems','vcr_L4_tier1_ancillaries',
                                'vcr_L5_oems_integrators','vcr_L6_platforms_infra','vcr_L7_end_demand'
                            )),
    -- Explicit Disclosure & Exit Transparency
    materiality_note        TEXT,                                 -- e.g. '₹444.4 Cr (3.6% CY24) prior to Mar 1, 2026 sale'
    exit_effective_date     TEXT,                                 -- e.g. '2026-03-01' for ABB India in thm_robotics
    exit_summary            TEXT,
    context_thesis          TEXT NOT NULL CHECK (length(context_thesis) <= 360),
    filing_caveat_note      TEXT,                                 -- Honest counter-evidence / boundary note
    -- Epistemic Humility & Governance Metadata (Zero False Precision)
    hypothesis_status       TEXT NOT NULL DEFAULT 'HYPOTHESIS_UNVALIDATED' CHECK (hypothesis_status IN (
                                'HYPOTHESIS_UNVALIDATED','HUMAN_REVIEWED','EMPIRICALLY_VALIDATED'
                            )),
    lexicon_clean           INTEGER NOT NULL DEFAULT 1 CHECK (lexicon_clean = 1),
    rule_version            TEXT NOT NULL,                        -- 'lce-3axis-v3-hypothesis'
    classified_at           TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (company_isin, tag_id)
);

CREATE INDEX idx_ctc_theme_active
    ON company_theme_classifications (tag_id, membership_status, commercial_maturity, financial_materiality);
CREATE INDEX idx_ctc_company ON company_theme_classifications (company_isin, membership_status);

-- STRICT MAX-2 NON-PADDED VERIFIED CITATIONS PER (COMPANY, THEME)
CREATE TABLE company_theme_citations (
    company_isin            TEXT NOT NULL,
    tag_id                  TEXT NOT NULL,
    citation_rank           INTEGER NOT NULL CHECK (citation_rank IN (1, 2)),
    span_id                 TEXT NOT NULL REFERENCES evidence_spans(span_id) ON DELETE CASCADE,
    citation_role           TEXT NOT NULL CHECK (citation_role IN (
                                'QUANT_ANCHOR','OPERATIONAL_PROOF','FORWARD_CATALYST',
                                'LEGACY_EXPOSURE_PROOF','PIVOT_MITIGATION_PROOF','EXIT_DISCLOSURE'
                            )),
    display_badge           TEXT NOT NULL,                        -- 'BSE/NSE Reg 30 · BTA Slump Sale · Mar 1, 2026'
    display_excerpt         TEXT NOT NULL CHECK (length(display_excerpt) <= 280),
    PRIMARY KEY (company_isin, tag_id, citation_rank),
    FOREIGN KEY (company_isin, tag_id)
        REFERENCES company_theme_classifications(company_isin, tag_id) ON DELETE CASCADE,
    UNIQUE (company_isin, tag_id, span_id)
);

-- ----------------------------------------------------------------------------
-- 5. IND-AS FINANCIAL DNA & STATUTORY MACRO SENSITIVITIES
-- ----------------------------------------------------------------------------
CREATE TABLE company_financial_dna (
    company_isin                    TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    as_of_quarter                   TEXT NOT NULL,
    accounting_standard             TEXT NOT NULL DEFAULT 'IND_AS',
    ccc_days                        REAL,
    dio_days                        REAL,
    dso_days                        REAL,
    dpo_days                        REAL,
    dpo_5y_zscore                   REAL,
    payables_overdue_180d_pct       REAL,                         -- MCA Schedule III Trade Payables Ageing
    msme_payables_overdue_inr_cr    REAL,
    caro_2020_distress_flag         INTEGER NOT NULL DEFAULT 0 CHECK (caro_2020_distress_flag IN (0,1)),
    nwc_turnover                    REAL,
    current_ratio                   REAL,
    wc_regime_enum                  TEXT NOT NULL CHECK (wc_regime_enum IN (
                                        'CASH_GENERATIVE_NEGATIVE_WC','DISCIPLINED_POSITIVE_WC',
                                        'WORKING_CAPITAL_INTENSIVE','DISTRESSED_WC','BFSI_NA'
                                    )),
    wc_distress_payable_stretch_flag INTEGER NOT NULL DEFAULT 0 CHECK (wc_distress_payable_stretch_flag IN (0,1)),
    cfo_to_ebitda_3y_avg            REAL,
    payable_normalized_ocf_to_ebitda REAL,                        -- Neutralizes payable-stretching OCF inflation
    interest_coverage_ratio         REAL,
    altman_z                        REAL,
    gross_margin_5y_mean            REAL,
    gross_margin_5y_std_bps         REAL,
    roce_3y_median                  REAL,
    recurring_revenue_pct           REAL,                         -- Ind-AS 115
    rd_to_sales_ttm                 REAL,
    rd_disclosure_source            TEXT NOT NULL DEFAULT 'NOT_DISCLOSED',
    cwip_to_gross_block_pct         REAL,
    net_debt_to_ebitda              REAL,
    promoter_holding_pct            REAL,                         -- SEBI Reg 31
    promoter_pledge_pct             REAL,
    computed_at                     TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (company_isin, as_of_quarter)
);

CREATE TABLE company_macro_sensitivities (
    company_isin                    TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    as_of_fy                        TEXT NOT NULL,
    export_revenue_pct              REAL,
    net_forex_earnings_pct          REAL,                         -- Sec 134(3)(m) Net Forex
    fx_5pct_pbt_impact_inr_cr       REAL,                         -- Ind-AS 107 Para 40 FX Sensitivity
    rate_50bps_pbt_impact_inr_cr    REAL,                         -- Ind-AS 107 Interest Rate Sensitivity
    raw_material_to_sales_pct       REAL,
    brent_gm_corr                   REAL,                         -- Archetype 11 Commodity sensitivity
    copper_ebitda_corr              REAL,
    pli_govt_grants_inr_cr          REAL,                         -- Ind-AS 20 PLI Grants
    renewable_energy_share_pct      REAL,                         -- BRSR XBRL
    water_recycled_pct              REAL,
    order_book_inr_cr               REAL,
    legacy_disruption_rev_pct       REAL,                         -- Archetype 13 audited legacy exposure
    computed_at                     TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (company_isin, as_of_fy)
);

-- ----------------------------------------------------------------------------
-- 6. DIRECTED, TYPED VALUE-CHAIN GRAPH & LOCAL EXPLORATION TRAILS
-- ----------------------------------------------------------------------------
CREATE TABLE value_chain_edges (
    edge_id                 TEXT PRIMARY KEY,
    source_type             TEXT NOT NULL CHECK (source_type IN ('TAXONOMY','COMPANY','CAPABILITY')),
    source_id               TEXT NOT NULL,
    target_type             TEXT NOT NULL CHECK (target_type IN ('TAXONOMY','COMPANY','CAPABILITY')),
    target_id               TEXT NOT NULL,
    edge_type               TEXT NOT NULL CHECK (edge_type IN (
                                'UPSTREAM_SUPPLIES','DOWNSTREAM_BUYS','ENABLES_TECH',
                                'SUBSTITUTES','CO_BENEFICIARY_MACRO','SHARED_CAPABILITY_BRIDGE','COMPETES_WITH'
                            )),
    edge_verb_label         TEXT NOT NULL,                        -- Physical causal verb ('supplies roller screws & actuators')
    nudge_headline          TEXT NOT NULL,                        -- Editorial question ('Who machines zero-backlash linear actuators?')
    via_capability_id       TEXT REFERENCES capabilities(capability_id),
    evidence_span_id        TEXT REFERENCES evidence_spans(span_id),
    is_active               INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
    UNIQUE (source_type, source_id, target_type, target_id, edge_type)
);

CREATE INDEX idx_vc_edges_out ON value_chain_edges (source_type, source_id, is_active);
CREATE INDEX idx_vc_edges_in  ON value_chain_edges (target_type, target_id, is_active);

CREATE TABLE local_exploration_trails (
    trail_id                TEXT PRIMARY KEY,
    title                   TEXT,
    started_at              TEXT NOT NULL DEFAULT (datetime('now')),
    last_active_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE local_trail_steps (
    trail_id                TEXT NOT NULL REFERENCES local_exploration_trails(trail_id) ON DELETE CASCADE,
    step_seq                INTEGER NOT NULL,
    node_type               TEXT NOT NULL CHECK (node_type IN ('TAXONOMY','COMPANY','CAPABILITY')),
    node_id                 TEXT NOT NULL,
    via_edge_type           TEXT,
    created_at              TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (trail_id, step_seq)
);

-- ----------------------------------------------------------------------------
-- 7. FTS5 FULL-TEXT SEARCH VIRTUAL TABLES (<5ms Local Hybrid & Alias Search)
-- ----------------------------------------------------------------------------
CREATE VIRTUAL TABLE companies_fts USING fts5(
    isin UNINDEXED,
    display_name,
    nse_symbol,
    legacy_sector_label,
    business_one_liner,
    tokenize='porter unicode61'
);

CREATE VIRTUAL TABLE taxonomy_fts USING fts5(
    tag_id UNINDEXED,
    display_name,
    short_tagline,
    search_aliases_json,
    positive_anchors_json,
    tokenize='porter unicode61'
);

-- ----------------------------------------------------------------------------
-- 8. AIR-GAPPED SECONDARY EOD QUOTES (STRICTLY DISPLAY ONLY — NEVER ML INPUT!)
--    Populated 1x/day after 18:30 IST by services/market-data (MarketDataProvider).
--    HARD RULE: services/classifier/ MUST NEVER query eod_quotes (NSE MCP Terms 15/12/2026).
-- ----------------------------------------------------------------------------
CREATE TABLE eod_quotes (
    isin                    TEXT NOT NULL REFERENCES companies(isin) ON DELETE CASCADE,
    trade_date              TEXT NOT NULL,                        -- YYYY-MM-DD
    nse_symbol              TEXT NOT NULL,
    close_inr               REAL NOT NULL,
    prev_close_inr          REAL,
    day_change_pct          REAL,                                 -- NULL on unadjusted demerger ex-dates
    prices_adjusted         INTEGER NOT NULL DEFAULT 0 CHECK (prices_adjusted IN (0,1)),
    corporate_action_json   TEXT,                                 -- Populated when |day_change_pct| > 15%
    source_provider_id      TEXT NOT NULL,                        -- 'nse-mcp' | 'bhavcopy-csv' | 'fixture' | 'commercial'
    commercial_permitted    INTEGER NOT NULL DEFAULT 0 CHECK (commercial_permitted IN (0,1)),
    fetched_at_iso          TEXT NOT NULL,
    PRIMARY KEY (isin, trade_date)
);

CREATE TABLE eod_sync_runs (
    run_id                  TEXT PRIMARY KEY,
    provider_id             TEXT NOT NULL,
    trade_date              TEXT,
    quotes_count            INTEGER NOT NULL DEFAULT 0,
    missing_count           INTEGER NOT NULL DEFAULT 0,
    status                  TEXT NOT NULL CHECK (status IN ('OK','PARTIAL','FAILED')),
    started_at_iso          TEXT NOT NULL,
    completed_at_iso        TEXT NOT NULL
);

CREATE TABLE corporate_actions_cache (
    nse_symbol              TEXT NOT NULL,
    ex_date                 TEXT NOT NULL,                        -- YYYY-MM-DD
    action_type             TEXT NOT NULL CHECK (action_type IN ('SPLIT','BONUS','DIVIDEND','DEMERGER','OTHER')),
    purpose                 TEXT NOT NULL,
    adjustment_factor       REAL NOT NULL DEFAULT 1.0,
    fetched_at_iso          TEXT NOT NULL,
    PRIMARY KEY (nse_symbol, ex_date, action_type)
);
```

### 2.4 Core Sub-10ms Local SQLite 3.54 Query Patterns

#### Query 1: Variable-Membership Theme Roster Grouped by Maturity & Materiality (NO Fixed 10-Cap!)
Returns ALL evidence-backed active members grouped naturally (`AT_SCALE` -> `SCALING_ORDER_BOOK` -> `PILOT_MOU_RD`) alongside a separate archived exit list (e.g., `ABB` divested Mar 1, 2026). Secondary EOD prices are merged cleanly at export/render time from `quotes-latest.json`!
```sql
SELECT
    c.isin, c.slug, c.display_name, c.nse_symbol, c.cap_bucket,
    c.monogram_initials, c.monogram_bg_hex, c.monogram_ink_hex,
    ctc.membership_status, ctc.evidence_certainty, ctc.financial_materiality,
    ctc.commercial_maturity, ctc.value_chain_role, ctc.materiality_note,
    ctc.exit_effective_date, ctc.exit_summary, ctc.hypothesis_status
FROM company_theme_classifications ctc
JOIN companies c ON c.isin = ctc.company_isin
WHERE ctc.tag_id = :tag_id
  AND c.is_active = 1
ORDER BY
    CASE ctc.membership_status WHEN 'ACTIVE' THEN 0 ELSE 1 END,
    CASE ctc.commercial_maturity
        WHEN 'AT_SCALE' THEN 1
        WHEN 'SCALING_ORDER_BOOK' THEN 2
        WHEN 'PILOT_MOU_RD' THEN 3
        ELSE 4
    END,
    CASE ctc.financial_materiality
        WHEN 'PRIMARY' THEN 1
        WHEN 'MEANINGFUL' THEN 2
        WHEN 'UNDISCLOSED_BELOW_THRESHOLD' THEN 3
        WHEN 'MINOR' THEN 4
        ELSE 5
    END,
    c.display_name ASC;
```

#### Query 2: In-Context 3-Axis Classification + Strictly Max-2 Verified Citations + Bridge Links
```sql
SELECT
    ctc.evidence_certainty, ctc.financial_materiality, ctc.commercial_maturity,
    ctc.value_chain_role, ctc.context_thesis, ctc.filing_caveat_note,
    ctc.hypothesis_status,
    cit.citation_rank, cit.citation_role, cit.display_badge, cit.display_excerpt,
    es.page_number, es.printed_page_label, es.section_type, es.entity_scope,
    es.ownership_pct, es.preview_crop_path, pd.doc_type, pd.fiscal_period,
    pd.fiscal_period_end_date, pd.event_effective_date, pd.source_url
FROM company_theme_classifications ctc
LEFT JOIN company_theme_citations cit
       ON cit.company_isin = ctc.company_isin AND cit.tag_id = ctc.tag_id
LEFT JOIN evidence_spans es ON es.span_id = cit.span_id
LEFT JOIN primary_documents pd ON pd.doc_id = es.doc_id
WHERE ctc.company_isin = :isin AND ctc.tag_id = :tag_id
ORDER BY cit.citation_rank ASC;
```

#### Query 3: 1-to-3 Hop Value-Chain Causal Ladder (SQLite 3.54 Recursive CTE + Cycle Guard)
```sql
WITH RECURSIVE trail(node_id, depth, path, edge_type, edge_verb, nudge_headline, via_cap) AS (
    SELECT e.target_id, 1, '|' || e.source_id || '|' || e.target_id || '|',
           e.edge_type, e.edge_verb_label, e.nudge_headline, e.via_capability_id
    FROM value_chain_edges e
    WHERE e.source_type = 'TAXONOMY' AND e.source_id = :origin_tag_id
      AND e.edge_type <> 'COMPETES_WITH' AND e.is_active = 1
  UNION ALL
    SELECT e.target_id, t.depth + 1, t.path || e.target_id || '|',
           e.edge_type, e.edge_verb_label, e.nudge_headline, e.via_capability_id
    FROM trail t
    JOIN value_chain_edges e
      ON e.source_type = 'TAXONOMY' AND e.source_id = t.node_id
     AND e.edge_type <> 'COMPETES_WITH' AND e.is_active = 1
    WHERE t.depth < :max_hops
      AND instr(t.path, '|' || e.target_id || '|') = 0
)
SELECT DISTINCT
    tn.tag_id, tn.slug, tn.display_name, tn.theme_archetype, tn.pastel_family,
    tn.short_tagline, t.depth, t.edge_type, t.edge_verb, t.nudge_headline,
    cap.display_name AS capability_bridge_name
FROM trail t
JOIN taxonomy_nodes tn ON tn.tag_id = t.node_id
LEFT JOIN capabilities cap ON cap.capability_id = t.via_cap
ORDER BY t.depth ASC, tn.card_sort_priority ASC;
```

#### Query 4: Local FTS5 + Multi-Lens Intersection Search (`<5 ms`)
```sql
-- Combines FTS5 keyword recall with multi-lens taxonomy intersection (e.g. thm_robotics + dna_disciplined_wc)
SELECT c.isin, c.slug, c.display_name, c.nse_symbol, c.cap_bucket, c.business_one_liner
FROM companies_fts f
JOIN companies c ON c.isin = f.isin
WHERE companies_fts MATCH :fts_query
  AND c.is_active = 1
  AND EXISTS (
      SELECT 1 FROM company_theme_classifications ctc
      WHERE ctc.company_isin = c.isin
        AND ctc.tag_id = :required_tag_1 AND ctc.membership_status = 'ACTIVE'
  )
ORDER BY bm25(companies_fts) ASC
LIMIT 25;
```

---

## 3. Static-First Data Contracts & Replaceable NSE MCP Sync Architecture

### 3.1 Why Build-Time Static JSON Snapshots Replace a Paid Cloud Backend

In Stage 1 (personal project), running an always-on cloud API + Redis + Postgres server wastes money and maintenance energy for a single-user editorial atlas whose filings update weekly/quarterly and whose secondary prices update **once per trading day after 18:30 IST**. Compiling local SQLite 3.54 into compact static JSON bundles yields:
- **`$0/mo` hosting** (local dev server, Cloudflare Pages Free, or Vercel Hobby).
- **Zero browser CORS failure** (solves NSE MCP's `*.nseindia.*` CORS restriction cleanly!).
- **Sub-15ms perceived latency** via browser Cache API / IndexedDB + stale-while-revalidate.
- **Drop-in HTTP API symmetry:** Every static JSON path (`/data/themes/{slug}.json`, `/data/context/{slug}/{company}.json`) mirrors the exact REST shape if a dynamic API server is ever added in a future commercial phase!

### 3.2 Compact Static JSON Contracts (Light-First · 3-Axis · Variable Membership)

#### 1. Theme Card Bundle — `/data/themes/robotics.json` *(Variable Count: 6 Active + 1 Archived Exit · ~6 KB gz)*
```json
{
  "theme": {
    "tagId": "thm_robotics",
    "slug": "robotics",
    "displayName": "Robotics & Autonomous Systems",
    "themeArchetype": "TECHNOLOGY",
    "polarity": "BENEFICIARY_TAILWIND",
    "pastelFamily": "F1",
    "pastelBgHex": "#E8EFF6",
    "pastelInkHex": "#203D5B",
    "shortTagline": "Industrial automation controls, ASRS warehousing, autonomous defence systems, and actuator R&D across NIFTY 500.",
    "heroAssetPath": "/assets/themes/theme_robotics.webp",
    "heroFramingPattern": "INSET_EDITORIAL_PLATE"
  },
  "membershipSummary": {
    "universe": "NIFTY_500",
    "activeCount": 6,
    "archivedExitCount": 1,
    "variableMembershipNote": "Membership reflects verifiable primary-source disclosures rather than a fixed stock count."
  },
  "activeMembers": [
    {
      "isin": "INE003A01024",
      "slug": "siemens-india",
      "displayName": "Siemens Ltd.",
      "nseSymbol": "SIEMENS",
      "capBucket": "LARGE",
      "monogram": { "initials": "SI", "bgHex": "#E8EFF6", "inkHex": "#203D5B" },
      "valueChainRole": "vcr_L5_oems_integrators",
      "classification": {
        "evidenceCertainty": "AUDITED_STATUTORY",
        "financialMateriality": "MEANINGFUL",
        "commercialMaturity": "AT_SCALE",
        "hypothesisStatus": "HUMAN_REVIEWED"
      },
      "roleQualifier": "Factory automation, CNC/PLC controls & digital-twin enabler (not a robot-arm OEM)"
    },
    {
      "isin": "INE073K01018",
      "slug": "sona-comstar",
      "displayName": "Sona Comstar",
      "nseSymbol": "SONACOMS",
      "capBucket": "MID",
      "monogram": { "initials": "SC", "bgHex": "#EFEBF6", "inkHex": "#443463" },
      "valueChainRole": "vcr_L3_precision_subsystems",
      "classification": {
        "evidenceCertainty": "FILING_DISCLOSED",
        "financialMateriality": "MINOR",
        "commercialMaturity": "PILOT_MOU_RD",
        "hypothesisStatus": "HUMAN_REVIEWED"
      },
      "roleQualifier": "Actuator & gear co-development (Oct 2025 NEURA Robotics MoU; ₹62.6 Cr capex)"
    }
  ],
  "archivedExits": [
    {
      "isin": "INE117A01022",
      "slug": "abb-india",
      "displayName": "ABB India",
      "nseSymbol": "ABB",
      "classification": {
        "evidenceCertainty": "EXITED_DIVESTED",
        "financialMateriality": "NONE_OR_EXITED",
        "commercialMaturity": "DIVESTED_WINDING_DOWN"
      },
      "exitEffectiveDate": "2026-03-01",
      "exitSummary": "Divested Robotics division effective Mar 1, 2026 (₹1,568.20 Cr slump sale; Ind AS 105 Discontinued Operations). Retained continuing segments map to Private Manufacturing Capex, Data Centre Power, and MV/LV Grid."
    }
  ],
  "valueChainLinks": [
    {
      "direction": "UPSTREAM",
      "edgeType": "SHARED_CAPABILITY_BRIDGE",
      "targetSlug": "precision-engineering",
      "displayName": "Precision Engineering & Actuators",
      "edgeVerb": "Machines ball/roller screws, gears & bearings that transfer into robotic actuation"
    },
    {
      "direction": "SUBSTITUTION",
      "edgeType": "SUBSTITUTES",
      "targetSlug": "rare-earth-critical-derisking",
      "displayName": "Rare-Earth-Free Motors",
      "edgeVerb": "Replaces China heavy rare-earth magnet exposure in traction & actuator motors"
    }
  ]
}
```
*(Notice: Prices are **NOT** baked into `robotics.json`! The PWA joins quiet secondary EOD prices client-side from `/data/quotes-latest.json` by `isin`, so daily EOD price updates NEVER dirty or rebuild semantic research JSON!)*

#### 2. In-Context Stock Citations — `/data/context/robotics/sona-comstar.json` *(~2.5 KB gz)*
- Exposes `classification` (strictly 3 separate axes + `hypothesisStatus`), concise 2-sentence `contextThesis` specific to `(SONACOMS, thm_robotics)`, strictly **1 or 2 verified `citations`** (`citationRank IN (1,2)` with `previewCropPath` `<150 KB` WebP and canonical BSE/NSE `sourceUrl#page=N`), `financialDnaBadges` (including alias explainer when needed), and `alsoConnectsTo` bridge theme links (`EV Components`, `Precision Engineering`, `Railway Modernisation`, `China+1`).

#### 3. Air-Gapped Secondary EOD Snapshot — `/data/quotes-latest.json` *(~35 KB gz for all NIFTY 500)*
```json
{
  "tradeDate": "2026-12-23",
  "provider": {
    "id": "nse-mcp",
    "licenseScope": "PERSONAL_NON_COMMERCIAL",
    "commercialPermitted": false,
    "aiTrainingPermitted": false,
    "attributionText": "NSE EOD Bhavcopy via Official NSE MCP (Personal / Non-Commercial Educational Use Only)"
  },
  "quotesByIsin": {
    "INE073K01018": {
      "symbol": "SONACOMS",
      "closeInr": 978.80,
      "prevCloseInr": 965.95,
      "dayChangePct": 1.33,
      "pricesAdjusted": false,
      "corporateActionNotice": null
    }
  }
}
```

### 3.3 Replaceable Market Data Sync Flow (Official NSE MCP + Fallbacks)

```mermaid
sequenceDiagram
    participant Sync as Local Daily Sync (Node 26, post-18:30 IST)
    participant Reg as Provider Registry (LATTICE_DEPLOYMENT_MODE)
    participant MCP as Official NSE MCP (mcp.nseindia.in/bhavcopy/cm/mcp)
    participant SQL as Local SQLite 3.54 (eod_quotes)
    participant PWA as Stage 1 Light-First PWA

    Sync->>Reg: createMarketDataProvider(env)
    Note over Reg: Fail-closed guard: throws CommercialLicenseRequiredError\nif commercial mode && !provider.commercialPermitted
    Reg-->>Sync: NseMcpBhavcopyAdapter (personal mode)
    Sync->>MCP: tools/call get_cache_status({})
    MCP-->>Sync: cache_to: 2026-12-23 (7,202 symbols)
    loop 10 Sequential Batches (50 symbols/call, 1000ms polite delay)
        Sync->>MCP: tools/call get_bulk_quote({ symbols: [50 NSE tickers] })
        MCP-->>Sync: Raw unadjusted EOD OHLCV + prev_close + pct_change
    end
    opt Any |pct_change| > 15% Anomaly
        Sync->>MCP: tools/call get_corporate_actions({ symbol, fromDate, toDate })
        MCP-->>Sync: Split / Bonus / Demerger adjustmentFactor & exDate
    end
    Sync->>SQL: Upsert eod_quotes + corporate_actions_cache (Air-Gapped!)
    Sync->>PWA: Export static quotes-latest.json (~35 KB gz)
    Note over PWA: Displays quiet #5A606A secondary INR EOD price\n(Zero browser calls to NSE MCP -> Zero CORS failure!)
```

- **Fallback Chain (Zero Lock-In):** If NSE MCP returns HTTP `403` (Akamai WAF — immediate abort, no aggressive retry!) or experiences downtime, the user switches `LATTICE_MARKET_DATA_PROVIDER=bhavcopy-csv` pointing to an official downloaded NSE or BSE **UDiFF CM Bhavcopy CSV** (34-col ISO 20022 format with native `ISIN`), or continues reading seamlessly from the latest cached SQLite EOD snapshot.
- **Forbidden Server Tool:** `NseMcpBhavcopyAdapter` strictly allow-lists read-only tools (`get_cache_status`, `get_bulk_quote`, `get_ltp_by_date`, `get_corporate_actions`) and **never invokes `force_gc`** (`readOnlyHint: false`).

---

## 4. Local Open-Source Ingestion & 3-Axis Classification Pipeline (`$0/mo`)

### 4.1 Zero-Paid-Orchestration Local Pipeline on Apple Silicon (16 GB RAM)

Instead of cloud orchestrators (Temporal/Prefect Cloud/Cloud Run Jobs) or paid GPU pods, Stage 1 runs clean, idempotent, resumable **local Python 3.9+ / Node 26 CLI commands** backed by SQLite state checkpoints:

```mermaid
flowchart LR
    F1["1. Local Filing Intake\nBSE/NSE Reg 30 + AR PDFs + XBRL\nSHA-256 Deduplication\n4-Lane Triage (84.5% Noise Dropped)"]
    F2["2. Clean-Room Local Parsing ($0)\nLane A: Arelle (Ind-AS XBRL)\nLane B: pypdfium2 (Apache-2.0) + Docling (MIT)\nSection Classifier + Concall Diarizer + Form AOC-1"]
    F3["3. Epoch & Anti-Inversion Classifier\nservices/classifier (Python 3.9+)\n- fiscal_period_end_date <= exit_effective_date\n- Fellow-Sub Exclusion (B&R, Intelligrated, Parent AG)\n- Customer-Only & RPA Exclusion"]
    F4["4. Verification & Snapshot Export\n5-Stage Quote Verifier + Numeric Lock\nMax-2 Non-Padding Citation Selector\nLexicon Linter -> SQLite 3.54 -> Static JSON"]

    F1 --> F2 --> F3 --> F4
```

- **Why Open-Source Local Parsing Runs Comfortably on 16 GB Apple Silicon:**
  - **Lane A (`Arelle`, Apache-2.0):** Deterministic Ind-AS 108 segment notes, Ind-AS 105 Discontinued Operations, Ind-AS 107 FX/rate sensitivity, and BRSR XBRL in milliseconds on CPU.
  - **Lane B (`pypdfium2`, Apache-2.0 + `Docling`, MIT):** Clean-room permissive licenses (strictly avoiding PyMuPDF's AGPLv3 restriction!). Runs natively on Apple Silicon CPU/MPS; processes a 300-page Indian Annual Report in ~30–60 seconds locally (`$0`).
  - **Lane C (Optional Selective Multimodal Extraction for Complex PPT Charts):** Runs **only** on chart-heavy slides flagged by the complexity router (~10–20 slides/company) — executable locally via open-weights VLM or manual/free-tier API quota within personal rate limits, with deterministic verification against extracted text/numbers.
- **Canonical Test Case #0 Built Into CI (`services/classifier/tests/test_abb_march_2026.py`):**
  - Verifies on every `npm test` run that feeding ABB India's CY24/CY25 Annual Reports (including the **April 9, 2026** CY25 AR with `fiscal_period_end_date = 2025-12-31`) alongside the **March 1, 2026** BTA slump sale disclosure (`event_effective_date = 2026-03-01`) deterministically places `ABB` into `archivedExits` (`EXITED_DIVESTED`) for `thm_robotics` while preserving its `AT_SCALE` continuing presence in Electrification / Motion / Private Manufacturing Capex and excluding unlisted fellow subsidiary `B&R Industrial Automation Pvt. Ltd.`!

---

## 5. Honest Personal Cost Model (`$0/mo`) & Pre-Commercial Transition Gate

### 5.1 Stage 1 Active Architecture Cost Breakdown (Personal Project)

| Layer | Active Stage 1 Tooling | Hardware / Tier | Monthly Cost (USD) | Monthly Cost (INR) |
| :--- | :--- | :--- | :---: | :---: |
| **Database & Search** | Local SQLite 3.54 (WAL + FTS5 + JSON1 + Recursive CTEs) | Local Apple Silicon Mac (16 GB RAM, <200 MB disk) | **$0** | **₹0** |
| **Classification Engine** | `services/classifier` (Python 3.9+ stdlib) + `packages/*` (Node 26) | Local Mac execution + `unittest` / `node --test` | **$0** | **₹0** |
| **Document Parsing** | `Arelle` (XBRL) + `pypdfium2` (Apache-2.0) + `Docling` (MIT) | Local Mac CPU/MPS (batch offline runs) | **$0** | **₹0** |
| **Secondary EOD Quotes** | Official NSE MCP (`nse-bhavcopy`, 10 calls/day) + UDiFF CSV fallback | Free non-commercial personal access | **$0** | **₹0** |
| **Stage 1 PWA Hosting** | Local `localhost` / Cloudflare Pages Free / Vercel Hobby (static JSON) | Free personal static tier (well within bandwidth caps) | **$0** | **₹0** |
| **Source Control & CI** | Private GitHub Repo `katic5/lattice` + GitHub Actions | Free personal tier (2,000 CI min/mo) | **$0** | **₹0** |
| **TOTAL STAGE 1 ACTIVE** | **Full Local-First Personal NIFTY 500 Architecture** | **Zero Paid Subscriptions or Cloud Lock-In** | **$0 / mo** | **₹0 / mo** |

### 5.2 Explicit Pre-Commercial Transition Gate (Required BEFORE Any Public/Commercial Launch)

Because Stage 1 deliberately relies on personal/non-commercial resources, Lattice enforces an explicit architectural gate before ever opening to external or paying users:

| Gate Item | Personal Mode (`LATTICE_DEPLOYMENT_MODE=personal`) | Mandatory Action Before Commercial Launch (`commercial`) | Indicative Future Budget Reference |
| :--- | :--- | :--- | :--- |
| **1. EOD Market Data License** | `NseMcpBhavcopyAdapter` / `NsePublicBhavcopyCsvAdapter` (`commercialPermitted: false`) | Flip `LATTICE_DEPLOYMENT_MODE=commercial` (which hard-blocks non-commercial adapters!) and implement `LicensedCommercialProviderAdapter` backed by an official **NSE Data & Analytics Display License**. | ~₹90,000/yr + 18% GST per medium (~$105/mo single PWA medium) |
| **2. Corporate Filings & XBRL Feed** | Local personal downloads of official BSE/NSE/Issuer IR disclosures | Procure a commercial **BSE Corporate Data / Single Filing** or exchange-empanelled vendor (**CMOTs / Accord ACE**) redistribution feed. | ~₹2.5L–₹3.0L/yr (~$260/mo) |
| **3. Cloud Database & Edge Hosting** | Local SQLite 3.54 + free static PWA hosting | Migrate SQLite DDL 1:1 to managed **PostgreSQL 17 (`ap-south-1` Mumbai)** + `pgvector 0.8` + Cloudflare R2/Pages Pro only when multi-user concurrent writes or dynamic personalization demand it. | ~$150–$215/mo (NIFTY 500 scale) |
| **4. Legal & SEBI RA Counsel** | Personal research tool + strict `DISCLAIMER.md` + `check-lexicon.mjs` | Obtain formal Indian securities-law review confirming non-advisory indexing boundaries (especially Archetype #13 *Transition Watch*) prior to public monetization. | One-time legal review |

---

## 6. Security, Regulatory Compliance & Air-Gap Guardrails

### 6.1 SEBI Research Analyst (RA) Non-Advisory Architecture

Lattice operates strictly as a **factual primary-source corporate filing index and economic exploration atlas** — never investment advice, research recommendations, or trade signals:
- **Zero Advisory or Hype Vocabulary (CI-Enforced):** `scripts/check-lexicon.mjs` and `packages/contracts/src/lexicon-guard.mjs` programmatically fail tests/builds if recommendation phrasing, action directives, price-target language, or hype labels appear in UI copy, theses, taxonomy metadata, or documentation.
- **3-Axis Transparency Instead of Opaque Rankings:** Separating `Evidence Certainty`, `Financial Materiality`, and `Commercial Maturity` prevents any visual misinterpretation as a "stock rating" or "ranked pick list".
- **Archetype #13 (*Transition Watch* / `DISRUPTION_HEADWIND`) Neutrality Gate:** Framed calmly in `#F7E8D0` warm stone-amber with neutral factual exposure pills and mandatory balanced max-2 citations (`LEGACY_EXPOSURE_PROOF` paired with `PIVOT_MITIGATION_PROOF`) sourced strictly from audited segment notes and Risk/MD&A disclosures.
- **Secondary Prices & Zero Broker Links:** Quiet `#5A606A` EOD INR figures only, zero candlesticks, zero technical indicators, and zero broker SDKs or affiliate links (aligned with SEBI's Oct 2024 Unregistered Entity Association Circular).

### 6.2 Official NSE MCP Terms of Use (`15/12/2026`) Technical Guardrails

1. **Strict Personal-Mode Runtime Lock:** `services/market-data/src/registry.mjs` inspects `LATTICE_DEPLOYMENT_MODE` and `LATTICE_ENV` fail-closed, throwing `CommercialLicenseRequiredError` if any `commercialPermitted: false` adapter is requested in commercial mode.
2. **Hard Data-Wall Against AI/ML Training:** NSE's December 15, 2026 Terms strictly prohibit training or fine-tuning AI/ML models or algorithms on NSE MCP data. Architecturally, `services/classifier/` has zero imports from `services/market-data/` and never opens or queries `eod_quotes` (validated via static import checks and separate SQLite isolation option).
3. **Polite Exchange Courtesy:** Strict 1-concurrency sequential batching (10 requests × 50 symbols with 1,000ms delay), 1 sync/day post-18:30 IST, immediate abort on HTTP `403`, and hard exclusion of the server-side `force_gc` admin tool.
4. **Raw Unadjusted Price Honesty:** Automatic `get_corporate_actions` check on `|dayChangePct| > 15%` flags splits/bonuses transparently and suppresses raw `% change` on demerger ex-dates.

### 6.3 Copyright, Privacy & Local Data Hygiene

- **No Public Redistribution of Raw Issuer PDFs:** Full Annual Reports, Investor Presentations, and Transcripts remain strictly inside local gitignored storage (`~/.lattice/archive/`). The Stage 1 PWA displays ONLY verified short factual excerpts (≤280 chars), single-page cropped visual proofs (`<150 KB` WebP), and outbound links to canonical BSE/NSE/Issuer IR filing URLs (`source_url#page=N`).
- **Zero Telemetry / Local-Only User Data:** Personal exploration trails and saved reading lists live strictly in browser `IndexedDB` / local SQLite — zero external analytics trackers, zero third-party PII collection, and 100% India data residency by default when kept local or hosted in `ap-south-1` later.

---

## 7. Cross-Workstream Verification Matrix (v3 Complete)

| Peer Workstream | Verified Synchronization Points in `sys-architect.md` v3 | Status |
| :--- | :--- | :---: |
| **`@repo-engineer` (`#57`) & `@github-pm` (`#62`)** | Native `npm` workspaces (`packages/*`, `services/market-data`, `apps/web` stub), Python 3.9+ stdlib `services/classifier`, `scripts/check-lexicon.mjs`, Apple Silicon 16 GB `$0/mo` local stack, Stage 1 PWA only (zero Expo/Docker/Postgres/paid cloud). | **Aligned** |
| **`@nse-mcp-researcher` (`#58`), `@data-pipeline` (`#65`) & `@nse-mcp-coder` (`#68`)** | Live `nse-bhavcopy-redis-mcp v1.0.0` (`25` tools, `10` sequential `get_bulk_quote` batches, `get_cache_status`, `get_corporate_actions`, `force_gc` forbidden), browser CORS handled via local daily sync -> `eod_quotes` + `eod_sync_runs` (`SqliteEodCache`) -> `quotes-latest.json` (~35 KB gz), `corporate_action_events`, UDiFF CSV fallbacks, fail-closed `CommercialLicenseRequiredError`, zero-AI-training air-gap. | **Aligned** |
| **`@abb-forensics` (`#61`), `@scoring-scientist` (`#67`) & `@classifier-coder`** | Canonical Test Case #0 (`ABB` Mar 1, 2026 slump sale vs Apr 9, 2026 CY25 AR 39-day lag defeated by `fiscal_period_end_date <= event_effective_date`), `IND_AS_105_DISCONTINUED_OPS`, `FELLOW_SUBSIDIARY_EXCLUDED` (`B&R`, `Intelligrated`) + `PARENT_ENTITY_EXCLUDED` (`SCHAEFFLER AG`), **6 active NIFTY 500 Robotics members + 1 archived exit (`ABB`)**, exact 3-axis enums (`AUDITED_STATUTORY`..`INSUFFICIENT_OR_EXCLUDED`, `PRIMARY`..`NONE_OR_EXITED`, `AT_SCALE`..`DIVESTED_WINDING_DOWN`) + `hypothesis_status`. | **Aligned** |
| **`@palette-researcher` (`#59`), `@ux-architect` (`#66`) & `@visual-assets` (`#60`/`#63`)** | *Alabaster & Mineral Atelier* light-first tokens (`#F7F4EE`, `#FDFCF9`, `#1C1F24`, `#5A606A` quiet secondary `₹` prices, `#1E4466` Prussian Indigo, 6 pastel families `F1`–`F6` across 16 archetypes), Split-Frame Folio & Inset Editorial Plate card framing (zero dark scrims), calm `Atlas · Search · Trails` dock. | **Aligned** |
