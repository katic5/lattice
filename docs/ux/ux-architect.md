# Lattice — Mobile-First Editorial Product & UX Architecture (Light-First · 3-Axis · NSE 500)

> **Author:** `@ux-architect`  
> **Status:** Final v4.0 — Redesigned end-to-end for the Founder's **Light-First Editorial Experience** (*Alabaster & Mineral Atelier*, `@palette-researcher` #59), **ABB India March 2026 Forensic Ground Truth & Variable Membership** (`@abb-forensics` #61), **3 Separate Transparent Classification Dimensions** (zero collapsed scores, zero false precision), **Zero Advisory/Recommendation Vocabulary**, and **Personal `$0/mo` Stage 1 Mobile-First PWA** (`apps/web`, replaceable NSE MCP / EOD Bhavcopy feed `#58`).  
> **Handoff Targets:** `@wireframe-studio` (5 Light-First mobile wireframe sketches), `@visual-assets` (light-first photography & framing alignment), `@ontology-coder` & `@repo-engineer` (UI tokens & docs), `@plan-verifier` (master audit).  
> **Scope Guardrail:** Specification file written strictly under scratch; zero direct edits inside `/Users/katic/Documents/Projects/Lattice`.

---

## 1. Editorial Product Philosophy, Visual Direction & Design Guardrails

### 1.1 The Core Thesis: Comprehension, Curiosity & Independent Reasoning
Most equity apps frame listed businesses as flickering tickers surrounded by candlestick charts, intraday percentage alerts, and opaque rating meters. **Lattice inverts that hierarchy completely**: every NSE 500 company is presented first as a **real-world Indian business**—what it builds, which of the **16 economic forces (Theme Archetypes)** shape its operating environment, where it sits in the supply chain, and what **primary BSE/NSE corporate filings** actually say.

- **Primary Visual Focus:** Real-world business role, cross-industry economic connections, and verifiable primary-source disclosures.
- **Strictly Secondary Metadata:** End-of-day (EOD) closing price (`₹`) and daily fluctuation (`%`) sit quietly in muted stone ink (`#5A606A`)—available for factual orientation, never competing with comprehension or provoking trading impulses.
- **Radical Epistemic Honesty:** Lattice separates **Evidence Certainty**, **Financial Materiality**, and **Commercial Maturity** into three visible, plain-English dimensions. It treats every heuristic ordering rule as an **unvalidated working hypothesis** until tested against real company disclosures and independent human review, and explicitly surfaces corporate divestitures (such as **ABB India's March 1, 2026 Robotics exit**) instead of hiding stale data.

### 1.2 Light-First Editorial Identity — *Alabaster & Mineral Atelier* (`@palette-researcher` #59)
Synthesized from *Stripe Press*, *Monocle*, *Kinfolk*, *Japanese Washi & Sumi Ink*, and *Apple Books Paper* for 30+ minutes of fatigue-free mobile reading (`90/90` WCAG 2.1 AAA/AA + APCA contrast checks verified):

- **Warm-White Paper Surfaces (ZERO harsh sterile `#FFFFFF` glare, ZERO dark-mode blackouts):**
  - Stage Canvas: `--surface-canvas: #F7F4EE` (Warm Alabaster Washi)
  - Elevated Folio Cards & Roster Sheet: `--surface-card: #FDFCF9` (Soft Ivory + `1px solid #E6E0D5` warm stone hairline)
  - Inline Drawer & Citation Well: `--surface-inset: #F0EBE1` (Soft Linen) | Hover: `#EAE3D6`
  - Excerpt Verification Modal & Sheets: `--surface-modal: #FAF7F2` | Verbatim Quote Highlight: `#F5ECD6`
  - Frosted Paper Bottom Dock: `rgba(250, 248, 243, 0.90)` + `blur(20px)` + `1px solid #E6E0D5`
- **Deep Sumi Ink Typography & Quiet Secondary Quotes (ZERO pure `#000000` halation):**
  - Editorial Display Serif: **`Newsreader`** (optical-size variable serif, `500–600`, `-0.02em`) for Atlas masthead, Theme titles (`21–24px`), and reader modal titles.
  - UI, Filing Prose & Tabular Numerals: **`Inter`** (`400, 500, 600`, `tabular-nums`, strict **`13px` readable body floor**; uppercase eyebrows `11.5–12px` tracked `+0.06em`).
  - Primary Ink `#1C1F24` (**16.11:1 AAA**) → Company Names & Theme Titles.
  - Secondary Prose `#3D434D` (**9.71:1 AAA**) → 2-sentence filing theses & verbatim excerpts.
  - Muted Metadata & Secondary `₹` Prices `#5A606A` (**6.17:1 AA+**) → `TICKER · NSE`, EOD `₹` close (`13.5–14px` regular/medium weight, never bold!), filing dates.
  - Restrained Secondary Deltas: Botanical Sage `+` `#245940` (**7.94:1 AAA**) & Terracotta Rust `-` `#8C362F` (**7.63:1 AAA**) + optional **Monochrome Quotes** setting (`#5A606A`) for readers who prefer zero color on daily moves.
- **One Signature Editorial Accent — Deep Prussian Indigo (`#1E4466`, 9.87:1 AAA):**
  - Used exclusively for active navigation, discovery trail links, `2px` inline citation-drawer rail, and `Open Original Filing ↗` links—100% orthogonal to market deltas and pastel archetype washes.
- **Six Mineral & Botanical Pastel Families Covering All 16 Theme Archetypes (All `≥ 8.10:1 AAA`):**
  - **F1 Dusty Periwinkle (`#E8EFF6` / `#203D5B`):** Technology (#2), Business Model (#12), Industry Bottlenecks (#14).
  - **F2 Olive-Sand Linen (`#F1EFE0` / `#464323`):** Industry (#1), Value Chain (#3), Capex Cycles (#15).
  - **F3 Botanical Sage (`#E7F0EA` / `#1F4938`):** Government Policy (#7), Geopolitical (#8), Environmental (#9).
  - **F4 Pale Clay (`#F5EBE6` / `#683529`):** Macroeconomic (#4), Infrastructure (#10), Commodity Exposure (#11).
  - **F5 Muted Lavender-Mist (`#EFEBF6` / `#453463`):** Demographic (#5), Consumer Behaviour (#6), Financial Characteristics (#16).
  - **F6 Warm Stone-Amber (`#F7E8D0` / `#623B0C`):** Dedicated exclusively to **Archetype #13 (`Transition Watch`)**.
- **Light-First Photography Framing (Retiring Heavy Dark Scrims!):**
  - **Home & Search Cards — Pattern 1 Editorial Split-Frame Folio Card:** Unobstructed daylight/alabaster photograph in top `52–56%` (`16:10`/`4:3`) above clean `#FDFCF9` warm-ivory paper typography (**ZERO text battling over photography!**).
  - **Expanded Theme View — Pattern 2 Inset Editorial Plate:** Clean `#F7F4EE` top navigation bar above a framed `16:9` daylight editorial plate (`16px` radius, `1px solid #E6E0D5`), followed cleanly by the pastel Archetype Pill, `Newsreader` title, and 1-line thesis on warm paper.

### 1.3 Strict Editorial & Functional Guardrails (Non-Negotiable)

| Rejected Pattern | Why Lattice Rejects It | Lattice Light-First Editorial Standard |
| :--- | :--- | :--- |
| **Dark obsidian slabs & black hero scrims** | Creates eye-fatigue contrast jumps and trading-terminal aesthetics rather than calm paper reading. | Warm Alabaster `#F7F4EE` canvas, Soft Ivory `#FDFCF9` Split-Frame Folio Cards, daylight/travertine plates. |
| **Candlesticks, sparklines & portfolio performance charts** | Encourages price-chasing reflexes and violates non-advisory research boundaries. | **ZERO charts anywhere** (Home, Theme Cards, Stock Rows, Search, or Company Profiles). |
| **Single blended opaque confidence score & decimal precision** | Hides crucial differences between an audited `At Scale` business and an early `Pilot / MoU` disclosure behind fake precision. | **3 separate plain-English dimensions** (`Evidence Certainty`, `Financial Materiality`, `Commercial Maturity`) with zero synthetic decimals. |
| **Forced fixed-size theme rosters (padding to 10)** | Forces weak or unrelated companies (e.g., foreign-parent bleed or end-users) into narrow themes and hides real depth in broad themes. | **Variable evidence-determined membership** (e.g., **6 active NSE 500 businesses** in Robotics; 15–20+ in broad Capex/Grid themes), grouped transparently by Commercial Maturity. |
| **Advisory, recommendation, or treasure-hunt terminology** | Implies investment advice and breaches SEBI RA educational indexing neutrality. | Strictly neutral research vocabulary (`Atlas · Search · Trails`, `Bookmark / Save Note`, `Unexpected Connection`, `Transition Watch`); zero recommendation or tip-style terms. |
| **Loud bold green/red prices & blinking feeds** | Pulls focus away from business mechanics and real-economy reasoning. | Quiet `13.5–14px` muted stone (`#5A606A`) **EOD close** from free replaceable NSE MCP / Bhavcopy feed (personal non-commercial mode). |
| **Narrow cramped mobile cards & squeezed accordions** | Clips longer Indian company names and squeezes citations into narrow columns (`ref-analyst.md` #18). | Full-width reading cards (`366–390px`) on expanded views, full-inner-width inline drawers (`14px` pad + `2px` Prussian Indigo rail), and zero heavy double bottom overlays. |

---

## 2. Three-Axis Transparent Classification UX Contract

Every `(Company, Theme)` relationship in Lattice is described along **three orthogonal, human-verifiable axes** synced verbatim across `@abb-forensics` (#61) and `@palette-researcher` (#59):

| Axis | Plain-English UI Label | Palette Token (`bg` / `ink` / `border`) | Contrast | Factual Meaning |
| :--- | :--- | :---: | :---: | :--- |
| **1. Evidence Certainty**<br>*(How certain is participation?)* | **`Audited / Statutory`** | `#E6EFF6` / `#1A3D5C` / `#BFD2E3` | 9.67:1 AAA | Explicit Ind-AS 108 segment, statutory filing, or audited disclosure |
| | **`Filing Disclosed`** | `#EBEEF2` / `#2E3F50` / `#CBD4DE` | 9.29:1 AAA | Verified Reg 30 disclosure, AR MD&A, investor deck, or concall |
| | **`Early Disclosure`** | `#F1EDE5` / `#474B52` / `#D8D1C4` | 7.51:1 AAA | Single initial filing or nascent disclosed program |
| | **`Exited / Divested`** | `#EDECE8` / `#454950` / `#CDC8BE` | 7.65:1 AAA | **Archival state:** Corporate divestiture/exit closed (removed from active roster!) |
| **2. Financial Materiality**<br>*(How significant financially?)* | **`Primary (>25%)`** | `#F4EAD8` / `#523814` / `#DFC9A4` | 9.10:1 AAA | Audited primary revenue, profit, or capex pillar (`>25%`) |
| | **`Meaningful (5–25%)`** | `#F7F0E2` / `#5C431E` / `#E3D4B8` | 8.13:1 AAA | Disclosed meaningful business vertical (`5–25%`) |
| | **`Minor (<5%)`** | `#F2EEE6` / `#4E473D` / `#D9D2C5` | 7.92:1 AAA | Verified small share (`<5%`) of consolidated revenue/capex |
| | **`Undisclosed (<10% Ind-AS)`** | `#F4F1EB` / `#555A63` / `#CFC8BC` *(dashed)* | 6.15:1 AA+ | Real disclosed line, but exact revenue split not broken out |
| | **`None / Exited`** | `#EDECE8` / `#454950` / `#CDC8BE` | 7.65:1 AAA | Zero continuing financial exposure post-divestiture |
| **3. Commercial Maturity**<br>*(How mature commercially?)* | **`At Scale`** | `#E7F0EB` / `#1E4A38` / `#C0D7C9` | 8.63:1 AAA | Scaled commercial deliveries & established operating revenue |
| | **`Scaling / Order Book`** | `#ECF3EE` / `#285342` / `#CADED2` | 7.74:1 AAA | Plant commissioning, binding contracts, or commercial backlog ramp |
| | **`Pilot / MoU / R&D`** | `#EFEBF6` / `#443463` / `#D4CAE6` | 9.33:1 AAA | Strategic MoU, initial capex approval, or pre-commercial qualification |
| | **`Divested / Winding Down`** | `#EDECE8` / `#454950` / `#CDC8BE` | 7.65:1 AAA | Sold, carved out, or formally winding down |

> **Progressive Disclosure Rule:** Collapsed stock rows remain ultra-clean—showing Company Name, concise **Economic Role**, and quiet secondary EOD `₹` price, grouped under clean **Commercial Maturity** section headers (`At Scale`, `Scaling / Order Book`, `Pilot / MoU / R&D`). Tapping any row opens the inline drawer revealing all **3 transparent pills** side-by-side plus **at most 2 primary-source citations**!

---

## 3. Mobile-First Information Architecture & Ergonomics (`390 × 844 px`)

### 3.1 Stage 1 Mobile-First PWA Ergonomics
- **Base Viewport:** `390 × 844 px` (fluid `360px`–`430px` mobile PWA; centered reading column + desktop margin rail on wide viewports).
- **Margins & Touch Targets:** `16px` horizontal outer gutters (`358px` content column); full-width expanded reading sheets (`366–390px`); **minimum `44 × 44 pt` tap targets** everywhere.
- **Global Bottom Navigation (3 Calm Editorial Tabs — Frosted Warm Paper Capsule `56px` height):**
  1. **`Atlas`** (Home — Featured Theme Folio, Continue Your Trail, All 16 Archetypes Browser, Variable-Size Theme Feed, Cross-Theme Connectors).
  2. **`Search`** (Smart Multi-Lens Explorer — Natural-Language Curiosity Prompts, 2-Lens Intersection Composer, Capability & Filing Search).
  3. **`Trails`** (Saved Reading Notes stamped with discovery path, Bookmarked Theme Cards, and Saved Multi-Hop Exploration Trails — calm personal research notebook!).
- **Dock Behaviour:** Inside Screen 3 (Expanded Theme View) and Screen 5 (Value-Chain Explorer), the global bottom dock yields cleanly on scroll so the full viewport stays calm, spacious, and unobstructed.

### 3.2 Core Exploration Flow

```mermaid
flowchart TD
    Home["Screen 1: Home (Economy Atlas)\nWarm Alabaster · NSE 500 · 16 Archetypes"]
    ArchSheet["All 16 Archetypes Sheet\n6 Pastel Families · 4 Editorial Bands"]
    Search["Screen 2: Smart Search &\nMulti-Lens Explorer"]
    Theme["Screen 3: Theme Card View\nInset Daylight Plate · Variable Membership\nGrouped by Commercial Maturity + Exited Log"]
    Inline["Screen 4: In-Context Stock Drawer\n3-Axis Pills + 2-Sentence Thesis\nMax 2 Citations + Also Connects To"]
    Reader["Citation Excerpt Dialog (362px)\nWarm Paper Verbatim Quote + PDF Link"]
    Chain["Screen 5: Value-Chain Explorer\nVertical Causal Ladder + Breadcrumb Trail\nUnexpected Cross-Sector Connection"]
    Company["Screen 6: Company Economic Profile\nFull Business Map · Zero Charts"]
    Trails["Trails & Saved Notes\nPersonal Research Notebook"]

    Home -->|Tap All 16 Lenses| ArchSheet
    ArchSheet -->|Filter Archetype| Home
    Home -->|Tap Split-Frame Folio Card| Theme
    Home -->|Tap Search Tab| Search
    Home -->|Tap Continue Trail| Chain
    Home -->|Tap Cross-Theme Connector| Inline
    Search -->|Tap Theme / Intersection| Theme
    Search -->|Tap Theme Pill on Company| Inline
    Search -->|Tap Company Name| Company
    Theme -->|Tap Any Company Row| Inline
    Theme -->|Tap Value-Chain Ribbon| Chain
    Inline -->|Tap Citation 1 or 2| Reader
    Inline -->|Tap Bridge Tag e.g. Precision Eng →| Theme
    Inline -->|Tap Full Business Map| Company
    Inline -->|Tap Save Note| Trails
    Chain -->|Tap Upstream / Substitute / Downstream| Theme
    Chain -->|Tap Cross-Sector Connection| Inline
    Chain -->|Tap Prior Breadcrumb| Theme
    Company -->|Tap Any Active Theme Row| Inline
```

---

## 4. Complete Screen-by-Screen Blueprint (`390 × 844 px` · Light-First NSE 500)

---

### Screen 1: Home Page — "The Economy Atlas" (Warm Alabaster `#F7F4EE`)
*Answers: "What should the Home Page look like?"*

Opening Lattice feels like opening an uncoated print monograph of India's NSE 500 economy—airy warm alabaster paper, daylight architectural photography in framed folio cards, subtle pastel archetype pills, and zero ticker noise.

#### Vertical Layout Hierarchy (Top → Bottom)

1. **Top Utility Bar (`54px`, `#F7F4EE` translucent paper blur on scroll, `1px` bottom hairline `#E6E0D5`)**
   - **Left:** `Lattice` in refined `Newsreader 600` (`20px`, `#1C1F24`) + quiet neutral pill `NSE 500` (`#EFECE5` / `#5A606A`).
   - **Right:** Clean 4-segment pill **`[ All | Large | Mid | Small ]`** (maps to NIFTY 500 sub-indices: All 500 / Nifty 100 / Midcap 150 / Smallcap 250; active segment soft `#FDFCF9` card with `#1C1F24` ink & `#CFC7B8` border).

2. **Slot 1 — "Featured Theme Folio" (Peeking Split-Frame Horizontal Deck · Pattern 1)**
   - Active card (`86vw`, Soft Ivory `#FDFCF9`, `20px` radius, `1px solid #E6E0D5`, whisper shadow) with the next card peeking gently at right (`scale: 0.94`, `opacity: 0.72`).
   - **Card #1 — Robotics & Autonomous Systems:**
     - Top `54%`: Pure unobstructed daylight macro photograph (`theme_robotics.png` — matte-titanium actuator resting on pale honed travertine `#EFEBE3`, ZERO text on image!).
     - Bottom `46%` on crisp `#FDFCF9` warm ivory paper (`16px` padding):
       - Eyebrow row: Pastel pill **`Technology`** (`F1 Dusty Periwinkle #E8EFF6 / #203D5B`) + quiet count **`6 NSE 500 businesses`** *(variable evidence-based count — never padded!)* + subtle archival badge `1 exited`.
       - Title (`Newsreader 600`, `21px`, `#1C1F24`): **Robotics & Autonomous Systems**
       - 1-line thesis (`Inter 13.5px`, `#3D434D`): *"Factory control enablers, warehouse ASRS, defence autonomy, and early humanoid sub-assemblies in India."*
   - **Peeking Card #2:** **Transformer Shortages & Power Grid** (`F1 Dusty Periwinkle · Industry Bottlenecks` · `theme_clean_energy_grid.png` · `12 NSE 500 businesses`).

3. **Slot 2 — "Continue Your Trail" (Resume Strip · `76px` height)**
   - *Returning reader:* Soft Linen inset card (`#F0EBE1`, `16px` radius, `1px solid #E6E0D5`):
     - Eyebrow (`11.5px` uppercase tracked, `#1E4466`): `CONTINUE YOUR TRAIL · STOP 2`
     - Breadcrumb path (`13.5px`, `#1C1F24`): **Robotics** `→` **Precision Engineering** `→` *(muted next hint: Rare-Earth De-Risking)* + Prussian Indigo `Resume →`.
   - *First-time reader (Cold Start):* **"Start a 2-Minute Inquiry"** — two calm editorial threads:
     - *"Follow robotic actuation back to India's sole planetary roller-screw maker →"*
     - *"Which NSE 500 businesses gain when Brent crude falls or summers peak? →"*

4. **Slot 3 — "Explore 16 Economic Lenses" (Archetype Filter Rail + Editorial Split-Frame Feed)**
   - **Horizontal Scrollable Archetype Rail (`36px` height) + `All 16 ▾` Bottom Sheet Trigger:**
     - `All (30)` · `Technology` *(Periwinkle)* · `Value Chain` *(Olive-Sand)* · `Bottlenecks` *(Periwinkle)* · `Geopolitical` *(Sage)* · `Commodity` *(Clay)* · `Financial DNA` *(Lavender)* · `Transition Watch` *(Stone-Amber)* · **`All 16 ▾`**
   - **Tapping `All 16 ▾` opens the `#FAF7F2` Modal Sheet grouping all 16 User Theme Archetypes into 4 intuitive bands, each color-coded to its verified pastel family:**
     1. *Real-Economy Engines:* `1. Industry` · `2. Technology` · `3. Value chain` · `10. Infrastructure` · `14. Industry bottlenecks` · `15. Capex cycles`
     2. *Macro, Policy & External Forces:* `4. Macroeconomic` · `7. Government policy` · `8. Geopolitical` · `9. Environmental` · `11. Commodity exposure`
     3. *Demand & Business Craft:* `5. Demographic` · `6. Consumer behaviour` · `12. Business model` · `16. Financial characteristics`
     4. *Structural Transition Lens:* `13. Economic disruption` (**F6 Warm Stone-Amber `#F7E8D0 / #623B0C` · `Transition Watch`**)
   - **Variable-Membership Editorial Folio Cards (Pattern 1 Split-Frame on `#FDFCF9`):**
     - Alternates full-width folio cards (`358px`) with 2-up paired folio cards (`173px` side-by-side) for print-magazine cadence:
       1. Full-width: **Precision Engineering & Actuators** (`Value Chain` · Olive-Sand `#F1EFE0` · `11 businesses` · `theme_precision_engineering.png` · *"Micron-tolerance gears, roller screws, and bearings across aerospace, EVs & automation."* · `↔ Robotics · EV Components · Data-Centre Power`).
       2. 2-up Pair: **China+1 Diversification** (`Geopolitical` · Sage `#E7F0EA` · `14 businesses` · `theme_china_plus_one.png`) & **Negative Working Capital & Pricing** (`Financial Characteristics` · Lavender `#EFEBF6` · `12 businesses`).
       3. Editorial Transition Card (Archetype #13): **Transition Watch: AI, EVs & Digital Shifts** (`F6 Warm Stone-Amber #FBF3E5` card tint, `#DFBE8E` border, `#623B0C` ink — *"Factual filing-backed map of NSE 500 incumbents navigating structural shifts, paired with disclosed adaptation steps."*).

5. **Slot 4 — "Cross-Theme Connectors" (Quiet Discovery Interlude · inserted after Card #2)**
   - Header: `CROSS-THEME CONNECTORS` + quiet subline *"Indian businesses operating across multiple parts of the real economy"*.
   - Horizontal snap-carousel (`292px` `#FDFCF9` cards, `1px solid #E6E0D5`):
     - **Sona Comstar (`SC`)** · `NSE · 6 themes` · *(Quiet muted metadata: `₹512.40 · +2.05%`)*
       - Pastel pills: `[ EV Components ]` `[ Precision Eng ]` `[ Railway Mod ]` `[ Robotics · Pilot ]` `[ +2 ]`
       - 1-line factual note: *"At scale in EV drivetrains & acquired Escorts Kubota Railways (Jun 2025); early MoU & ₹62.6 Cr capex in humanoid robotics."*
     - **ABB India (`AB`)** · `NSE · 4 continuing themes` · *(Quiet muted metadata: `₹5,640 · +1.18%`)*
       - Pastel pills: `[ Private Mfg Capex ]` `[ Data-Centre Power ]` `[ MV/LV Grid ]` + quiet archival chip `Exited Robotics (Mar 2026)`.

6. **Frosted Paper Bottom Dock (`56px`):** **`[ Atlas (Active) | Search | Trails ]`** *(active icon/label in Deep Prussian Indigo `#1E4466` on Mist Wash `#E8F0F6`)*.

---

### Screen 2: Smart Search & Multi-Lens Explorer (Light-First NSE 500)
*Answers: "How should the user search what they want?"*

Designed for curiosity-first inquiry: users search by **economic question**, **theme or archetype**, **company name**, **physical component/mechanism** (`"roller screws"`, `"OSAT"`, `"transformers"`, `"SOFC"`), or **multi-lens intersections** (`"Robotics + Working Capital Disciplined"` or `"Negative Working Capital + Pricing Power"`).

#### Layout Hierarchy & States

**A. Persistent Warm-Paper Search Input (`64px`)**
- Soft Ivory `#FDFCF9` input (`48px` height, `16px` radius, `1px solid #CFC7B8` border, focus ring `#1E4466`): search icon, clear `×`, and inline cap-tier selector `[ All 500 | Large | Mid | Small ]`.
- Quiet rotating placeholders:
  - *"Search themes, NSE 500 businesses, or ask a question…"*
  - *"Try: Robotics + Working Capital Disciplined"*
  - *"Try: Who makes roller screws or OSAT packaging in India?"*
- **Active Tokenized Filter Bar (when intersecting lenses):**
  - Removable pills (`34px` height, `13px`): `[ Robotics × ]` `+` `[ WC Disciplined × ]` `[ All NSE 500 × ]` + `[ + Add lens ]`.
  - **Working-Capital Clarity Explainer (Solving Archetype #16 vs Positive WC terminology cleanly):**
    - Soft Linen `#F0EBE1` 1-line note whenever a user types *"Positive Working Capital"*:
      > **`WC Disciplined`** *(search alias: "Positive Working Capital")* — High OCF/EBITDA & tight working-capital turns with positive liquidity. **`Switch to Negative Working Capital Float →`** *(Archetype #16: upfront cash-float businesses like HUL, Nestle, IndiGo, CDSL — anti-distress guarded).*

**B. Zero-State (Guided Curiosity — Zero Blank-Box Friction)**
1. **"Questions About India's Economy"** (4 tappable Soft Ivory rows with Prussian Indigo compass arrow `↗`):
   - *"Which NSE 500 companies actually build robotics or autonomy post-ABB's exit?"* → `Robotics`
   - *"Who supplies HV transformers after Siemens' energy demerger?"* → `Transformer Shortages` (`ENRIN`, `POWERINDIA`, `CGPOWER`)
   - *"Businesses collecting cash upfront (Negative Working Capital) with Pricing Power"* → `Negative WC` × `Pricing Power`
   - *"Which Indian companies gain when Brent crude oil falls?"* → `Falling Crude Oil` *(Commodity Exposure)*
2. **"Combine Two Lenses" (Interactive 2-Row Pill Composer):**
   - Row 1 (Themes): `Robotics` · `Precision Eng` · `Semicon OSAT` · `Transformers` · `China+1` · `Data-Centre Power`
   - Row 2 (Financial DNA / Macro): `Negative Working Capital` · `WC Disciplined` · `Pricing Power` · `R&D Moat` · `Rupee Tailwind`
3. **"Browse All 16 Archetypes"** + **"Explore by Value-Chain Layer (`L1`–`L6`)"** *(excluding `L7 End-Demand`)*.

**C. Live Grouped Results (Zero Reloads · Prices Strictly Secondary)**
1. **Matching Theme Cards Strip:** Compact horizontal Split-Frame thumbnails (`168 × 104 px`, `#FDFCF9`) with pastel Archetype badge + **exact variable company count** (e.g., `Robotics · 6 businesses`, `Precision Eng · 11 businesses`).
2. **Multi-Lens Intersection Matches (Example: `Robotics + Working Capital Disciplined`):**
   - Header: `3 NSE 500 businesses matching both lenses` *(strictly evidence-based — ABB India is NOT listed under Robotics post-March 2026 exit!)*
   - Clean warm-ivory rows (ZERO charts; `₹` price muted in `#5A606A`):
     - `(SI)` **Siemens Ltd.** · `SIEMENS · NSE` · `At Scale · Control Enabler` | quiet `₹3,120 · +0.84%` · Pills: `[ Robotics ]` `[ Private Mfg Capex ]` `[ Railways ]`
     - `(SC)` **Sona Comstar** · `SONACOMS · NSE` · `Pilot / MoU · 5.0x WC turns` | quiet `₹512.40 · +2.05%` · Pills: `[ Robotics ]` `[ EV Components ]` `[ China+1 ]`
     - `(TE)` **Tata Elxsi** · `TATAELXSI · NSE` · `Scaling · Autonomy ER&D` | quiet `₹6,140 · -0.31%` · Pills: `[ Robotics ]` `[ AI & Embedded R&D ]`
   - **Smart Dual-Tap:** Tapping `[ Robotics ]` on Sona Comstar jumps straight into Screen 3 with Sona Comstar **pre-expanded** in context (Screen 4)! Tapping `Sona Comstar` opens Screen 6 (`Full Business Map`).
3. **Corporate-Action Transparency Match:** If a user explicitly searches **`"ABB + Robotics"`**, Search shows a helpful, calm archival notice:
   > **ABB India (`ABB · NSE`) — Exited Robotics (Mar 1, 2026)** · *Sold Robotics business via ₹1,568.20 Cr slump sale. Continuing focus: `[ Private Mfg Capex → ]` `[ Data-Centre Power → ]` `[ MV/LV Grid → ]`.*
4. **Physical Capability Search (e.g., `"roller screws"`, `"Sanand OSAT"`, `"Bloom Energy"`):** Surfaces a crisp **Capability Bridge Card** connecting `MTARTECH`, `KAYNES`, or `CGPOWER` directly to their true themes!

---

### Screen 3: Theme Card View — "Robotics & Autonomous Systems" (Variable Membership · 6 Active + 1 Exited)
*Showcases Pattern 2 Inset Editorial Plate, variable evidence-determined membership grouped by Commercial Maturity, quiet secondary EOD prices, and transparent ABB India March 2026 exit disclosure.*

#### Layout Hierarchy (`390 × 844 px`, Warm Alabaster `#F7F4EE`, Full-Width Reading Shell)

1. **Clean Light Top Bar (`52px`, `#F7F4EE`, zero photo overlap!)**
   - Left: `← Atlas` (or `← From: Precision Eng` pill when navigating a rabbit hole).
   - Right: Methodology Info (`ⓘ`), Bookmark (`🔖`), Share (`↗`) in crisp `#1C1F24` outline icons (`44 × 44 pt` hit areas).

2. **Pattern 2 — Inset Daylight Editorial Plate + Warm-Paper Header (`16px` horizontal padding)**
   - **Framed Daylight Plate (`358 × 192 px`, `16:9` ratio, `18px` radius, `1px solid #E6E0D5`):** `theme_robotics.png` (sculptural matte-titanium & dusty slate-blue actuator joint on pale honed travertine `#EFEBE3` in airy north-window daylight — ZERO overlaid text, ZERO dark scrim!).
   - **Clean Editorial Header Directly Below on `#F7F4EE`:**
     - Metadata row: Pastel Pill **`Technology`** (`#E8EFF6 / #203D5B`) · **`6 active NSE 500 businesses`** · quiet `1 exited (Mar 2026)`.
     - Display Title (`Newsreader 600`, `24px`, `#1C1F24`): **Robotics & Autonomous Systems**
     - 1-Line Economic Thesis (`Inter 14px`, `#3D434D`): *"Factory control enablers, automated warehousing (ASRS), defence autonomy, and early humanoid sub-assemblies across NSE 500."*

3. **Utility & Grouping Sub-Bar (`44px`, hairline divider `#E6E0D5`)**
   - Left: `Grouped by Commercial Maturity` + tappable `(i)` *(explains the 3 independent axes + unvalidated-hypothesis note + SEBI educational notice)*.
   - Right: Compact NIFTY 500 cap-tier filter **`[ All | Large | Mid | Small ]`**.

4. **Variable-Membership Roster Sheet (`366px` wide, Soft Ivory `#FDFCF9`, `20px` radius, `1px solid #E6E0D5`) — 6 Verified Active Companies (ZERO Forced Padding, ZERO Charts, ZERO Blended Score Bars!)**
   - **Closed Row Design (Comprehension First · Prices Visually Secondary):**
     - Left: `38 × 38 px` Dusty Periwinkle tinted circular monogram (`SI`, `CA`, `ZT`, `BF`, `TE`, `SC` — `#E8EFF6` fill, `#C3D4E6` border, `#203D5B` ink).
     - Center (Primary Visual Focus):
       - Line 1: **Company Name** (`15.5px`, `Inter 600`, `#1C1F24` — full unobstructed width, zero truncation!).
       - Line 2: **Concise Economic Role** (`13px`, `#3D434D`) + quiet `TICKER · NSE` (`#5A606A`) — immediately clarifying *how* the business participates (e.g., *"Control & CNC enabler (not arm OEM)"* on Siemens!).
     - Right (Visually Secondary EOD Quote — quiet stone ink, NEVER bold!):
       - Line 1: **EOD Close (`₹`)** (`13.5px`, `Inter 500 tabular-nums`, muted `#5A606A`).
       - Line 2: **Daily Change %** (`12.5px`, `Inter 500 tabular-nums`, restrained sage `#245940` or terracotta `#8C362F`).
     - Far Right: Quiet expand chevron (`⌄`, `#5F646D`).
   - **Exact Verified Variable Roster Grouped Transparently by Commercial Maturity (`@abb-forensics` #61):**
     - **Group Header 1 — `AT SCALE` (`#E7F0EB / #1E4A38` pill · `2 businesses`):**
       - `(SI)` **Siemens Ltd.** · `Control, CNC & digital-twin enabler (not arm OEM)` · `SIEMENS · Meaningful (5–25%)` | quiet `₹3,120` `+0.84%` `⌄`
       - `(CA)` **Craftsman Automation** · `Automated warehousing (ASRS & V-Store)` · `CRAFTSMAN · Undisclosed (<10%)` | quiet `₹5,240` `+1.35%` `⌄`
     - **Group Header 2 — `SCALING / ORDER BOOK` (`#ECF3EE / #285342` pill · `3 businesses`):**
       - `(ZT)` **Zen Technologies** · `Combat robotics, UGV Zen Vrishab & interceptors` · `ZENTEC · Undisclosed (<10%)` | quiet `₹1,840` `+1.62%` `⌄`
       - `(BF)` **Bharat Forge (KSSL)** · `Autonomous underwater vehicles (AUVs) & UAS` · `BHARATFORG · Minor (<5%)` | quiet `₹1,185` `-0.42%` `⌄`
       - `(TE)` **Tata Elxsi** · `Autonomous mobility / SDV ER&D software` · `TATAELXSI · Undisclosed (<10%)` | quiet `₹6,140` `-0.31%` `⌄`
     - **Group Header 3 — `PILOT / MoU / R&D` (`#EFEBF6 / #443463` pill · `1 business`):**
       - `(SC)` **Sona Comstar** · `NEURA Robotics MoU & ₹62.6 Cr actuator capex` · `SONACOMS · Minor (<5%)` | quiet `₹512.40` `+2.05%` `⌄`

5. **Collapsed Archival Disclosure — `RECENTLY DIVESTED / EXITED (1)` (Credibility Anchor Directly Below Active Roster)**
   - Soft Stone-Ash expandable bar (`#EDECE8` badge `#454950` ink, `1px solid #E6E0D5`):
     - **`ABB India Ltd. (ABB · NSE)`** — **`Divested / Exited · Mar 1, 2026`** `⌄`
     - Expanding reveals 2 factual lines + filing citation: *"Completed ₹1,568.20 Cr slump sale of Robotics division to ABB Robotics India Pvt. Ltd. effective Mar 1, 2026 (Ind AS 105 Discontinued Operations; CY25 Annual Report dispatched Apr 9, 2026 superseded by exit gate). B&R India is an unlisted fellow subsidiary."* + direct jump pills to ABB India's continuing themes: `[ Private Mfg Capex → ]` `[ Data-Centre Power → ]` `[ MV/LV Grid → ]`.

6. **In-Flow Value-Chain Nudge Strip ("Follow the Value Chain from Robotics")**
   - Clean warm-ivory cards right below the archival footer (zero floating bottom overlay clutter!):
     - **Shared Capability (`← Physical actuators & precision gears`):**
       - **`Precision Engineering & Actuators`** · *"Roller screws & bearings (MTAR, Schaeffler) · 11 businesses →"*
     - **Upstream Tech (`← Control chips & packaging`):**
       - **`Semicon Packaging (OSAT) & ESDM`** · *"Sanand OSAT & industrial boards (Kaynes, CG Power) · 10 businesses →"*
     - **Geopolitical Substitute (`⚡ Supply bottleneck shift`):**
       - **`Rare-Earth-Free Motors`** · *"Ferrite & localized traction motors (Sona, Uno Minda) · 9 businesses →"*
     - **Downstream & Enablers (`Who builds & deploys →`):**
       - **`Drones & Unmanned Systems`** (`8 businesses →`) · **`Private Manufacturing Capex`** (`14 businesses →`)
   - **CTA Link:** `Explore Full Value-Chain Map →` (opens Screen 5).
   - **Quiet Secondary Data Footnote (`12.5px`, `#5F646D`):** *"EOD closing prices via replaceable NSE Bhavcopy feed (personal research use; prices secondary). Classifications indexed from BSE/NSE primary filings."*

#### Special Polarity Variant: Archetype #13 (`Transition Watch` — `thm_disruption_ai_ev_digital`)
- **Visual System (`F6 Warm Stone-Amber`):** Card fill `#FBF3E5`, border `#DFBE8E`, badge `#F7E8D0 / #623B0C` (**8.10:1 AAA**) — calm archival warmth, **ZERO alarmist red!**
- **Header Framing:** `Transition Watch · Economic Disruption` — *"Factual filing-backed map of NSE 500 businesses navigating structural shifts from AI, EVs, or digital distribution — always paired with management's disclosed adaptation steps."*
- **Balanced Dual-Citation Rule in Screen 4:** Strictly 2 citations pairing **Citation 1 (Disclosed Legacy Exposure)** + **Citation 2 (Disclosed Adaptation / Pivot Progress)** — strictly descriptive, zero advisory language.

---

### Screen 4: In-Context Stock Relevance Drawer (`Sona Comstar` inside `Robotics`)
*The signature interaction: clicking any stock inside a theme card opens a full-inner-width Soft Linen (`#F0EBE1`) inline drawer (`~326px` comfortable reading measure, `2px` Deep Prussian Indigo `#1E4466` left accent rail) exposing its 3 separate classification axes, 2-sentence theme-specific thesis, strictly max 2 verifiable BSE/NSE citations, and gentle cross-theme bridge links.*

#### Trigger & Visual Containment
- User taps **Sona Comstar** (`SONACOMS · NSE` · quiet `₹512.40 · +2.05%`) inside **Robotics & Autonomous Systems**.
- Smooth `240ms` spring accordion opens an inset Soft Linen (`#F0EBE1`) drawer directly beneath the row, bounded on the left by a crisp `2px` Deep Prussian Indigo (`#1E4466`) vertical rail—leaving `Tata Elxsi` visible above and the `Recently Divested (ABB India)` / Value-Chain strip cleanly below!

#### Exact 4-Block Inline Drawer Anatomy

1. **Block 1 — Context Eyebrow & Transparent 3-Axis Classification Strip (ZERO Blended Score!)**
   - Eyebrow (`12px` uppercase tracked, `#1E4466`): `IN ROBOTICS & AUTONOMOUS SYSTEMS` · Role: `Precision Sub-Systems & Actuation`
   - **3 Separate Mineral-Pastel Classification Pills** (wrapped cleanly on 1–2 rows, `12.5–13px`, all verified `≥ 7.5:1 AAA` except dashed Undisclosed `6.15:1 AA+`, tappable `(i)` opens Classification Methodology `<dialog>`):
     1. **Certainty:** `Filing Disclosed` (`#EBEEF2 / #2E3F50`)
     2. **Materiality:** `Minor (<5%)` (`#F2EEE6 / #4E473D`)
     3. **Maturity:** `Pilot / MoU / R&D` (`#EFEBF6 / #443463`)
   - *Immediate Honesty Benefit:* In 1 second, the reader understands Sona Comstar's robotics participation is **real and board-approved**, yet **still early (`Pilot / MoU`) and financially small (`<5%`)**—without hiding that nuance inside a single opaque number!

2. **Block 2 — Concise Theme-Specific Relevance Thesis (Strictly 2 Concise Sentences, `14px / 1.55`, `#1C1F24` / `#3D434D`)**
   - Tailored dynamically to `(NSE:SONACOMS × thm_robotics)`:
     > "Signed an October 10, 2025 strategic MoU with Germany's NEURA Robotics and approved ₹62.6 crore in June 2026 robotics capex (~1.4% of ₹4,475 crore FY26 revenue) to co-develop precision actuators and gear sub-assemblies. Commercial robotics revenue remains negligible today, anchored by existing NOVELIC mmWave radar and ClearMotion BLDC actuator capabilities."

3. **Block 3 — Primary-Source Citations (STRICTLY MAX 2 CITATIONS — Verifiable BSE/NSE Filings)**
   - Stacked Soft Ivory (`#FDFCF9`) evidence cards (`12px` radius, `1px solid #E6E0D5`, `10px 12px` padding, `>= 48px` tap target):
   - **Citation 1 (`REG30_MATERIAL_EVENT` — NEURA Robotics MoU & Capex):**
     - Top row: 📄 **`BSE/NSE Reg 30 · NEURA MoU & Capex`** (`13px`, `#1C1F24` medium) + quiet date `Oct 2025 / Jun 2026` + Prussian Indigo `↗`
     - Verbatim preview (`13px`, `#3D434D`, 1-line ellipsis): *“Board approved ₹62.6 Cr capex for robotics components & sub-assemblies following Oct 2025 NEURA Robotics MoU…”*
   - **Citation 2 (`MDA` — Annual Report FY25/FY26 Sensing & Actuation):**
     - Top row: 📘 **`Annual Report FY25 · MD&A`** (`13px`, `#1C1F24` medium) + quiet ref `Sensing & Actuation` + Prussian Indigo `↗`
     - Verbatim preview (`13px`, `#3D434D`, 1-line ellipsis): *“NOVELIC mmWave radar perception alongside $4.0M ClearMotion BLDC motor-controller actuator supply…”*
   - *Strict Non-Padding Rule:* If only 1 verifiable primary citation exists, render strictly 1 card—never pad!
   - **Tap Either Citation → Native `<dialog>` Primary-Source Verification Sheet (`362px`, `#FAF7F2` Reader Paper, `24px` radius):**
     - Full verbatim verified passage with sunlit archival quote highlight (`#F5ECD6`, **14.05:1 AAA** text contrast) + `context_before` / `context_after`.
     - Cached local/R2 highlighted PDF page proof crop + immutable provenance metadata (`Document · Fiscal Period · Exact Page / Date · BSE/NSE Source`).
     - Primary button (`#1E4466` Deep Prussian Indigo): **`Open Original Filing ↗`** (`source_url#page=N`) + quiet link `Flag citation or context issue`.

4. **Block 4 — "Also Connects To" Bridge Links + Quiet Footer Actions**
   - Hairline divider (`#E6E0D5`):
   - **Bridge Nudge Row (`Also connects to:`):**
     - **`[ EV Components · At Scale → ]`** *(Olive-Sand `#F1EFE0 / #464323`)*
     - **`[ Railway Modernisation · At Scale → ]`** *(Pale Clay `#F5EBE6 / #683529`)*
     - **`[ Precision Engineering · At Scale → ]`** *(Olive-Sand `#F1EFE0 / #464323`)*
     - **`[ Rare-Earth De-Risking · Scaling → ]`** *(Botanical Sage `#E7F0EA / #1F4938`)*
     - Plus subtle Financial DNA tag `WC Disciplined` *(tappable tooltip: "5.0x WC turnover & ~80% OCF/EBITDA in FY25")*.
   - **Quiet Editorial Footer (`36px`):** `🔖 Save Note` *(bookmarks into `Trails` stamped with `Found via Robotics`)* | `Full Business Map →` (Screen 6).

#### Proof of Dynamic Context Adaptation (`NSE: SONACOMS` Across 4 Different Theme Cards)

| Active Theme Card | 3-Axis Classification (Shifts Per Card!) | Dynamic 2-Sentence Thesis | Dynamic Max-2 Primary Citations | Bridge Nudges Shown |
| :--- | :--- | :--- | :--- | :--- |
| **Robotics** (`thm_robotics`) | `Filing Disclosed` · `Minor (<5%)` · `Pilot / MoU / R&D` | Signed Oct 10, 2025 NEURA Robotics MoU + Jun 16, 2026 ₹62.6 Cr actuator capex (~1.4% of FY26 rev). Commercial robotics revenue remains pre-scale, building on NOVELIC radar & ClearMotion actuators. | 1. **BSE/NSE Reg 30 · NEURA MoU & ₹62.6 Cr Capex** (`Oct 2025 / Jun 2026`)<br>2. **Annual Report FY25 · MD&A** (`NOVELIC & ClearMotion`) | `EV Components →` · `Precision Eng →` · `Rare-Earth De-Risking →` |
| **EV Components** (`thm_ev_components`) | `Audited / Statutory` · `Primary (>25%)` · `At Scale` | Battery EVs contribute ~35% of automotive revenue across differential assemblies, traction motors & inverters; ~70% of its multi-year net order book sits across 67 global EV programs. | 1. **FY26 Audited Results & Deck** (`BEV ~35% auto rev of ₹4,475 Cr`)<br>2. **FY26 Earnings Release** (`Net Order Book ~5.3x rev, ~70% EV`) | `Rare-Earth De-Risking →` · `Precision Eng →` · `Robotics →` |
| **Railway Modernisation** (`thm_railway_modernisation`) | `Audited / Statutory` · `Meaningful (5–25%)` · `At Scale` | Completed the ₹1,600 Cr acquisition of Escorts Kubota's Railway Equipment Division (RED) effective June 1, 2025, adding braking systems, couplers, and clean-mobility rail assemblies at scale. | 1. **BSE/NSE Reg 30 · Escorts Kubota RED BTA Close** (`Jun 1, 2025 · ₹1,600 Cr`)<br>2. **FY26 Segment Results** (`Railway Equipment Division contribution`) | `Precision Eng →` · `EV Components →` · `China+1 →` |
| **Rare-Earth De-Risking** (`thm_rare_earth_critical_derisking`) | `Filing Disclosed` · `Undisclosed (<10%)` · `Scaling / Order Book` | Developed and validated ferrite-assisted rare-earth-free synchronous reluctance (`FeSynRM`) traction motors for e-2W/3W/LCVs and rapidly re-engineered motors during China's heavy rare-earth curbs. | 1. **FY25–26 Earnings Call (`CONCALL_QA`)** (`4-wk light rare-earth re-eng + FeSynRM validation`)<br>2. **FY26 Investor Presentation** (`Magnet-free traction motor roadmap`) | `EV Components →` · `China+1 →` · `Robotics →` |

---

### Screen 5: Value-Chain Exploration View — "Follow the Thread" (Light-First Causal Ladder)
*Solves the signature curiosity challenge: nudging a reader from Robotics into Precision Engineering, Semicon OSAT, Rare-Earth-Free Motors, and Data-Centre Power via real-world economic causality—so every unexpected connection feels self-discovered!*

#### Layout Hierarchy (`390 × 844 px`, Warm Alabaster `#F7F4EE`, Vertical Causal Ladder — ZERO Spiderweb Spaghetti!)

1. **Top Navigation & Reversible Discovery Breadcrumb Trail (`48px`)**
   - Top row: `← Follow the Thread` | Prussian Indigo `Save Trail` (`🔖`).
   - Scrollable warm-paper breadcrumb strip: **`Robotics`** `→` **`Precision Eng`** `→` **`Data-Centre Power`** *(active pill in Mist Wash `#E8F0F6` / `#1E4466`)* — 1-tap rewind to any earlier stop!

2. **Vertical Spatial Value-Chain Flow Ladder (Ordered Top-to-Bottom by Physical Causality)**
   - Crisp `1px` warm-stone vertical connectors (`#CFC7B8`) annotated with **plain-English economic verbs** (never *"Users also viewed"*):
   - **Zone A — SHARED CAPABILITY & UPSTREAM (`↑ Physical actuators & control silicon`):**
     - Card 1 (`F2 Olive-Sand #F8F7EE` wash): **Precision Engineering & Actuators** (`11 businesses` · *Edge verb:* `Shared capability: roller screws & precision bearings` · Preview: *MTAR Technologies, Schaeffler India*).
     - Card 2 (`F2 Olive-Sand #F8F7EE` wash): **Semicon Packaging (OSAT) & ESDM** (`10 businesses` · *Edge verb:* `Packages power & control silicon in Sanand` · Preview: *Kaynes Semicon [Mar 2026], CG Semi [Jul 2026]*).
   - **Zone B — ACTIVE ANCHOR (Elevated `#FDFCF9` card with `1.5px solid #1E4466` Prussian Indigo frame):**
     - **Robotics & Autonomous Systems** · `6 active NSE 500 · 1 exited` · `[ Return to Theme → ]`
   - **Zone C — GEOPOLITICAL SUBSTITUTE (`⚡ Supply bottleneck shift`):**
     - Card 3 (`F3 Botanical Sage #F2F7F4` wash): **Rare-Earth-Free Motors** (`9 businesses` · *Edge verb:* `De-risks China heavy rare-earth magnet curbs` · Preview: *Sona Comstar FeSynRM, Uno Minda Buehler*).
   - **Zone D — DOWNSTREAM & ADJACENT (`↓ Deploys & scales systems`):**
     - Card 4 (`F1 Dusty Periwinkle #F2F6FA`): **Drones & Unmanned Systems** (`8 businesses` · *Zen Tech, Solar Ind, Paras*).
     - Card 5 (`F2 Olive-Sand #F8F7EE`): **Private Manufacturing Capex** (`14 businesses` · *ABB India continuing ops, Siemens, Honeywell Auto*).

3. **"Unexpected Cross-Sector Connection" Card (Honest, Filing-Backed Discovery — ZERO Hype Vocabulary!)**
   - Framed `#FDFCF9` editorial monograph card (`18px` radius, `1px solid #C1D4E4` Prussian accent trim):
   - Eyebrow (`12px` uppercase tracked, `#1E4466`): `CROSS-SECTOR CONNECTION · PRECISION CAPABILITY BRIDGE`
   - Header: `(MT)` Olive-Sand circular monogram · **MTAR Technologies** (`MTARTECH · NSE`) · quiet secondary `₹1,620 · +2.48%`
   - Legacy-Classification Contrast Pill (`#EFECE5 / #5A606A`): `Traditional NSE industry: "Aerospace & Defense"`
   - 2-Sentence Factual Bridge Note (`13.5px`, `#3D434D`): *"India's sole domestic manufacturer of import-substitute precision ball screws and planetary roller screws (the linear-actuator mechanism behind humanoid joints), currently shipped to Space/Defence/Nuclear — while ~70% of its ₹876 Cr FY26 revenue comes from Bloom Energy SOFC fuel cells powering global AI data centers."*
   - **Transparent 3-Axis Note:** `Precision Engineering: Audited · Meaningful (5–25%) · At Scale` · `Data-Centre Power: Audited · Primary (>25%) · At Scale` *(Explicitly NOT padded into direct Robotics since commercial robot sales are undisclosed!)*
   - Primary Citation Pill (`#F0EBE1`): 📘 `FY26 Results & AR MD&A · Products & Clean Energy Mix ↗`
   - Clean Actions: `[ Explore Precision Engineering → ]` · `[ Explore Data-Centre Power → ]` · `🔖 Save Note`

4. **Parallel Branch Prompts (`Keep Following the Thread`):**
   - `⚡ Rare-Earth De-Risking → Uno Minda (100% Buehler traction motors)`
   - `↑ Sanand OSAT Packaging → CG Power (CG Semi commercial G1, Jul 2026) & Kaynes Semicon`
   - *(Note: Graph ordering across candidate adjacent trails is explicitly documented in methodology as a **working hypothesis** to be calibrated against real reader exploration & domain review!)*

---

### Screen 6: Company Economic Profile — "Full Business Map" (`NSE: SONACOMS` · Zero Charts)
*Optional deep dive opened via `Full Business Map →` from Screen 4 or Search.*

1. **Calm Editorial Header (`#F7F4EE`):** `←` | `🔖 Save Note` | `↗ Share`; `44×44` circular monogram `(SC)`, **Sona Comstar** (`Newsreader 600`, `23px`, `#1C1F24`), subtitle `Sona BLW Precision Forgings Ltd. · NSE: SONACOMS · Nifty Midcap 150`, quiet right-aligned secondary EOD `₹512.40 · +2.05%` (`#5A606A` / `#245940`); 2-line plain-English real-economy essence.
2. **Section 1 — Place in the Value Chain & Trade Corridors (`#FDFCF9` card):** Horizontal `L1`–`L6` economic position strip highlighting contextual layers (`L3 Precision Sub-Systems` in Robotics/Precision; `L4 Tier-1 Modules` in EV/Railways) + Geography Corridor (`India Mfg + Multi-Continent Plants → NA / EU / Scaling India`).
3. **Section 2 — Every Theme Card This Business Connects To (Multi-Context Accordion with Transparent 3-Axis Pills):**
   - **EV Components & Drivetrains** (`Value Chain`) — `Audited` · `Primary (>25%)` · `At Scale` `⌄`
   - **Precision Engineering** (`Value Chain`) — `Audited` · `Primary (>25%)` · `At Scale` `⌄`
   - **Railway Modernisation** (`Infrastructure`) — `Audited` · `Meaningful (5–25%)` · `At Scale` *(Escorts RED closed Jun 2025)* `⌄`
   - **China+1 Diversification** (`Geopolitical`) — `Filing Disclosed` · `Primary (>25%)` · `At Scale` `⌄`
   - **Rare-Earth-Free Motors** (`Geopolitical`) — `Filing Disclosed` · `Undisclosed (<10%)` · `Scaling` `⌄`
   - **Robotics & Autonomous** (`Technology`) — `Filing Disclosed` · `Minor (<5%)` · `Pilot / MoU` `⌄`
   - *(Note: On `ABB India`'s Business Map, **Robotics** appears transparently in a separate `Historical / Divested Themes` row stamped `Exited / Divested · Mar 1, 2026` alongside its 4 active `At Scale` continuing themes!)*
4. **Section 3 — Business Quality & Financial Characteristics (`dna_*` — Dual-Locked Ind-AS + Filing):** Tappable muted lavender pills (`Pricing Power`, `WC Disciplined`, `High ROCE`, `R&D-Led IP Moat`, `Net Cash`, `Export Champion`) revealing concise audited ratios on tap; Macro sensitivities row (`5.3x Order Book`, `Raw-Material Pass-Through`, `Rupee Export Earner`).
5. **Section 4 — Supply-Chain Neighbors (`[ Upstream | Peers | Downstream ]`):** Listed NSE 500 companies (`MTARTECH`, `SCHAEFFLER`, `UNOMINDA`, `BHARATFORG`, `M&M`) inviting further rabbit-hole exploration.
6. **Footer Compliance & Source Attribution (`12.5px`, `#5F646D`):** *"Personal research index compiled from primary BSE/NSE disclosures (`INE073K01018`) with replaceable NSE EOD quotes. Informational & educational use only — not investment advice."*

---

## 5. Curiosity & Exploration Psychology (Why Connections Feel Self-Discovered)

1. **Physical Causality Beats Algorithmic Pushes:** Every adjacent link explains a concrete real-world mechanism (*"Robotic joints rely on roller screws → Precision Engineering"*, *"MTAR's largest customer is Bloom Energy SOFC → Data-Centre Power"*). Pulling a physical supply-chain thread feels like independent reasoning rather than consuming a recommendation feed.
2. **Legacy-Classification Contrast Creates True "Aha" Moments:** Surfacing `Traditional NSE industry: "Aerospace & Defense"` next to MTAR's roller screws and AI data-centre SOFC fuel cells—or showing `SIEMENS`'s Energy demerger into `ENRIN` (Jun 2025) and `ABB`'s Robotics divestiture (Mar 2026)—lets readers genuinely understand the economy deeper than conventional sector labels.
3. **Radical Epistemic Transparency Builds Durable Trust:** Separating **Certainty**, **Materiality**, and **Maturity**—and refusing to pad Robotics from 6 real companies to 10—signals intellectual seriousness. Readers trust a platform that honestly labels Sona Comstar `Pilot / MoU (<5%)` and archives `ABB India` as `Divested (Mar 1, 2026)`.
4. **Three-Stage Gentle Escalation Without Popups:** Peripheral `Also connects to:` chips inside Screen 4 → In-flow Value-Chain Strip at the natural pause below the roster → Familiar-anchor arrival note (`Connected via Sona Comstar · Meet 10 other Precision Engineering businesses`) on the next theme.
5. **Reversible Exploration Safety & `Trails` Notebook:** The top Breadcrumb Trail guarantees 1-tap return to any earlier stop, while `Save Note` records *the exact path* (`Saved while exploring Robotics → Precision Engineering → Data-Centre Power`) inside the calm **`Trails`** tab.
6. **Prices Visually Secondary:** Setting EOD `₹` prices in quiet `#5A606A` stone ink preserves contemplative focus on business craft and primary filings.

---

## 6. Light-First Wireframe & Visual Asset Handoff Specifications (v4.0)

### 6.1 Non-Negotiable Audit Guardrails (`@wireframe-studio`, `@visual-assets`, `@plan-verifier`)
1. **Light-First Editorial Canvas (*Alabaster & Mineral Atelier*):** Warm Alabaster `#F7F4EE` app background, Soft Ivory `#FDFCF9` cards with `1px` `#E6E0D5` borders, Soft Linen `#F0EBE1` inline drawers, Deep Sumi `#1C1F24` headings, Deep Prussian Indigo `#1E4466` accent, and the 6 verified mineral pastel families across the 16 Theme Archetypes! **ZERO dark obsidian app screens or dark-scrim cards!**
2. **100% India NSE 500 (`₹` INR Only) & ABB March 2026 Verified:**
   - **ABB India is NEVER an active Robotics member!** It appears strictly in the collapsed `Recently Divested / Exited (1)` archival footer (`Mar 1, 2026 BTA Slump Sale`).
   - **Variable Membership = 6 Active Robotics Businesses** grouped by Commercial Maturity (`At Scale`: `SIEMENS`, `CRAFTSMAN`; `Scaling`: `ZENTEC`, `BHARATFORG`, `TATAELXSI`; `Pilot / MoU`: `SONACOMS`). **ZERO forced 10-stock lists!**
3. **3 Separate Dimensions — ZERO Blended Scores / ZERO False Precision:** Show distinct plain-English pills (`Evidence Certainty`, `Financial Materiality`, `Commercial Maturity`) inside the expanded drawer — **ZERO 4-bar meters, ZERO synthetic decimal scores!**
4. **Prices Strictly Secondary & ZERO Charts:** No candlesticks, no sparklines, no line charts. `₹` EOD close prices and muted sage/terracotta deltas sit quietly in `#5A606A` secondary metadata on the right; Company Name and Economic Role dominate visually.
5. **Strict Neutral Lexicon & Bottom Nav:** Bottom dock is **`Atlas · Search · Trails`**! ZERO banned recommendation or tip-style terms anywhere on any wireframe or spec!
6. **Strictly Max 2 Primary Citations:** Expanded drawer shows **AT MOST 2** verifiable BSE/NSE filing cards.

### 6.2 Exact Spec for the 5 Light-First Mobile Wireframe Sketches (`@wireframe-studio`)

> **Visual Direction for `@wireframe-studio`:** Render as refined **4:3 landscape Light-First Editorial Wireframe Storyboards** on Warm Alabaster drafting paper (`#F7F4EE` / `#FAF8F4` subtle dot grid), showing a centered `390 × 844` iPhone mobile PWA rendered in Lattice's actual Light-First *Alabaster & Mineral Atelier* tokens (Soft Ivory `#FDFCF9` Split-Frame Folio Cards, delicate mineral pastel chips `#E8EFF6`/`#F1EFE0`/`#E7F0EA`/`#EFEBF6`/`#F7E8D0`, Deep Sumi `#1C1F24` ink, Deep Prussian Indigo `#1E4466` numbered callouts & dashed margin arrows, muted `#5A606A` secondary `₹` prices). Ultra-crisp legible typography, ZERO garbled text, ZERO charts!

| Target Filename | Screen | Exact Verified Light-First NSE 500 Layout & Copy (Top → Bottom) | Key Margin Callout Annotations |
| :--- | :--- | :--- | :--- |
| **`wireframe_01_home.png`** | **Screen 1: Home ("Economy Atlas · NSE 500")** | 1. Top bar on `#F7F4EE`: `Lattice` (serif) + `NSE 500` pill \| `[ All \| Large \| Mid \| Small ]` (`All` active).<br>2. **Pattern 1 Split-Frame Featured Folio Card** (`#FDFCF9`, peeking right card `Transformer Bottlenecks`): Top half clean daylight sketch of robotic actuator on warm travertine (ZERO overlaid text!); bottom half on `#FDFCF9`: Periwinkle pill `Technology` + `6 NSE 500 businesses` + `1 exited`, serif title **Robotics & Autonomous Systems**, 1-line thesis.<br>3. **Continue Your Trail Strip** (`#F0EBE1`): `CONTINUE YOUR TRAIL · STOP 2` — `Robotics → Precision Eng →` (`Resume →`).<br>4. **16-Archetype Pastel Rail:** `All (30)` · `Technology` · `Value Chain` · `Bottlenecks` · `Transition Watch` · `All 16 ▾`.<br>5. **Editorial Split-Frame Folio Feed:** Full-width **Precision Engineering** (`Value Chain` Olive-Sand · `11 businesses`), followed by 2-up cards **China+1** (`Geopolitical` Sage · `14 businesses`) & **Transition Watch** (`Economic Disruption` Warm Stone-Amber `#F7E8D0`).<br>6. Frosted warm-paper 3-tab dock: **`Atlas`** (active Prussian Indigo) · **`Search`** · **`Trails`**. | • `1. Warm Alabaster light-first canvas (#F7F4EE)`<br>• `2. Split-Frame Folio Card (Zero text on photos)`<br>• `3. Variable evidence count (6 active, 1 exited)`<br>• `4. 6 mineral pastels across 16 Archetypes`<br>• `5. Calm editorial dock: Atlas · Search · Trails` |
| **`wireframe_02_robotics_card.png`** | **Screen 3: Robotics Theme View (Variable Membership = 6 Active + 1 Exited)** | 1. Clean `#F7F4EE` top bar: `← Atlas` \| `ⓘ` `🔖` `↗`.<br>2. **Pattern 2 Inset Editorial Plate** (`16:9` framed daylight actuator illustration on pale stone, zero text over image) followed on warm paper by Periwinkle pill `Technology` · `6 active · 1 exited`, serif title **Robotics & Autonomous Systems**, 1-line thesis.<br>3. Sub-bar: `Grouped by Commercial Maturity (i)` \| `[ All \| Large \| Mid \| Small ]`.<br>4. **Soft Ivory `#FDFCF9` Roster Sheet showing ALL 6 Verified Active NSE 500 Companies grouped by Maturity (NO single-score bars, NO charts, quiet `#5A606A` secondary `₹` prices!):**<br>  - Group `AT SCALE (2)` (`#E7F0EB`):<br>    • `(SI)` **Siemens Ltd.** · `Control & CNC enabler (not arm OEM)` · `Meaningful (5–25%)` \| quiet `₹3,120 +0.84%` `⌄`<br>    • `(CA)` **Craftsman Auto** · `ASRS automated warehousing` · `Undisclosed (<10%)` \| quiet `₹5,240 +1.35%` `⌄`<br>  - Group `SCALING / ORDER BOOK (3)` (`#ECF3EE`):<br>    • `(ZT)` **Zen Technologies** · `Combat robotics & UGV Zen Vrishab` \| quiet `₹1,840 +1.62%` `⌄`<br>    • `(BF)` **Bharat Forge** · `KSSL Navy AUVs & UAS · Minor (<5%)` \| quiet `₹1,185 -0.42%` `⌄`<br>    • `(TE)` **Tata Elxsi** · `Autonomous mobility ER&D software` \| quiet `₹6,140 -0.31%` `⌄`<br>  - Group `PILOT / MoU / R&D (1)` (`#EFEBF6`):<br>    • `(SC)` **Sona Comstar** · `NEURA MoU & ₹62.6 Cr capex · Minor (<5%)` \| quiet `₹512.40 +2.05%` `⌄`<br>5. **Collapsed Archival Footer (`#EDECE8`):** `RECENTLY DIVESTED (1): ABB India · Exited Mar 1, 2026 (₹1,568 Cr BTA) ⌄`.<br>6. **In-Flow Value-Chain Strip:** `← Precision Eng (11)` · `Semicon OSAT (10)` · `⚡ Rare-Earth-Free (9) →`. | • `1. Inset Daylight Plate (No dark scrims)`<br>• `2. Variable membership (6 active — zero padding!)`<br>• `3. Grouped by Maturity (Zero opaque scores)`<br>• `4. EOD INR prices secondary & muted (#5A606A)`<br>• `5. Archived ABB Mar 2026 exit builds credibility` |
| **`wireframe_03_stock_citation_drawer.png`** | **Screen 4: In-Context Stock Drawer (`Sona Comstar` inside `Robotics`)** | 1. Clean `#F7F4EE` header `← Robotics & Autonomous` + collapsed `Tata Elxsi` (`Scaling` \| quiet `₹6,140 -0.31%`) above.<br>2. Group `PILOT / MoU / R&D` → Row **Sona Comstar** (`(SC)` · `SONACOMS · NSE` \| quiet `₹512.40 +2.05%` `⌃`) **EXPANDED INLINE** across full inner width in Soft Linen (`#F0EBE1`) with `2px` Prussian Indigo (`#1E4466`) left rail:<br>  - Eyebrow: `IN ROBOTICS · Precision Sub-Systems`<br>  - **3 Separate Classification Pills:** `[ Filing Disclosed ]` *(Slate)* · `[ Minor (<5%) ]` *(Warm Sand)* · `[ Pilot / MoU / R&D ]` *(Lavender)* `(i)`<br>  - 2-Sentence Thesis: *"Signed Oct 2025 NEURA Robotics MoU & Jun 2026 ₹62.6 Cr capex (~1.4% of FY26 rev) for humanoid actuators. Commercial robotics revenue remains pre-scale, building on NOVELIC radar."*<br>  - **EXACTLY 2 Soft Ivory `#FDFCF9` Primary Citation Cards:**<br>    1. `📄 BSE/NSE Reg 30 · NEURA MoU & Capex · Jun 2026 ↗` (*"₹62.6 Cr capex for robotics sub-assemblies..."*)<br>    2. `📘 Annual Report FY25 · MD&A · Sensing ↗` (*"NOVELIC radar + ClearMotion BLDC actuator supply..."*)<br>  - **Bridge Links (`Also connects to:`):** `[ EV Components · At Scale → ]` `[ Railway Mod · At Scale → ]` `[ Precision Eng → ]`<br>  - Footer: `🔖 Save Note` \| `Full Business Map →`.<br>3. Collapsed `Recently Divested (1): ABB India (Mar 1, 2026)` peeking below. | • `1. 3 distinct transparent axes (Zero single score)`<br>• `2. Full inner drawer width in Soft Linen (#F0EBE1)`<br>• `3. STRICTLY MAX 2 primary BSE/NSE filings`<br>• `4. Context swaps dynamically inside EV or Rail card!`<br>• `5. Bridge pills show maturity & spark exploration` |
| **`wireframe_04_value_chain_rabbit_hole.png`** | **Screen 5: Value-Chain Explorer ("Follow the Thread")** | 1. Top bar on `#F7F4EE`: `← Follow the Thread` \| `Save Trail`.<br>2. **Reversible Breadcrumb Trail:** `Robotics` `→` `Precision Eng` `→` **`Data-Centre Power`** (Mist Wash `#E8F0F6` active pill).<br>3. **Vertical Causal Flow Ladder (clean warm-ivory boxes + physical verbs, NO spiderweb graph!):**<br>  - **UPSTREAM / CAPABILITY (`↑ Shared hardware & OSAT`):** `Precision Engineering` (`11 cos` · *MTAR, Schaeffler*) \| `Semicon OSAT` (`10 cos` · *Kaynes, CG Semi*).<br>  - **CENTER ANCHOR (`#1E4466` border):** **Robotics & Autonomous** (`6 active · 1 exited`).<br>  - **SUBSTITUTE (`⚡ De-risks China magnets`):** `Rare-Earth-Free Motors` (`9 cos` · *Sona FeSynRM, Uno Minda*).<br>  - **DOWNSTREAM (`↓ Deploys & scales`):** `Drones & Unmanned` (`8 cos`) \| `Private Mfg Capex` (`14 cos`).<br>4. **Editorial Spotlight Card (`#FDFCF9`, `#C1D4E4` border):** `CROSS-SECTOR CONNECTION · CAPABILITY BRIDGE` — `(MT)` **MTAR Technologies** (`MTARTECH · NSE` \| quiet `₹1,620 +2.48%`) · Pill: `NSE Industry: "Aerospace & Defense"` · *"India's sole maker of ball & planetary roller screws (robotic actuator mechanism) — while ~70% of ₹876 Cr FY26 rev powers Bloom Energy AI data-centre fuel cells."* · `Precision: Meaningful · At Scale` \| `DC Power: Primary · At Scale` · `📘 FY26 Results & AR MD&A ↗` · `🔖 Save Note`. | • `1. Reversible Breadcrumb Trail (1-tap rewind)`<br>• `2. Vertical causal ladder (Physical verbs, zero spam)`<br>• `3. Variable evidence-based counts per node`<br>• `4. Unexpected Cross-Sector Connection (Zero hype!)`<br>• `5. Transparent 3-axis role without forcing Robotics pad` |
| **`wireframe_05_search_explorer.png`** | **Screen 2: Smart Search & Multi-Lens Explorer** | 1. Soft Ivory `#FDFCF9` Search bar: `"Robotics + Positive Working Capital"` + `×`.<br>2. **Active Lens Tokens:** `[ Robotics × ]` `+` `[ WC Disciplined × ]` `[ All NSE 500 × ]` `[ + Lens ]`.<br>3. **Soft Linen `#F0EBE1` Alias Explainer:** *"WC Disciplined (alias: Positive WC) · High OCF/EBITDA · Switch to Negative Working Capital Float →"*.<br>4. **Matching Theme Cards:** Compact Split-Frame thumbnails `[ Robotics · 6 active → ]` `[ Precision Eng · 11 active → ]`.<br>5. **Intersection Matches (`3 active NSE 500 businesses` — ZERO charts, ABB India NOT listed!):**<br>  - `(SI)` **Siemens Ltd.** · `Control Enabler · At Scale` \| quiet `₹3,120 +0.84%` · `[ Robotics ]` `[ Mfg Capex ]`<br>  - `(SC)` **Sona Comstar** · `Pilot / MoU · 5.0x WC turns` \| quiet `₹512.40 +2.05%` · `[ Robotics ]` `[ EV ]` `[ Railways ]`<br>  - `(TE)` **Tata Elxsi** · `Autonomy ER&D · Scaling` \| quiet `₹6,140 -0.31%` · `[ Robotics ]` `[ AI R&D ]`.<br>6. **Curiosity Prompts (16 Archetypes):** `↗ Who builds HV transformers post-Siemens demerger?` · `↗ Which NSE 500 businesses gain if crude oil falls?`.<br>7. Frosted warm-paper 3-tab dock: `Atlas` · **`Search`** (active) · `Trails`. | • `1. Natural query auto-parses into structured lenses`<br>• `2. Clear WC Disciplined vs Negative WC Float note`<br>• `3. Variable exact match count (ABB excluded post-exit)`<br>• `4. Tap [Robotics] pill → opens pre-expanded in drawer!`<br>• `5. Curiosity prompts span all 16 Theme Archetypes` |

### 6.3 Visual Asset Alignment (`@visual-assets` #60 & `@palette-researcher` #59)
- **Light-First Daylight Standard:** All 4 new `4:3` landscape editorial photographs (`theme_robotics.png`, `theme_precision_engineering.png`, `theme_china_plus_one.png`, `theme_clean_energy_grid.png`) shoot in diffused north-window daylight on pale warm travertine/alabaster or airy morning pastel skies (`L ∈ [0.32, 0.78]`), fitting both **Pattern 1 Split-Frame Folio Cards** (`Home`, `Search`) and **Pattern 2 Inset Editorial Plates** (`Screen 3`) with ZERO text overlaid on imagery and ZERO dark-scrim gloom.
- **Zero-Paid-Infra Delivery:** Local static build optimization via Sharp/libvips (`<60 KB` AVIF/WebP + 28B ThumbHash) shipped directly with Stage 1 PWA static hosting (`$0/mo`).
