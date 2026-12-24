# Lattice Complete NIFTY 500 Atlas — Live Multi-Viewport Visual QA & Editorial Critique (`ui-critic`)

**Audit Date:** 2026-12-24  
**Target Build:** `apps/web` (`@lattice/web` v0.1.0 — Phase 5 Complete 500-Company NIFTY 500 Atlas, `106` LIVE themes across `18` families, `16` pure-white pen-and-ink technical sketches, `500/500` NSE MCP EOD quotes, `1,212` audited citations)  
**Live Preview Endpoint:** `http://127.0.0.1:4173/` (`apps/web/dist/`)  
**Viewports Audited (Part IV §11 Mandate):** **`360×800`** · **`390×844`** · **`768×1024`** · **`1440×900`**  
**Total High-Resolution Live Screenshots Inspected:** **82 screenshots** (`35` Phase 3 + `21` Phase 4 + **`26` Phase 5**: `18` initial `p5_*.png` + `8` final verification `p5v2_*.png`)  
**Final Visual QA Verdict:** **PASS — PHASE 5 COMPLETE NIFTY 500 ATLAS APPROVED (10/10)**

---

## 1. Executive Editorial Assessment (Phase 5 Refinement)

Phase 5 scaled Lattice from 12 themes / 50 companies to the **entire official Dec 23, 2026 NIFTY 500 universe (`500/500` searchable & `500/500` actively themed across `106` LIVE themes and `18` families)** while elevating editorial craft across every single surface cited in `Lattice-Agent-Brief.md`:

1. **Asymmetric Homepage & Prominent Hand-Drawn Ink Sketches (`p5v2_d01_home.png`, `p5_t01_home.png`, `p5_m390_01_home.png`, `p5_m360_01_home.png`):**
   - Breaks visual monotony cleanly with a 2-column lead card for **Urbanisation** (`109 companies · 12 subthemes`, `132×132px` seamless `sketch_urbanisation.png`, clickable subtheme links `Home Loans`, `Housing Development`, `Building Materials`, `Plumbing & Sanitation`, `+8 more`), paired beside curated themes (`Robotics`, `The SIP Economy`, `Power Grid Bottlenecks`, `Semiconductor Packaging`) carrying **+35–40% larger `96×96px`** technical ink sketches that melt invisibly onto Soft Ivory (`#FDFCF9`) via `mix-blend-mode: multiply`.
   - **Zero truncated company-name strings (`...` eliminated):** Complete company names wrap cleanly with quiet `+N` counts and zero orphaned middots.
   - **Unambiguous Controls:** Replaced `All (12)` / `All 16 ▾` with plain-English `Featured · What they sell · How cash moves · What could change` + prominent **`Browse all 106 themes →`** linking to `#/themes`.
   - **Immediate Serendipitous Discovery:** All 4 **`Across Industries`** cards (`Cupid Limited`, `MTAR Technologies`, `Sona Comstar`, `Amber Enterprises`) sit completely unclipped inside the opening `1440×900` viewport, using verified disclosures (zero unsupported "70% AI data-centre fuel cells" teaser, zero inferred `₹1,000 Cr`).
2. **Beloved Desktop Robotics Spread Preserved + Business-First Mobile Rows (`p5_d04`, `p5_t02`, `p5v2_m390_01_robotics.png`, `p5v2_m390_02_sonacoms_drawer.png`):**
   - Desktop (`1440×900`) and Tablet (`768×1024`) preserve all 6 Robotics businesses, plain-English `Orders secured` stage heading, quiet secondary prices, ABB India Mar 2026 archived exit, and borderless `Related themes` margin with crisp target `shortThesis` captions.
   - Mobile (`390×844` & `360×800`) dedicates **100% full row width** beneath `[Name + Ticker | quiet EOD Price]` to plain-English `economicRole` (`Motors, actuators, and radar sensors for robots`, `Control systems and digital twins for automated factories`) with **zero mid-sentence truncation**, bringing **4 full readable company rows** above the floating capsule dock on `390×844`.
3. **Strict Citation Honesty & Exact Primary Document Provenance (`p5v2_d03_sona_dialog_and_back.png`, `p5v2_m360_01_dialog_summary.png`):**
   - **`Verified excerpt`** (with quotation marks + checkmark) renders **strictly** when `isVerbatimVerified(citation) === true`. Sona Comstar Slide 13 (`Q2 FY27 deck · p. 14`) displays `Period: Q2 FY27`, full row/column/unit/date table context around the verbatim `₹9 bn (4%) 5` row, and a pinned **`Open PDF ↗`** linking directly to BSE's permanent `AttachHis` PDF.
   - **`Lattice summary · Paraphrased from filing`** renders cleanly **without quotation marks and without any checkmark** (`p5v2_m360_01_dialog_summary.png` on `360×800` Kirloskar Brothers), alongside real `Period: Q2 FY27` and a pinned **`Open PDF ↗`** footer immediately tappable without scrolling.
   - **Browser Back Modal Guard Verified Live:** Pressing browser `Back` while `CitationReaderDialog` is open immediately closes the overlay (`openDialogCountAfterBack === 0`) and restores clean navigation and focus.
4. **Decoupled 500-Company Search & Full 106-Theme Browse Directory (`p5v2_d02`, `p5v2_d04`, `p5v2_d05`, `p5_d08`, `p5_d09`, `p5_d10`):**
   - `Cupid` returns **`Cupid Limited · CUPID`** #1 (`Makes condoms, personal lubricants, diagnostic test kits, and personal care`) with full clickable themes (`Sexual & Reproductive Health`, `Diagnostic Test Kits`, `Personal & Home Care`) and zero IVF confusion.
   - `RELIANCE` returns **`Reliance Industries · RELIANCE`** #1 (`Refines crude oil and petrochemicals, runs Jio telecom, retail stores and media`) with full roles (`Oil, Gas & Refining`, `Urban Connectivity`, `Supermarkets & Modern Retail`, `Media, Cinemas & Visual Effects`) distinct from `Reliance Power`, AND surfaces a 1-click **`Show Reliance Industries (RELIANCE) outside active filters`** escape whenever an active theme filter conflicts (`p5_d10`).
   - `SIP` cleanly separates **`The SIP Economy`** (AMCs) from **`Fund Recordkeeping`** (registrars), while `#/themes` groups all 106 LIVE themes across 18 families showing only dedicated custom sketches (zero repeated fallback illustrations).

---

## 2. Phase 5 Multi-Viewport Telemetry (`360×800`, `390×844`, `768×1024`, `1440×900`)

| Check | `360×800` | `390×844` | `768×1024` | `1440×900` | Verdict |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Console / Page Errors | `0` | `0` | `0` | `0` | **PASS** |
| Failed Network Requests (`16/16` sketches + JSON + Fonts) | `0` | `0` | `0` | `0` | **PASS** |
| Horizontal Overflow (`scrollWidth > innerWidth`) | `0px` | `0px` | `0px` | `0px` | **PASS** |
| `Newsreader` + `Inter` Fonts & Legibility (`>=14.5px` body / `>=13px` meta) | Verified | Verified | Verified | Verified | **PASS** |
| Primary Touch Targets (`>= 44px`) & Dock Clearance | Verified | Verified | N/A (top nav) | N/A (top nav) | **PASS** |
| Robotics Above-the-Fold Readable Rows | `3+` full unclipped | **`4` full rows above dock** | `6` full rows + exit | **`6` full rows + exit + margin** | **PASS** |
| Browser `Back` Closes Open Citation `<dialog>` | Verified | Verified | Verified | **`openDialogs === 0`** | **PASS** |
| Neutral Lexicon (`npm run lint:lexicon`) & Citation Guard (`verify-citations.mjs`) | — | — | — | `0` violations / `1,212` citations PASS | **PASS** |

---

## 3. Phase 5 Polish Pass — All 9 Defects Caught & Verified Fixed (`p5_*.png` → `p5v2_*.png`)

| Severity | Defect Observed in `p5_*.png` | Owner | Fix Applied | Round 2 Visual Proof (`p5v2_*.png`) |
| :---: | :--- | :--- | :--- | :--- |
| **P0** | Pressing browser `Back` while `CitationReaderDialog` was open navigated beneath without closing the modal (`dialogCountAfterBack: 2`). | `@pwa-architect` + `@pwa-atlas-builder` | Unified `popstate`/`hashchange` modal close + imperative `dialog.close()` + trigger focus restoration (`store.ts`, `CitationReaderDialog.tsx`, `MethodologyDialog.tsx`). | `openDialogCountAfterBack === 0` (`p5v2_d03_sona_dialog_and_back.png`). |
| **P0** | Mobile Robotics header stacked bookmark onto a 3rd row and repeated `question` + `shortThesis`, pushing row 4 (`Bharat Forge`) behind dock (`p5_m390_02`). | `@pwa-atlas-builder` | Placed `← Atlas` + `[Bookmark]` on 1 row and kept single crisp thesis on single-theme pages (`ThemeDetailView.tsx`). | `p5v2_m390_01_robotics.png`: **4 full readable rows** above bottom dock on `390×844`. |
| **P0** | Q2 FY27 investor presentations displayed `Period: Event filing` (`p5_d05`, `p5_m360_03`), and Sona Slide 13 table quote lacked row/column header context. | `@pwa-architect` + `@pwa-atlas-builder` + `@ontology-coder` | Preserved/inferred `citation.fiscalPeriod` (`Q2 FY27`) and added full row/column/unit/date table context on Sona Slide 13 (`store.ts`, `CitationReaderDialog.tsx`, `nifty500-atlas.json`). | `p5v2_d03_sona_dialog_and_back.png`, `p5v2_m360_01_dialog_summary.png`: Both display `Period: Q2 FY27` + crisp table context. |
| **P0** | Search company cards (`Cupid`, `RELIANCE`) repeated 1st theme's `economicRole` instead of `whatItDoes` and naively truncated `Oil, Gas & Refining` to `Oil` (`p5_d06`, `p5_d10`). | `@pwa-explorer-builder` | Rendered `company.whatItDoes` on header row, sorted primary theme first, and used full theme names (`SearchView.tsx`). | `p5v2_d04_search_cupid.png`, `p5v2_d05_search_reliance.png`: Complete `whatItDoes` + full theme titles (`Oil, Gas & Refining`, `Sexual & Reproductive Health`). |
| **P1** | `Urbanisation` showed `24 companies` instead of deduplicated `109 companies · 12 subthemes` and repeated all 12 subthemes in right margin (`p5_d01`, `p5_d03`). | `@pwa-architect` + `@pwa-atlas-builder` | Added `getDeduplicatedThemeCompanyCount(themeId)` (`109` for `Urbanisation`) and excluded own `subthemeIds` from right-margin `Related themes`. | `p5v2_d01_home.png`, `p5v2_d02_directory.png`: Consistent `109 companies · 12 subthemes`. |
| **P1** | Right-margin `Related themes` showed boilerplate `"Connects operationally with <X>"` (`p5_d09`). | `@pwa-atlas-builder` | Replaced generic edge verbs with target theme's crisp `shortThesis` (`ThemeDetailView.tsx`). | Verified in `ThemeDetailView.tsx` & background spread of `p5v2_d03`. |
| **P1** | `#/themes` directory repeated `sketch_urbanisation.png` 8× inside `Growing Cities` (`p5_d02`). | `@pwa-architect` + `@pwa-atlas-builder` | Restricted directory sketches to dedicated custom sketches (`hasDedicatedThemeSketch`). | `p5v2_d02_directory.png`: Only `Urbanisation`, `Water & Wastewater`, and `Metro & Urban Rail` show sketches; others stay crisp typographic cards. |
| **P1** | `The SIP Economy` card wrapped with leading orphaned `·`, and `Across Industries` cards clipped slightly at `y=900` (`p5_d01`). | `@pwa-atlas-builder` + `@ontology-coder` | Removed bare middots between flex-wrapped company names, harmonized `Cupid Limited`, and tightened `Across Industries` card height. | `p5v2_d01_home.png`: Clean wrap + all 4 `Across Industries` cards fully visible inside `900px`. |
| **P1** | Mobile source button broke `p.` and `16` across two lines (`p5_m390_03`). | `@pwa-architect` | Used non-breaking space `p.\u00A016` in `formatShortSourceLabel` (`store.ts`). | `p5v2_m390_02_sonacoms_drawer.png`: `p. 16` stays cleanly intact. |

---

## 4. Part IV §11 Five-Journey Live Demonstration Matrix

| Journey | Route / Action Verified | Visual Proof | Status |
| :--- | :--- | :--- | :---: |
| **1. Cupid End-to-End** | Search `Cupid` → `Cupid Limited · CUPID` #1 (`whatItDoes` + `Sexual & Reproductive Health`, `Diagnostic Test Kits`, `Personal & Home Care`, zero IVF) → open profile & primary filing → Back restores company. | `p5v2_d04_search_cupid.png`, `p5_d07_cupid_profile.png` | **PASS** |
| **2. Urbanisation & Subthemes** | Home `Urbanisation` (`109 companies · 12 subthemes`) → 12 navigable subthemes (`Home Loans`, `Water & Wastewater`) + Hyderabad walkthrough → Kirloskar Brothers summary filing (`Period: Q2 FY27`, zero quotes, pinned `Open PDF ↗`). | `p5v2_d01_home.png`, `p5_d03_urbanisation.png`, `p5v2_m360_01_dialog_summary.png` | **PASS** |
| **3. SIP & Demat Distinction** | Search `SIP` → separates `The SIP Economy` (10 AMCs) from `Fund Recordkeeping` (2 registrars) + `SIP Flow` steps; `CDSL` separates annual issuer & transaction fees. | `p5_d08_search_sip.png`, `p5_d09_sip_economy.png` | **PASS** |
| **4. Robotics → Sona Comstar → EV → ABB Exit** | `Robotics` (`Orders secured`) → Sona Comstar Slide 13 (`Q2 FY27`, verbatim `₹9 bn (4%) 5` + table context, zero `₹1,000 Cr`) → Back closes dialog (`openDialogs === 0`) → `EV Components` role shift; ABB Mar 1, 2026 exit remains archived. | `p5v2_d03_sona_dialog_and_back.png`, `p5v2_m390_01_robotics.png`, `p5v2_m390_02_sonacoms_drawer.png`, `p5_t02_robotics.png` | **PASS** |
| **5. RELIANCE & HDFCBANK + Filter Escape** | Search `RELIANCE` with conflicting `Water & Wastewater` filter → surfaces `Reliance Industries` + 1-click `Show outside active filters`; full roles (`Oil, Gas & Refining`, `Urban Connectivity`, `Supermarkets & Modern Retail`, `Media, Cinemas & Visual Effects`) distinct from `RPOWER`; `HDFCBANK` distinct from `HDFCLIFE`/`HDFCAMC`. | `p5_d10_search_reliance_filter.png`, `p5v2_d05_search_reliance.png` | **PASS** |

---

**Sign-off:** `ui-critic` — **PHASE 5 MULTI-VIEWPORT VISUAL QA PASSED (10/10)** across `360×800`, `390×844`, `768×1024`, and `1440×900`. Ready for `@repo-engineer` final commit/push and `@plan-verifier` release gate!
