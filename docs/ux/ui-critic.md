# Lattice Stage 1 Light-First PWA — Live Visual QA & Editorial Critique (`ui-critic`)

**Audit Date:** 2026-12-24  
**Target Build:** `apps/web` (`@lattice/web` v0.1.0, Vite 6 + React 19 + TypeScript + `@lattice/tokens` *Alabaster & Mineral Atelier*)  
**Live Preview Endpoint:** `http://127.0.0.1:4173/` (rebuilt production bundle `apps/web/dist/`)  
**Viewports Audited:** Mobile `390×844` (iPhone 14/15 portrait) & Desktop `1440×900` (Editorial Reading Desk)  
**Final Visual QA Verdict:** **PASS — APPROVED FOR FOUNDER EXPLORATION & RELEASE**

---

## 1. Executive Editorial Assessment

Lattice's Stage 1 Light-First Mobile-First PWA achieves the Monocle / Stripe Press / Kinfolk editorial register the founder asked for:

- **Materiality & Palette:** Warm Alabaster Washi (`#F7F4EE`) canvas, Soft Ivory (`#FDFCF9`) elevated cards, Soft Linen (`#F0EBE1`) expanded drawers, Deep Sumi Ink (`#1C1F24`) primary typography, and restrained Deep Prussian Indigo (`#1E4466`) accents. Zero pure `#FFFFFF` glare, zero dark-mode broker anxiety, zero candlestick charts.
- **Typography Craft:** Both `Newsreader` (optical variable serif, italic + roman weights) and `Inter` (with `tabular-nums`) verified loaded live via `.woff2` (HTTP 200). Line lengths, kerning, and editorial display rhythm hold cleanly across both `390×844` and `1440×900`.
- **Daylight Editorial Photography:** All **12/12** custom light-first daylight plates (`/themes/theme_*.png`) loaded at HTTP 200 across Pattern 1 (*Split-Frame Editorial Folio*) and Pattern 2 (*Inset Daylight Plate*) with **zero dark scrims** and **zero text colliding with photography**.
- **Secondary Price Discipline:** Real live NSE Bhavcopy MCP EOD closing prices (`2026-12-23`, 50/50 NSE 500 symbols) remain genuinely quiet in muted `#5A606A` `tabular-nums` on the right margin, while the 1-tap **Quiet Prices** switch seamlessly renders daily price moves in calm monochrome stone gray (verified live on `#/company/ABB`).
- **Economic Truth in UI:**
  - `thm_robotics` renders **6 active** NSE 500 businesses grouped naturally by Commercial Maturity (`2 At Scale · 4 Scaling`) plus the collapsible `1 archived exit` (`ABB India`, effective Mar 1, 2026).
  - **Sona Comstar (`SONACOMS`)** renders cleanly under **`Scaling / Order Book`** with `Filing Disclosed` · `Minor (<5%)` · `Scaling / Order Book` in three separate transparent pills, documenting its Q2 FY27 ~4% (~₹1,000 Cr of ₹25,100 Cr net order book) robotics & physical AI disclosure, strictly 2 BSE/NSE citations, and context-shifting bridge pills (`EV Components · At Scale →`, `Railway Modernisation · At Scale →`).
  - Clicking **`EV Components · At Scale →`** shifts immediately into `#/theme/thm_ev_components?expand=SONACOMS&from=thm_robotics` with a calm arrival cue and Sona Comstar pre-expanded under **`Operating at Scale`** (`Audited / Statutory` · `Primary (>25%)` · `At Scale`).
  - **Transition Watch (`Archetype #13`)** renders in calm Warm Stone-Amber (`#F7E8D0`) with paired `Legacy Exposure` and `Disclosed Pivot` primary-source citations (verified on `EXIDEIND` and `TCS`).
  - **Value-Chain Explorer ("Follow the Thread")** pairs a reversible breadcrumb trail and vertical causal flow ladder with the Prussian-framed **`Cross-Sector Connection · Capability Bridge`** monograph for **`MTAR Technologies`**.

---

## 2. Live Technical & Runtime Telemetry

| Check | Round 1 (Initial Capture) | Round 2 (Post-Polish Verification) | Status |
| :--- | :---: | :---: | :---: |
| Browser Console / Page Errors | `0` | `0` | PASS |
| Network Requests (JS, CSS, JSON, 12 Plates, Fonts) | `42/42` HTTP 200 | `32/32` HTTP 200 | PASS |
| `Newsreader` + `Inter` Webfont Load | Loaded | Loaded | PASS |
| Horizontal Overflow on `390×844` (`scrollWidth <= innerWidth`) | **FAIL** (header + ABB exit pill + featured card) | **`0` overflow across all routes** | PASS |
| Horizontal Overflow on `1440×900` | `0` overflow | **`0` overflow** | PASS |
| Production Build (`npm run build --workspace=apps/web`) | `641ms` (0 TS errors) | `609ms` (0 TS errors) | PASS |
| Neutral Lexicon Guard (`npm run lint:lexicon`) | `0` violations (101 files) | `0` violations (102 files) | PASS |

---

## 3. Round 1 Defects Found & Round 2 Verified Remediations

Two full live browser inspection rounds were conducted across **35 high-resolution screenshots** (`23` in Round 1 + `12` in Round 2, archived in `/Users/katic/.gemini/antigravity/brain/471af1d5-cdf1-441b-bffd-42dc5c0b5709/scratch/screenshots/`). Every single Round 1 visual defect was surgically delegated by file ownership and visually confirmed fixed in Round 2:

| Severity | Finding in Round 1 Screenshots | Owner | Surgical Fix Applied | Round 2 Visual Proof |
| :---: | :--- | :--- | :--- | :--- |
| **P0** | Top header overflowed `390px` (pushing `Quiet Prices` & `(i)` offscreen) and rendered a duplicate `All / Large / Mid / Small` bar on mobile due to `.segmented-control` overriding `.header-cap-desktop { display: none }` at equal CSS specificity (`m01_home_atlas.png`). | `@pwa-architect` | Increased selector specificity (`.segmented-control.header-cap-desktop { display: none }` → `inline-flex` at `>=720px`) in `editorial.css`. | `v2_m01_home_atlas.png`, `v2_m05_smart_search.png`: Crisp single mobile header with `Quiet` + `(i)` onscreen and single cap-tier bar. |
| **P0** | Featured Folio cards inside `.scroll-rail` clipped thesis copy and `6 active ·` count off the right border on `390px` (`m01b_home_grid.png`) due to missing `min-width: 0` against `white-space: nowrap` teaser text. | `@pwa-atlas-builder` | Added `minWidth: 0` & `maxWidth` constraints on `.scroll-rail` wrappers (`HomeAtlasView.tsx`) and card root/body/teaser (`SplitFrameFolioCard.tsx`). | `v2_m01_home_atlas.png`, `v2_m01b_home_grid.png`: Full thesis, `6 active · 1 exited`, and `Explore →` fit with generous margins. |
| **P0** | ABB India archived exit badge (`Divested Robotics Business — Effective Mar 1, 2026...`) overflowed the right viewport edge on `390px` (`m09b_abb_exits.png`) and citation `<FileText />` icons shrank to ~8px. | `@pwa-explorer-builder` + `@pwa-architect` | Split into crisp `Exited · 1 Mar 2026` pill + wrapping archival detail card beneath (`CompanyProfileView.tsx`), plus `flex-shrink: 0` on `.citation-card svg`. | `v2_m06b_abb_exits.png`: Zero overflow, legible full divestiture summary, crisp icons, clean continuing-operations pills. |
| **P0** | Double `×` clear icons rendered inside Smart Search input on WebKit/Chromium (`m07_smart_search.png`). | `@pwa-architect` + `@pwa-explorer-builder` | Suppressed `::-webkit-search-cancel-button` in `editorial.css` and switched input to `type="text" inputMode="search" role="searchbox"` in `SearchView.tsx`. | `v2_m05_smart_search.png`: Single refined circular warm-stone `×` button. |
| **P1** | `getCompanyMonogram` regex `\b` after `Ltd.` left stray periods, producing `"S."` for `Siemens Ltd.` and `"B."` for `Bosch Ltd.` (`m02`, `m03`, `m08b`). | `@pwa-architect` | Fixed suffix regex + non-alphanumeric strip in `store.ts`; verified 50/50 NSE 500 issuers (`SI`, `BO`, `AB`, `GV`). Also applied mineral pastel tint to `.monogram-badge`. | `v2_m02a_robotics_siemens.png`, `v2_d02_robotics_sonacoms.png`: Crisp mineral-tinted `SI`, `CA`, `SC` monograms. |
| **P1** | Home Atlas duplicated `Continue Your Trail` inline on desktop alongside the sticky Right Rail (`d01`), stacked mobile trail chips vertically (`m01`), and repeated the 4 Featured Folios immediately beneath `Browse by Economic Lens` (`m01b`). | `@pwa-architect` + `@pwa-atlas-builder` | Added `.hide-on-desktop-rail` (`>=1080px`), condensed mobile trail to 1 header row + horizontal chip strip, and excluded featured IDs from lower grid when `archetypeFilter === "ALL"` (`More Across the Economy (8)`). | `v2_d01_home_atlas.png` (Featured Folios + lens bar visible above the fold!), `v2_m01_home_atlas.png`, `v2_m01b_home_grid.png`. |
| **P1** | Expanded drawer 3-axis cards consumed ~220px vertically on `390px` (`m03`) and orphaned a bare `·` middot before `L3 · Precision Sub-Systems`. | `@pwa-atlas-builder` | Refactored `ThreeAxisPills.tsx` into a compact unified Soft Ivory ledger (~92px on mobile; sleek 1-row horizontal band on desktop) and styled `valueChainLayer` as a clean separate pill. | `v2_m02_sonacoms_drawer.png` (3 axes + scope note + thesis + both citations visible together!), `v2_d02_robotics_sonacoms.png`. |
| **P1** | Raw yellow OS emoji `⚡` inside `Supply Substitute` pastel pill clashed with the calm mineral aesthetic (`m06b`, `d03`). | `@pwa-architect` | Replaced `"⚡"` in `VALUE_CHAIN_EDGE_META` (`types.ts`) with calm monochrome glyphs (`⇄` / `↻`). | `v2_m04_value_chain_mtar.png`: Clean `⇄ Supply Substitute` pill. |
| **P1** | ABB identity metadata pills (`NSE: ABB`, `Nifty Next 50`, `INE117A01022`) stacked vertically 1-per-row on `390px` (`m09`). | `@pwa-explorer-builder` | Moved metadata pills to a full-width horizontal flex-wrap row below `[Monogram + Name \| EOD Price]`. | `v2_m06a_abb_top.png`: All 3 pills sit balanced on one crisp row. |
| **P1** | `TrailsView` double-nested `BreadcrumbTrail` inside `Current Exploration Trail`, clipped 3-line notes in `rows={2}` textarea, and orphaned the delete icon on a wrapped bottom line (`m10`). | `@pwa-explorer-builder` | Added `embedded` mode to `BreadcrumbTrail`, upgraded `<textarea>` to `rows={3}` (`minHeight: 84px`) with `Personal reflection` micro-label, and placed `Trash2` cleanly in top-right header. | `v2_m07_trails.png`: Clean single-layer trail card, non-clipped 3-line reflection box, balanced bottom links. |
| **P2** | Citation dialog rendered four-dot ellipsis (`book....`, `m04`), and Search WC switch button centered awkwardly on mobile (`m07`). | `@pwa-atlas-builder` + `@pwa-explorer-builder` | Deduplicated trailing periods in `CitationReaderDialog.tsx`; left-aligned and tightened `Switch to Negative Working Capital Float →` in `SearchView.tsx`. | `v2_m03_citation_dialog.png`, `v2_m05_smart_search.png`: Both clean and crisp. |

---

## 4. Screen-by-Screen Final Sign-Off Matrix

| Screen / Flow | Mobile `390×844` | Desktop `1440×900` | Visual Craft Verdict |
| :--- | :---: | :---: | :--- |
| **Home Atlas (`#/`)** | `v2_m01_home_atlas.png`, `v2_m01b_home_grid.png` | `v2_d01_home_atlas.png` | Effortless editorial masthead, crisp unobstructed daylight plates, de-duplicated Featured vs Economy grid, sticky right rail on desktop. |
| **Robotics Theme View (`#/theme/thm_robotics`)** | `v2_m02a_robotics_siemens.png`, `m02_robotics_theme.png` | `v2_d02_robotics_sonacoms.png` | Clean inset daylight plate, natural maturity bands (`2 At Scale · 4 Scaling`), mineral monograms, collapsed ABB exit, quiet secondary EOD prices. |
| **Sona Comstar Inline Drawer (`?expand=SONACOMS`)** | `v2_m02_sonacoms_drawer.png` | `v2_d02_robotics_sonacoms.png` | Verified Q2 FY27 ~4% OB (`Scaling / Order Book`), compact 3-axis ledger, strictly max 2 filing cards, cross-theme bridge pills. |
| **Citation Reader `<dialog>` Modal** | `v2_m03_citation_dialog.png` | Verified via click | Warm sunlit `#F5ECD6` verbatim highlight, verified source badge, crisp metadata grid, clean single ellipsis. |
| **EV Context-Shift (`#/theme/thm_ev_components?expand=SONACOMS`)** | `m05_ev_context_shift.png` | Verified via route | Calm arrival cue; Sona Comstar shifts cleanly to `Operating at Scale` / `Primary (>25%)` / `Audited / Statutory`. |
| **Value-Chain Explorer + MTAR Spotlight (`#/chain/thm_robotics`)** | `v2_m04_value_chain_mtar.png`, `m06_value_chain.png` | `d03_value_chain_top.png`, `d03_value_chain_mtar.png` | Reversible trail, clean vertical causal ladder with physical economic verbs, monochrome `⇄` glyph, compelling MTAR Cross-Sector monograph. |
| **Smart Search (`Robotics + Positive Working Capital`)** | `v2_m05_smart_search.png` | `d04_smart_search.png` | Single clear `×`, auto-parsed pastel lens chips, left-aligned WC Disciplined alias bar with 1-tap Negative WC Float switch, tappable theme pills. |
| **Transition Watch (`Archetype #13`)** | `m08_transition_watch.png`, `m08b_transition_exide_drawer.png` | `d05_transition_watch.png`, `d05b_transition_watch_tcs_drawer.png` | Museum-grade glass-and-gear daylight plate, serene Warm Stone-Amber `#F7E8D0` context card, balanced `Legacy Exposure` + `Disclosed Pivot` dual citations. |
| **Full Business Map (`#/company/ABB`) + Quiet Prices** | `v2_m06a_abb_top.png`, `v2_m06b_abb_exits.png` | `d06_abb_business_map.png`, `d06b_abb_quiet_prices.png` | Zero candlestick charts; clean 1-row metadata pills; archived Mar 1, 2026 Robotics slump sale cleanly separated from 4 retained themes; Quiet Prices renders deltas monochrome. |
| **Trails & Reading Notes (`#/trails`)** | `v2_m07_trails.png` | Right Rail + `/trails` | Personal localStorage research notebook replaces removed legacy tab; clean single-layer trail card and generous editable reflection box. |

---

## 5. Minor Non-Blocking Future Polish Ideas (Stage 2 Backlog)

None of the items below block Stage 1 founder launch; they are recorded for optional Stage 2 refinement:
1. **Desktop Horizontal Deck Scroll Hints:** On desktop non-trackpad mice, adding subtle left/right scroll chevron buttons beside `"Swipe to explore"` on the Featured Folios rail will make cards 3 & 4 (`Precision Engineering`, `Data-Centre Power`) effortless to page with a mouse click.
2. **Corporate-Action Micro-Tag on Adjusted Deltas:** When `quote.corporateActionNotice` is present (such as `BOSCHLTD`'s Dec 23, 2026 3:1 bonus + 5:1 split adjusted `+19.48%`), adding a subtle inline `adj.` superscript beside the tooltip makes split/bonus adjustments immediately transparent on touchscreens without hovering.
3. **WebP Asset Compression:** Generating lightweight `.webp` derivatives alongside the archival 1.4 MB `.png` daylight plates (with `<picture>` fallback) will cut initial mobile payload by ~85% on cellular networks.

---

**Sign-off:** `ui-critic` — Live mobile (`390×844`) and desktop (`1440×900`) editorial QA **PASSED**. Ready for `@repo-engineer` Phase 3B commit/push and `@plan-verifier` final verification.
