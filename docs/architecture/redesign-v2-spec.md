# Lattice v2 Redesign — Architecture & Wave 2 Builder Contract

This specification defines the locked TypeScript interfaces, memoized store selectors, URL routes, search engine guarantees, visual component props, and CSS primitives delivered in Wave 1 for Wave 2 UI builders.

---

## 1. Routes & Deep-Link Parity

All 7 existing deep links are preserved identically; 3 new v2 routes are added in [`apps/web/src/data/types.ts`](../../apps/web/src/data/types.ts) and [`apps/web/src/data/store.ts`](../../apps/web/src/data/store.ts).

| Route Hash | `RouteState` | Target View | Status |
|---|---|---|---|
| `#/` | `{ view: "home", archetypeFilter? }` | `HomeAtlasView` | Preserved (redesigned) |
| `#/supertheme/:id` (`?branch=:branchId`) | `{ view: "supertheme", superthemeId, branchId? }` | `SuperthemeView` | **New (v2)** |
| `#/characteristics` (`/:groupId`) | `{ view: "characteristics", groupId? }` | `CharacteristicsView` | **New (v2)** |
| `#/scenarios` (`/:scenarioId`) | `{ view: "scenarios", scenarioId? }` | `ScenariosView` | **New (v2)** |
| `#/theme/:id` (`?expand=&from=`) | `{ view: "theme", themeId, expandSymbol?, fromThemeId? }` | `ThemeDetailView` | Preserved (redesigned) |
| `#/themes` (`/:familyId?kind=`) | `{ view: "directory", familyId?, kindFilter? }` | `ThemeDirectoryView` | Preserved |
| `#/company/:symbol` (`?from=`) | `{ view: "company", symbol, fromThemeId? }` | `CompanyProfileView` | Preserved (redesigned) |
| `#/search` (`?q=&lenses=`) | `{ view: "search", query?, lenses? }` | `SearchView` | Preserved (enhanced) |
| `#/chain/:id` | `{ view: "value-chain", themeId }` | `ValueChainView` | Preserved |
| `#/trails` | `{ view: "trails" }` | `TrailsView` | Preserved |

> **Wave 2 `App.tsx` checklist:** Add `case "supertheme":`, `case "characteristics":`, and `case "scenarios":` inside `LatticeRouter`'s `switch (route.view)`.

---

## 2. Store API (`useLattice()`) & §12 Referential-Stability Guarantee

Every selector in [`apps/web/src/data/store.ts`](../../apps/web/src/data/store.ts) reads from O(1) `useMemo([atlas])` Maps with frozen empty sentinels (`EMPTY_MEMBERSHIPS`, `EMPTY_THEMES`, `EMPTY_SUPERTHEMES`, `EMPTY_ROLE_GROUPS`, `EMPTY_CONNECTIONS`, `EMPTY_VISUAL_STORIES`). Calling any selector during render NEVER allocates a fresh array or object.

### New Context State & Selectors
- `marketIndex: MarketIndexSnapshot | null` — non-blocking load from `/data/market-index.json` (never blocks render).
- `logoManifest: LogoManifest | null` — non-blocking load from `/logos/manifest.json` (500/500 NIFTY 500 logos mapped; `getCompanyLogoPath(symbol)` returns `"/logos/<FILE>.webp"` or `null` so zero speculative 404 requests fire).
- `superthemes: readonly SuperthemeDefinition[]` — ordered 12-supertheme catalogue (loaded from snapshot, with built-in canonical fallback).
- `getSupertheme(idOrSlug)` / `getThemesForSupertheme(superthemeId)` / `getSuperthemesForTheme(themeId)` / `getDeduplicatedSuperthemeCompanyCount(superthemeId)`.
- `getThemeRoleGroups(themeId): readonly ResolvedThemeRoleGroup[]` — groups active members by `theme.roleGroups` + `member.roleGroupId` (§7), falling back cleanly to maturity buckets when explicit role groups are absent.
- `getThemeConnections(themeId): readonly ResolvedThemeConnection[]` — returns typed §9 relationships (`INDUSTRY_DEPENDENCY`, `ENABLES_DOWNSTREAM`, `SHARED_TECHNOLOGY`, `COMPLEMENTARY_PRODUCT`, `COMPETING_TECHNOLOGY`, `SUBSTITUTE`, `MACRO_EXPOSURE`, `FINANCIAL_INTERMEDIARY`, plus filing-verified `ACTUAL_SUPPLIER`/`ACTUAL_CUSTOMER`), automatically filtering out generic `"Connects operationally with..."` boilerplate and unverified supplier claims.
- `visualStories: readonly VisualStorySpec[]` / `getVisualStory(storyId)` / `getVisualStoriesForTheme(themeId)` / `getVisualStoryForSupertheme(superthemeId)`.
- `characteristicGroups: readonly CharacteristicGroup[]` — 4 §10A groups (`how_companies_earn`, `how_companies_collect_cash`, `how_companies_are_financed`, `global_market_interaction`).
- `getEconomicScenarios(): readonly ThemeCard[]` — all verified `MACRO_SCENARIO` themes.
- `getCollectionIllustration("characteristics" | "scenarios")` & `getThemeSketch(theme)` — resolves bespoke illustration assets across all 50 drawings with zero unrelated topic reuse.

### Mandatory §12 UI Fixes for Wave 2 Builders
In addition to the O(1) memoized store fix already landed in `store.ts` (including `useCallback`-stabilized `openMethodology`, `closeMethodology`, and `toggleMonochromeQuotes`), Wave 2 UI builders MUST apply these exact guards:
1. **`CompanyProfileView.tsx`**:
   - Guard default accordion initialization with `const lastInitKeyRef = useRef<string | null>(null)` keyed strictly on `${symbol.toUpperCase()}::${fromThemeId ?? ""}` (only running once `active.length > 0` or `company` loads for that navigation key). NEVER reset `expandedThemeId` on derived array changes!
   - Wire `aria-expanded={isOpen}`, `aria-controls={panelId}`, `aria-hidden={!isOpen}`, and `tabIndex={isOpen ? 0 : -1}` on links/buttons inside collapsed accordion bodies, plus clean Space/Enter button toggle.
   - Remove the legacy `neighbors` fallback that conflated `SHARED_CAPABILITY_BRIDGE`/`ENABLES_TECH` → `upstream` and `CO_BENEFICIARY_MACRO` → `downstream` — show verified connected companies cleanly with `CompanyLogo` and honest relationship labels (§9, §11E).
2. **`ThemeDetailView.tsx`**:
   - Separate sketch fallback reset from `expandedSymbol` initialization; guard `expandedSymbol` initialization with a navigation key ref (`${resolvedId}::${initialExpandedSymbol ?? ""}`).
3. **`SearchView.tsx`**:
   - Key `initialLenses` sync `useEffect` on primitive `const lensesKey = initialLenses?.join(",") ?? "";` instead of the `initialLenses` array reference.
4. **`CitationReaderDialog.tsx` (§13 + CI Guard)**:
   - Remove the two verbose boilerplate paragraphs (`"This is a plain-English Lattice summary..."` and `"Scoped strictly to listed..."`) from primary view; display a subtle `Summary` / `Verified excerpt` badge alongside the direct source link (moving scope provenance to collapsible details / methodology).
   - **CRITICAL CI INVARIANT (`scripts/verify-citations.mjs --check-ui`)**: Keep quotation marks and any `Verified` badge strictly gated on `isVerbatimVerified(citation)` / `citation.citationMode === "VERIFIED_EXCERPT"` (never on `verifiedInSource`).

---

## 3. Cross-Component Prop Contracts (Ready to Plug In)

| Component | File | Props Interface |
|---|---|---|
| `NiftyIndicator` | `components/NiftyIndicator.tsx` | `{ marketIndex?: MarketIndexSnapshot \| null; monochrome?: boolean; className?: string }` (reads `useLattice().marketIndex` if omitted; renders cleanly in top-right of `AppShell`) |
| `CompanyLogo` | `components/CompanyLogo.tsx` | `{ symbol: string; name: string; size?: "xs" \| "sm" \| "md" \| "lg" \| "xl"; logoPath?: string \| null; className?: string }` (24/30/38/48/60px; pass `logoPath={getCompanyLogoPath(symbol)}` or omit to use module cache) |
| `InteractiveEcosystemDiagram` | `components/InteractiveEcosystemDiagram.tsx` | `{ title: string; subtitle?: string \| null; illustrationSrc: string; illustrationAlt?: string; accentTint?: string; accentInk?: string; hotspots: readonly SuperthemeHotspot[]; activeHotspotId?: string \| null; defaultActiveHotspotId?: string \| null; onSelectHotspot?; onClearHotspot?; onNavigateTheme?; onNavigateCompany?; className? }` |
| `VisualStoryEngine` | `components/VisualStoryEngine.tsx` | `{ story?: VisualStorySpec \| null; legacyJourney?: MoneyFlowJourney \| null; onNavigateTheme?; onNavigateCompany?; compact?: boolean; className? }` |
| `ThemeConnectionsGraph` | `components/ThemeConnectionsGraph.tsx` | `{ theme: ThemeCard; onNavigateTheme?: (themeId: string, viaEdgeVerb?: string) => void; defaultLimit?: number; showHeader?: boolean; className? }` |

---

## 4. Natural-Language Search Contract (`searchEngine.ts`)

`useLattice().search(query, options)` returns `EnhancedSearchResult` (`SearchResult & { superthemes?: readonly SearchSuperthemeResult[] }`).

- Strips natural-language wrapper phrases (`"Companies manufacturing railway brakes"` → `"railway brakes"`).
- Expands high-intent economic concepts (`"Water scarcity"` → `thm_water_wastewater` & `thm_plumbing_sanitation`).
- Matches all 12 Superthemes directly via `result.superthemes`.
- Preserves exact identity (`Cupid`, `Sona Comstar`), disambiguation (`IVD != IVF`), filter-escape, and outside-index notices across all 500 NIFTY 500 companies.

---

## 5. V2 CSS Primitives (`apps/web/src/styles/editorial.css`)

- **Palette & Ground**: Warm Alabaster `#F7F4EE`, Soft Ivory `#FDFCF9`, Sumi Ink `#1C1F24`, Prussian Mineral Indigo `#1E4466`, `Newsreader` + `Inter`. Zero glassmorphism (`backdrop-filter` removed from header, dock, dialogs) and zero flashy gradients.
- **Homepage Grids**:
  - `.home-v2`, `.home-search-wrap`, `.home-search-field`, `.home-search-input`, `.search-hint-chip`
  - `.supertheme-grid` (2 cols `<640px`, 3 cols `640–1119px`, 4 cols `>=1120px`), `.supertheme-card` / `__media` (4:3, 65–75% height) / `__img` (`mix-blend-mode: multiply`) / `__footer` (25–35%, title + arrow only!)
  - `.continue-strip` / `.continue-chip` (§2D)
  - `.collection-entry-grid` / `.collection-entry-card` (§2E: Business characteristics + Economic scenarios)
- **Supertheme & Theme Pages**:
  - `.supertheme-chapter`, `.supertheme-hero`, `.ecosystem-diagram` / `.ecosystem-hotspot` / `.ecosystem-hotspot-card`, `.supertheme-branches`, `.branch-theme-grid`
  - `.theme-v2-header`, `.role-groups-stack`, `.role-group-section`, `.visual-story`, `.connections-graph`, `.connection-node`
- **Company Profile & Collections**:
  - `.company-logo-frame` (`--xs`..`--xl`), `.company-theme-grid`, `.connected-companies-grid`
  - `.characteristics-groups`, `.scenario-grid`, `.scenario-direction-pill` (`--tailwind`, `--headwind`, `--mixed`, `--conditional`)

---

## 6. Research Integrity & Editorial Lexicon Guards

- Preserve all **500 companies**, **106 topics** (90 business + 8 characteristics + 8 scenarios), **1,061 active memberships**, **2 archived exits** (`ABB` Robotics, `SIEMENS` HV Grid), **1,212 citations** (772 SHA-256 verified verbatim excerpts untouched), and **4 journeys**.
- Use Indian English (`₹5,000`, crore, lakh) in all non-verbatim copy.
- Run `npm run lint:lexicon` after every UI change — zero banned advisory/hype wording allowed anywhere in the repository.

---

## 7. V3 Blender 3D Visual Atlas & Page 4 / Page 6 Contracts

### A. Purified 3-Class Supply Chain (`useLattice().getSupplyChainGraph(themeId)`)
Returns a referentially stable `SupplyChainGraph`:
- `upstream: readonly SupplyChainNodeLink[]` — `{ targetThemeId, targetTheme, roleLabel, transferNote, edgeType, verifiedByFiling?, citationId? }`
- `downstream: readonly SupplyChainNodeLink[]` — same shape
- `economicSensitivities: readonly EconomicSensitivityEntry[]` — `{ id, themeId?, targetThemeId?, targetTheme?, title, explanation, note?, direction?, kind }` (ZERO supply-chain arrows; render in `.sensitivities-band`)
- `adjacentThemes: readonly AdjacentThemeLink[]` — `{ targetThemeId, targetTheme, relationshipLabel, explanation, edgeType }` (strictly outside Upstream/Downstream)
- `illustrativeFootnote: string` — `"Illustrative industry roles. A named supply contract requires separate evidence."`
- **Hard runtime guard in `store.ts`:** Both endpoints MUST have `themeKind === "BUSINESS_ACTIVITY"` and MUST NOT be umbrella trends (`thm_urbanisation`, `thm_china_plus_one`). Any macro/financial edge is automatically routed into `economicSensitivities`; one-way edges are NEVER blindly reversed without explicit `reverseDescription`/`reverseVerb`.

### B. Explorable 3D Mechanical Assemblies (`useLattice().getAssemblyForTheme(themeId)`)
- `InteractiveAssemblySpec`: `{ assemblyId, themeId, linkedThemeIds?, title, subtitle?, overviewImage, overviewAlt?, explodedImage?, explodedAlt?, caveat?, disclaimerNote?, parts: InteractiveAssemblyPart[], separatePaths?: AssemblySeparatePath[] }`.
- `InteractiveAssemblyViewerProps`: `{ assembly, initialPartId?, onSelectPart?, onNavigateTheme?, onNavigateCompany?, className? }`.
- CSS primitives: `.assembly-viewer`, `.assembly-viewer__stage`, `.assembly-viewer__layer[data-active="true"]`, `.assembly-viewer__parts`, `.assembly-part-btn`, `.assembly-detail-panel`, `.assembly-separate-paths`. Keep ALL labels strictly outside the 3D artwork!

### C. 3D WebP Rendering Rule & Typography Mode
- **NEVER apply `mix-blend-mode: multiply` to Blender 3D `.webp` renders!** Use `.illustration-3d` (and `isBlender3dAsset(src)` from `store.ts`); `editorial.css` also enforces `mix-blend-mode: normal !important` on `img[src*="/illustrations/3d/"]` and `img[src$=".webp"]`.
- `getThemeSketch(themeOrId)` returns `{ src, fallbackSrc?, alt, mode?: "3d" | "typography" }`. When `mode === "typography"` (all 16 abstract financial/macro concepts), render `.theme-card--typography` with crisp editorial typography instead of a forced image.
- `SuperthemeDefinition.presentationMode`: `"spatial_scene"` vs `"independent_collection"` (`sup_travel_leisure`, `sup_banking_credit`, `sup_indian_consumer`, `sup_savings_markets`, `sup_healthcare_longevity`, `sup_industrial_materials`, `sup_farm_to_shelf` render direct destination cards with ZERO 1-2-3 numbered pins or single-card headings).

### D. Component Return-Path & Scroll Restoration (Page 6)
- Routes support `?part=` on `#/company/:symbol?from=:themeId&part=:partId`, `#/theme/:themeId?part=:partId`, and `#/supertheme/:id?part=:partId`.
- Call `navigate({ view: "company", symbol, fromThemeId: themeId, fromPartId: activePartId, fromScrollY: window.scrollY })` (or `rememberPartSelection("theme:" + themeId, partId, window.scrollY)`).
- Calling `goBack()` pops the history frame, restores `focusPartId` on the returning `theme`/`supertheme`, and restores the exact `scrollY` cleanly on the next animation frame (with direct-link `?from=...&part=...` fallback when history is empty).

---

## 8. V4 Technical Editorial Realism, Structured Financials, Consolidated Sources & Search Intent Contract

Section 8 supersedes miniature Blender 3D WebP plinths (`/illustrations/3d/*.webp`) with Technical Editorial Ink plates (`mix-blend-mode: multiply` over Warm Alabaster `#F7F4EE`) and locks all v4 financial, source consolidation, search-intent, and return-path contracts for Wave 4 UI builders.

### A. Illustration System Shift (`store.ts` & `editorial.css`)
- **Hero Illustration:** `HERO_ILLUSTRATION` exported from [`apps/web/src/data/store.ts`](../../apps/web/src/data/store.ts) points to `/illustrations/editorial/hero_indian_economy.png` (fallback `/illustrations/sketch_super_urbanisation.png`).
- **Editorial Ink Mode:** `ThemeIllustrationMode` is `"editorial" | "3d" | "typography"`. All real-economy plates resolve to `mode: "editorial"` (`isEditorialInkAsset(src) === true`) and blend seamlessly with `mix-blend-mode: multiply` on `#F7F4EE` with zero floating white card boxes. Any stale `/illustrations/3d/*.webp` path in an older snapshot is automatically remapped/fallen back to Technical Editorial PNGs inside `store.ts`.
- **Technical CAD Line-Art Assemblies (`#123`):** `DEFAULT_INTERACTIVE_ASSEMBLIES` and `normalizeEditorialAssemblyImage()` point to `/illustrations/editorial/asm_{robotics,metro,ev,datacentre}_{overview,exploded,part_*}.png` (pure `#FFFFFF` ground, zero floor shadows, rendered via `.assembly-viewer__layer` with `mix-blend-mode: multiply`).
- **Abstract Concepts:** All 16 abstract financial characteristics & macro scenarios stay `mode: "typography"`.

### B. Structured Financial Disclosures (`useLattice().getCompanyFinancialDisclosures(symbolOrIsin)`)
- **HARD RULE:** NEVER regex-scrape prose text for percentages or `₹` figures in UI views! Read ONLY from `getCompanyFinancialDisclosures(symbolOrIsin): StructuredFinancialDisclosures | null` (backed by `company.financialDisclosures`, populated from `structured-financials.json` via `atlas-snapshot.json`).
- **3 Strict Presentation Modes (`FinancialDisclosureDisplayKind`):**
  1. `headlineFacts: readonly FinancialDisclosureItem[]` — concise stat cards (`.financial-facts-grid` / `.financial-fact-card`) for standalone headline totals (e.g., total advances, total order book, installed capacity).
  2. `selectedExposureTables: readonly FinancialExposureTable[]` — clean 2-column / 3-column tables (`.financial-exposure-table-wrap` / `.financial-exposure-table`) for partial exposures, non-exhaustive category disclosures, or mixed denominators.
  3. `compositionCharts: readonly FinancialCompositionGroup[]` — proportional bar breakdowns ONLY when ALL segments pass the strict anti-misrepresentation runtime guard in `store.ts`: same `denominator`, same `period`, same `scope`, `overlapsWithOthers !== true`, `>= 2` segments, and `sum(valueNumeric) <= 105%`. Any group failing the guard is automatically downgraded to `selectedExposureTables`!
- Normalizer accepts BOTH flat `FinancialDisclosureItem[]` and grouped `{ headlineFacts, selectedExposureTables, compositionCharts, items }` JSON formats cleanly.

### C. Canonical Source Consolidation (`useLattice().getConsolidatedCompanySources(symbolOrIsin)`)
- Returns `readonly ConsolidatedSourceDocument[]` (referentially stable `useMemo` map in `store.ts`).
- Canonicalizes document URLs by stripping `#page=N`, `utm_*`, `fbclid`, `gclid`, and trailing slashes; groups all active + archived-exit citations from the same filing into ONE `ConsolidatedSourceDocument` carrying:
  - `canonicalId`, `documentTitle`, `documentUrl`, `sourceLinkKind`, `sourceType`, `filingDate`, `fiscalPeriod`, `sourceKind`
  - `pageNumbers: readonly number[]` (deduplicated ascending, e.g., BHEL 6 citations → 1 FY25 Annual Report card with pages `[5, 7, 9]`)
  - `pageLabels: readonly string[]`
  - `claims: readonly ConsolidatedSourceClaim[]` (preserving every single original `CitationRecord`, `themeId`, `themeName`, `citationMode`, `claimText`, and `quoteText` — zero citations lost!).

### D. Search Intent Separation (`searchEngine.ts`)
- `EnhancedSearchResult` now carries:
  - `intent: SearchQueryIntent` (`"COMPANY_QUERY" | "PRODUCT_QUERY" | "THEME_QUERY" | "GENERAL"`)
  - `directCompanies: readonly SearchCompanyResult[]` — exact/prefix matches, direct members of the lead specific theme, or companies matching all substantive query tokens
  - `relatedCompanies: readonly SearchCompanyResult[]` — broader adjacent/ecosystem peers
- Explicit company-seeking queries (e.g. `"Companies manufacturing railway brakes"`) resolve `intent: "COMPANY_QUERY"`, `leadResultKind: "COMPANY"`, with direct matches (`SONACOMS`, `JWL`) surfaced first in `directCompanies` and broader peers separated in `relatedCompanies`.

### E. Full Return-Path Preservation (`theme` / `supertheme` / `search` ↔ `company`)
- `RouteState` adds `focusStageId` on `theme` (`#/theme/:id?part=:partId&stage=:stageId`) and `fromStageId` on `company` (`#/company/:symbol?from=:themeId&part=:partId&stage=:stageId`).
- `useLattice().rememberStageSelection(routeKey, stageId, scrollY)` pairs with `rememberPartSelection(routeKey, partId, scrollY)` to persist both component & value-chain stage selection plus exact `scrollY` across `theme:*`, `supertheme:*`, and `search:*` navigation and browser Back/Forward.
- `VisualStoryEngineProps` now accepts `initialStageId?: string | null`, `onSelectStage?: (stageId: string | null) => void`, and contextual `onNavigateCompany?: (symbol: string, context?: { stageId?: string | null; themeId?: string | null }) => void`.

### F. V4 CSS Primitives (`apps/web/src/styles/editorial.css`)
- **Homepage Split Hero & Adaptive Grids:** `.home-editorial-hero` (`__copy`, `__title`, `__subtitle`, `__media`, `__img`), `.adaptive-grid` + `.adaptive-grid--1` / `--2` / `--3` / `--4` (never strand 1–2 cards inside a 4-column grid!), `.illustration-editorial`.
- **Ecosystem Reticles & Mobile Reachability:** `.ecosystem-diagram__img` (`object-fit: fill` inside exact 4:3 `.ecosystem-diagram__stage`), `.ecosystem-reticle` (non-numbered landmark markers), `.mobile-jump-link` (visible `<768px` so company lists are 1-tap reachable on 390px screens), capped mobile `.assembly-viewer__stage` (`max-height: 270px`).
- **Company Profile & Financial Data Integrity:** `.company-activity-list` / `.company-activity-row` (`__trigger`, `__content`, `__title-line`, `__figure`, `__summary`, `__panel`), `.financial-facts-grid` / `.financial-fact-card`, `.financial-exposure-table-wrap` / `.financial-exposure-table`, `.source-doc-list` / `.source-doc-card` / `.source-doc-pages`.
- **Non-Overlapping Flow & Clean Wrapping:** `.process-flow` / `.process-flow__connector`, `.editorial-inline-list`, `.no-truncate-prose`, and wrapping `.universe-pill` (zero `ellipsis` / `line-clamp` on financial numbers or summaries).

---

## 9. V5 White-First Palette, Companies-First Contract, Economic Scenarios & ReturnContext

Section 9 locks the White-First visual tokens, macro-story separation, flagship company insight + table contracts, visual 8-card Scenario Directory + interactive Gold comparison model, bespoke illustration resolvers, Indian currency helpers, and full `ReturnContext` restoration.

### A. White-First Palette Tokens (`apps/web/src/styles/editorial.css`)
- **Main canvas:** `--surface-canvas: #FFFFFF` · **Card surface:** `--surface-card: #FFFFFF`
- **Secondary surfaces:** `--surface-secondary: #F8F9FA` (`--surface-inset: #F8F9FA`)
- **Editorial highlights:** `--surface-editorial-highlight: #F7F4EE` (selected states, contextual discovery callout, hero financial insight card, active scenario toggle, metric box)
- **Typography & interactive accent:** `--ink-primary: #1C1F24` (16.52:1) · `--ink-secondary: #3D434D` (9.96:1) · `--accent-primary: #1E4466` · `--border-subtle: #E6E8EB`
- **Seamless pen-and-ink plates:** Pure `#FFFFFF` editorial illustrations sit natively on `#FFFFFF` with zero rectangular borders/plinths and keep `mix-blend-mode: multiply` so they composite seamlessly inside `#F7F4EE` and `#F8F9FA` surfaces.
- **Tighter homepage hero:** `.home-editorial-hero` vertical padding tightened and `.home-editorial-hero__media` capped (`196px` mobile / `264px` desktop) so more Superthemes sit above the fold.

### B. Companies-First Theme Header & Macro Story Separation (`store.ts`, `types.ts`)
- **Hard Separation Guard:** `getStoriesForTheme(themeId)` / `getVisualStoriesForTheme(themeId)` strictly filter out all `cause_and_effect` / `MACRO_SCENARIO`-owned stories from `BUSINESS_ACTIVITY` and `FINANCIAL_CHARACTERISTIC` themes (e.g. Crude Oil NEVER renders inside Airlines).
- **Macro Sensitivities on Business Themes:** Use `getThemeEconomicSensitivities(themeId): readonly ThemeEconomicSensitivityLink[]` (`{ id, scenarioId, targetThemeId, targetTheme, title, summary, exploreLabel, direction, kind }`) rendered calmly via `.theme-sensitivity-strip` / `.theme-sensitivity-item`.
- **Companies-First Header CSS:** `.theme-compact-header` (`__copy`, `__media`, `__img`) ensures `Companies` and the first company row appear immediately in the initial viewport; genuine industry `"How it works"` journeys render BELOW `Companies`.

### C. Redesigned Company Profile & Flagship Hero Insight (`types.ts`, `store.ts`, `editorial.css`)
- **`CompanyArchetype` & `CompanyHeroInsight`:** Exposed on `CompanyStructuredFinancials` (`StructuredFinancialDisclosures`) and mirrored on `CompanyProfile` (`company.heroInsight` / `company.archetype`). Any optional `proportionBars` are runtime-guarded (`>=2` bars, sum `<=105%`, single denominator).
- **Zero Row-by-Row Footnote Repetition:** `FinancialExposureTable` carries single table-level `methodologyNote`, `sourceNote`, `sourceDocumentTitle`, `sourceUrl`, `sourcePage`; `FinancialDisclosureItem` carries optional `valueDisplay` and `calculatedSharePct`. Store normalizer also auto-lifts identical repeated row notes to table-level `methodologyNote`.
- **Company Illustration Resolver:** `getCompanyIllustration(symbol, primaryThemeId?)` returns bespoke editorial plates (`/illustrations/editorial/co_{titan,bhel,sonacoms,muthootfin,indigo,asianpaint}.png`, `isBespoke: true`) with automatic `fallbackSrc` to the company's primary business theme plate.
- **CSS Primitives:** `.company-profile-hero` (`__identity`, `__media`, `__img`), `.company-discovery-callout`, `.company-hero-insight` (`__value`, `__label`, `__subtitle`, `__bars`, `__bar-row`, `__bar-track`, `__bar-fill`), `.financial-table-card`, `.financial-exposure-table--3col`, `.financial-table-footnote`.

### D. Visual 8-Card Scenario Directory & Interactive Comparison (`types.ts`, `store.ts`, `editorial.css`)
- **8 Scenario Plates:** `getScenarioIllustration(scenarioId)` & `getThemeSketch(scenario)` map all 8 `MACRO_SCENARIO` themes (`illustrationMode: "editorial"`) to `/illustrations/editorial/ed_scen_{crude_falls,rates_high,rates_fall,rupee_weakens,gold_prices,trading_cools,public_capex_slows,transition_watch}.png` (fallback `sketch_collection_scenarios.png`), keeping the 8 `FINANCIAL_CHARACTERISTIC` themes on `"typography"`.
- **Directory Summary:** `theme.macroDetails?.directorySummary` powers concise 1-sentence descriptions on `.scenario-directory-grid` / `.scenario-visual-card` (zero barometer banner, zero nested badge clutter).
- **Interactive Comparison (`getScenarioInteractiveModel(scenarioId)`):** Returns `ScenarioInteractiveComparison` (`#167` exact contract: `{ defaultStateId: "rises" | "falls", states: [{ id, label, shortLabel?, deltaPct, cards: [{ id, title, illustration, illustrationAlt?, headlineMetricLabel, beforeValue, afterValue, deltaLabel?, tone?, summary, roleGroupId? }] }], assumptionNote, deeperMechanics }`) with built-in `thm_gold_prices_change` fallback (`ed_gold_lenders_vault.png` vs `ed_gold_jewellers_scale.png`).
- **CSS Primitives:** `.scenario-comparison`, `.scenario-toggle-group` / `.scenario-toggle-btn`, `.scenario-comparison-grid`, `.scenario-side-card` (`__head`, `__media`, `__img`, `__title`, `__summary`), `.scenario-metric-box` (`__label`, `__values`, `.scenario-metric-delta--positive`, `.scenario-metric-delta--negative`), `.scenario-assumption-note`, `.scenario-deep-mechanics`.

### E. Full Navigation Context Restoration (`ReturnContext`) & Indian Currency Helpers (`store.ts`)
- **`ReturnContext`:** `{ route, searchQuery, filters, selectedCompanySymbol, expandedCompanySymbol, scrollY, scenarioDirection, storyStageId, assemblyPartId }`.
- **Store API:** `rememberViewContext(routeKey, patch)`, `getRememberedViewContext(routeKey)`, plus `navigate(next, { returnContext, fromScenarioDir, fromExpandedSymbol, fromPartId, fromStageId, fromScrollY })` and URL hash support (`?dir=rises|falls&exp=SYMBOL`). Restores cleanly across both `goBack()` and browser Back/Forward (`popstate`/`hashchange`).
- **Indian Currency Utilities:** `formatIndianNumber`, `formatIndianCroreAmount`, and `normalizeIndianCurrencyDisplay` exported from `store.ts` (`₹13 bn` -> `₹1,300 crore`, `₹33,274 bn` -> `₹33.27 lakh crore`; display text ONLY — NEVER call on `VERIFIED_EXCERPT` quotes!).

---

## 10. V6 P0+P1 Trustworthy Company Sensitivities, 500-Company Illustration Accuracy, 4-Tier Search, Consolidated Row Citations & Split-Pane `Explore visually`

### A. Strictly Company-Specific Economic Sensitivities (`getCompanyEconomicSensitivities(symbol)`)
- **HARD RULE:** NEVER inherit business-theme `economicSensitivities` onto individual company profiles!
- `useLattice().getCompanyEconomicSensitivities(symbolOrIsin)` returns `readonly CompanyEconomicSensitivity[]` populated **exclusively** from direct, active `MACRO_SCENARIO` memberships of THAT company (`{ scenarioId, scenarioTitle, scenarioSlug, whatChanges, companyImpact, quantSignal, polarity, citations }`).
- If `[]`, omit the `Economic sensitivities` section on `CompanyProfileView` cleanly (`IRCTC` -> `[]`, `CUPID` -> `[]`, while `INDIGO` -> `[Crude Falls]` and `TITAN` -> `[Gold Prices Change]`).

### B. Nullable 500-Company Audited Illustration Resolver (`getCompanyIllustration(symbol, primaryThemeId?)`)
- Return type is **`CompanyIllustration | null`** (`#224`, `#225`).
- Respects explicit `company.profileIllustration` (`string | null`) from `atlas-snapshot.json` first (honoring explicit `null` without fallback!), then falls back to the 500-company audited 3-tier allowlist (`COMPANY_EDITORIAL_ILLUSTRATION_MAP` -> `COMPANY_ACCURATE_ILLUSTRATION_OVERRIDES` -> `SAFE_COMPANY_INHERIT_THEME_IDS` minus `COMPANY_OMIT_ILLUSTRATION_SYMBOLS`, else `null`).
- **UI builder note (`CompanyProfileView.tsx`):** Check `if (!illus)` and apply `.company-profile-hero--no-media` for a balanced full-width header (zero empty right column!).

### C. 4-Tier Mutually Exclusive Search Classification & Matched Theme Tag First (`searchEngine.ts`)
- `EnhancedSearchResult` adds `directExposure`, `emergingExposure`, `relatedBusinesses`, `formerExposure` (`readonly EnhancedSearchCompanyResult[]`), while retaining backward-compatible `directCompanies` & `relatedCompanies` aliases.
- Every `EnhancedSearchCompanyResult` carries `exposureTier` (`"direct" | "emerging" | "related" | "former"`), `matchedThemeIds`, `orderedThemeBadges` (putting matched themes FIRST so `"Railway Braking Systems"` is never clipped on `Sona Comstar`), `exitDate`, and `exitReason`.
- Searching `"robotics"` guarantees `directExposure.length + emergingExposure.length === 6` (exact reconciliation with `thm_robotics`), `ABB India` strictly under `formerExposure` (`"Exited robotics business in March 2026"`), and `Ramkrishna Forgings` strictly under `relatedBusinesses`.

### D. Clear Company Counts, Search Back Origin & Consolidated Row Citations (`store.ts`)
- `getThemeCompanyCountSummary(themeId)` returns `{ directCount, networkCount, subthemeCount, headerLabel, companiesSectionLabel }` (e.g., `thm_urbanisation`: `"109 companies across 12 subthemes"` vs `"24 directly associated companies"`).
- `RouteState` (`company`) & `ReturnContext` track `fromOrigin: NavigationOrigin` (`"search" | "theme" | "supertheme" | ...`), `fromLabel`, and `fromSearchQuery` (auto-inferred inside `navigate()` so Search -> Company displays **`← Search`** and restores Search cleanly).
- `consolidateCitationsByDocument(citations)` groups same-document citations (normalizing `#page=N` & NSE/BSE mirror filenames) into `ConsolidatedCitationGroup` (`{ docKey, title, publisher, filingDate, canonicalUrl, pages, pagesLabel, excerptCount, excerptCountLabel, hasVerbatimExcerpt, citations }`).

### E. Split-Pane `Explore visually` & V6 Responsive CSS (`editorial.css`, `types.ts`, `store.ts`)
- `InteractiveAssemblySpec` adds `interactionMode?: "cad_layers" | "hotspots"` (4 CAD assemblies + 4 hotspot domains: `thm_airlines_airports_travel`, `thm_transformer_grid_bottlenecks`, `thm_semiconductor_packaging_esdm`, `thm_industrial_machinery_automation`).
- `InteractiveAssemblyPart` adds `demonstratedCompanySymbols` & `adjacentCompanySymbols` (separating filing-demonstrated participation from adjacent manufacturing capability).
- CSS upgrades: 20% larger desktop homepage hero illustration (`320px`, `1fr 1.18fr`), side-by-side `92px` mobile `.theme-compact-header` (bringing mobile Airlines first company to ~`280–340px`), tighter mobile `.company-profile-hero` / `.company-hero-insight` / `.company-discovery-callout`, 320px search placeholder safety (`.home-search-field`, `.home-search-pill`, `.search-bar`), generous mobile floating bottom dock clearance (`calc(var(--dock-height) + 96px + env(safe-area-inset-bottom))`), desktop sticky 58%/42% `.explore-visually` split-pane with interactive `.explore-visually__hotspot` pins, `.consolidated-source-row`, and `.search-tier-section` / `.search-theme-tag--matched`.




