# Lattice — Technical Editorial Realism Art Direction & Visual Audit (v7 Unique 118/118 Encyclopaedia)

> **Owner:** `@technical-art-director` (Lead Technical Editorial Art Director)  
> **Status:** FINAL CERTIFIED (v7.0.0) — **118/118 Unique Atlas Illustrations Certified (`npm run verify:illustrations` PASS)**; 59 New Unique `ed_thm_*.png` Theme Plates Minted, Pure-`#FFFFFF` Polished (`audited=59 flagged=0`), Visually Inspected Across 17 Contact Sheets, and SHA-256 Mirrored (`117/117` editorial PNGs exact); `167/167` Total Raster Plates White-Ground Verified; `editorial-manifest.json` v7.0.0 Published  
> **Supersedes:** Miniature/toy-like 3D Blender plinth aesthetic (`apps/web/public/illustrations/3d/*.webp`)  
> **Canonical Manifest:** `apps/web/public/illustrations/editorial-manifest.json` (plus `apps/web/public/illustrations/editorial/assemblies-editorial-manifest.json` owned by `@cad-lineart-artist`)

---

## 1. Visual Standard: Technical Editorial Realism

Lattice's visual language returns to and elevates **Technical Editorial Realism** — uniting the mechanical authority of **Kevin Hulsey technical line drawings and industrial cutaways** with the architectural clarity of ***Manual of Section* (LTL Architects) sectional perspectives**, grounded in real Indian engineering and industrial references.

### 1.1 Core Craft Pillars (REQUIRED)
- **Ink & Line-Weight Hierarchy (`#1C1F24`):**
  1. **Cut lines (heaviest):** Bold structural outlines where an architectural or mechanical section slices cleanly through mass (concrete slabs, steel casings, subterranean earth).
  2. **Primary profiles (medium-bold):** Crisp outer contours separating foreground machines, rolling stock, and structural bays from background depth.
  3. **Interior geometry & mechanical detail (medium-fine):** Gear teeth, bolted flanges, porcelain insulator sheds, louver fins, glazing mullions, and conduit runs drawn to functional engineering plausibility.
  4. **Hatching, stippling & construction guides (lightest):** Parallel line shading, fine cross-hatching, and occasional delicate blueprint pitch circles (`#1E4466`) to articulate curvature and volume without muddy black fills.
- **Controlled Desaturated Mineral Colour:**
  - Primary ink: `#1C1F24` (Sumi Charcoal Ink)
  - Signature mineral accent: `#1E4466` (Prussian Indigo)
  - Restrained secondary washes (used selectively on architectural/mechanical materials): muted steel slate, soft botanical sage, warm Jodhpur sandstone/ochre, and restrained muted copper ONLY on electrical windings/busbars or hot-rolled steel.
- **Pure `#FFFFFF` Paper Ground for Seamless `mix-blend-mode: multiply`:**
  - Every raster editorial plate is normalized to exact `RGB(255, 255, 255)` ground with **`borderNonWhitePixels = 0`** across the entire 1px perimeter so it dissolves invisibly onto `#F7F4EE` (Warm Alabaster) and `#FDFCF9` (Soft Ivory) via `mix-blend-mode: multiply`.
  - Tight-cropped to **80–86% primary-axis subject fill** (`1536×864` 16:9 for Hero; `1024×768` 4:3 for Superthemes, Themes, and Process Stages) with generous deliberate negative space.
- **Real-World Engineering Proportions:**
  - Industrial robotics proportioned after **ABB IRB 6700** (heavy cast pedestal, rear counterbalance cylinder, cast ribbed lower arm, compact inline 3-axis wrist).
  - Railway braking proportioned after **Knorr-Bremse WheelAct/AxleAct** (ventilated cast-iron brake disc bolted to forged wheel web, straddling caliper housing, pneumatic actuator cylinder, braided air line).
  - Urban metro rail proportioned after **Alstom Chennai Metro (Metropolis)** sleek raked aerodynamic stainless-steel trainsets on precast segmental concrete box-girder viaducts with single central piers.

### 1.2 Explicitly Forbidden Patterns (NEVER SHIP)
- Floating white rectangular platforms, diorama slabs, or display plinths.
- Miniature/toy clay or plastic 3D renders, Lego-like buildings, cartoon trees/vehicles.
- Long dark blurred floor shadows or shadow-catcher ellipses beneath transparent/dimmed parts.
- Disconnected objects pasted together at mismatched scales (e.g. giant micrometer on a factory floor, giant floating film reel beside a hotel, giant microchip plugged into server racks).
- Oversized coins, generic clip-art umbrellas/shields, floating glowing DNA/AI brains, baked-in text, numbers, labels, or watermarks.

---

## 2. Complete Eyes-On Audit of All 50 Original `sketch_*.png` Plates

All 50 preserved files in `apps/web/public/illustrations/sketch_*.png` were visually inspected via `read_file`. **Zero existing `sketch_*.png` files are deleted or overwritten.** Each plate is classified as:
- **PRESERVE (Primary):** Meets or exceeds Kevin Hulsey / *Manual of Section* technical editorial standards — retained directly as primary art.
- **PRESERVE (Secondary/Fallback) + UPGRADE:** Good ink craft, or flawed by scale-mismatch collage / plinth slab / cliché icon — preserved untouched on disk while a superior single-scene editorial plate in `editorial/` supersedes it in `editorial-manifest.json` (only when visually proven superior side-by-side!).

### 2.1 Superthemes & Collections (14 Original Plates)

| File | Current Subject | Visual Inspection Notes | Verdict |
| :--- | :--- | :--- | :--- |
| `sketch_super_urbanisation.png` | Urbanisation (`spatial_scene`) | **User-praised benchmark.** Cohesive isometric cutaway with earth strata, underground water basins, elevated metro viaduct, residential apartments w/ rooftop chillers, substation. | **PRESERVE (Primary)** — verify exact 5 hotspot coords |
| `sketch_super_making_in_india.png` | Making in India (`spatial_scene`) | Good factory cutaway shell, **but** giant disembodied gears & micrometer sit on floor at 10× mismatched scale. | **UPGRADE** → `editorial/super_making_in_india.png` |
| `sketch_super_energy_power.png` | Energy & Power (`spatial_scene`) | Crisp coherent power-yard ink (solar, pylon, transformer, wind turbine wired together). Strong baseline; compare side-by-side against realistic substation landscape upgrade & lock exact 4 hotspot coords! | **COMPARE** vs `editorial/super_energy_power.png` |
| `sketch_super_mobility_trade.png` | Mobility & Trade (`spatial_scene`) | 3-way disconnected collage at mismatched scales (giant EV cutaway vs tiny cargo ship vs floating train). | **UPGRADE** → `editorial/super_mobility_trade.png` |
| `sketch_super_digital_india.png` | Digital India (`spatial_scene`) | Cartoonish 1000× scale mismatch (giant IC package plugged into 3 server racks). | **UPGRADE** → `editorial/super_digital_india.png` |
| `sketch_super_healthcare_longevity.png` | Healthcare (`independent`) | Collage of microscope + flasks + stethoscope + floating DNA helix. | **UPGRADE** → `editorial/super_healthcare_longevity.png` |
| `sketch_super_banking_credit.png` | Banking (`independent`) | Vault door with giant ledger + floating credit card on floor. | **UPGRADE** → `editorial/super_banking_credit.png` |
| `sketch_super_farm_to_shelf.png` | Farm to Shelf (`independent`) | Clean ink, but oversized tractor right against tiny crop rows & silos. | **UPGRADE** → `editorial/super_farm_to_shelf.png` |
| `sketch_super_indian_consumer.png` | Changing Indian Consumer (`independent`) | **Plinth + collage:** two floating square slabs holding shopfront beside giant coffee maker & soap pump. | **UPGRADE** → `editorial/super_indian_consumer.png` |
| `sketch_super_industrial_materials.png` | Industrial Materials (`independent`) | Giant steel coils & pipe bundle stacked beside tiny chemical distillation columns. | **UPGRADE** → `editorial/super_industrial_materials.png` |
| `sketch_super_travel_leisure.png` | Travel & Leisure (`independent`) | Disconnected collage: airplane over palace hotel beside giant floating 35mm film reel. | **UPGRADE** → `editorial/super_travel_leisure.png` |
| `sketch_super_savings_markets.png` | Savings & Capital Markets (`independent`) | Desk clipart collage (blank ledger, pen, bar-chart machine, certificates, scale). | **UPGRADE** → `editorial/super_savings_markets.png` |
| `sketch_collection_characteristics.png` | Business Characteristics | Crisp precision analytical balance with clockwork gearing — dignified & cohesive. | **PRESERVE (Primary)** |
| `sketch_collection_scenarios.png` | Economic Scenarios | Crisp precision aneroid barometer & compass rose mechanism — pure engineering manual. | **PRESERVE (Primary)** |

### 2.2 Theme Plates (36 Original Plates)

| File | Visual Inspection Notes | Verdict |
| :--- | :--- | :--- |
| `sketch_robotics.png` | **User-praised benchmark.** Crisp bolted industrial wrist/arm actuator w/ Prussian-blue sealing rings. | **PRESERVE (Primary)** |
| `sketch_precision_engineering.png` | **User-praised benchmark.** Helical & spiral bevel gears w/ blue engineering pitch circles & vernier caliper. | **PRESERVE (Primary)** |
| `sketch_grid_transformers.png` | **User-praised benchmark.** High-voltage porcelain bushings & detailed steel lattice pylon. | **PRESERVE (Primary)** |
| `sketch_railway_modernisation.png` | **User-praised benchmark.** Streamlined high-speed train on concrete viaduct with clean blue livery stripe. | **PRESERVE (Primary)** |
| `sketch_chemicals_plant.png` | Crisp integrated column, spiral glass condenser & twin jacketed reactors. | **PRESERVE (Primary)** |
| `sketch_china_plus_one.png` | Clean sawtooth export factory alongside rail-mounted container crane. | **PRESERVE (Primary)** |
| `sketch_datacentre_power.png` | Crisp paired switchgear/server cabinets with liquid-cooling busbar pipes. | **PRESERVE (Primary)** |
| `sketch_defence_aerospace.png` | Pure Kevin Hulsey: stealth frigate with engineering callout lines to radar mast & cutaway turbofan. | **PRESERVE (Primary)** |
| `sketch_diagnostics_health.png` | Crisp optical microscope lens barrel, rapid test cassette & petri dish. | **PRESERVE (Primary)** |
| `sketch_ev_components.png` | Crisp hairpin copper-wound traction stator & helical e-axle differential. | **PRESERVE (Primary)** |
| `sketch_hospitals_care.png` | Pure *Manual of Section*: architectural cutaway of hospital operating theatre & patient ward. | **PRESERVE (Primary)** |
| `sketch_housing_dev.png` | Crisp architectural elevation of modern residential towers & lattice tower crane. Compare vs sectional cutaway upgrade! | **PRESERVE / COMPARE** vs `ed_housing_construction_section.png` |
| `sketch_jewellery_gold.png` | Refined jeweler's loupe + orthographic brilliant-cut diamond projection + bullion bar. | **PRESERVE (Primary)** |
| `sketch_negative_wc.png` | Clean scientific two-pan balance scale & calibration weights. | **PRESERVE (Primary)** |
| `sketch_payments_cards.png` | Sharp Kevin-Hulsey POS terminal, EMV chip card & thermal receipt roll. | **PRESERVE (Primary)** |
| `sketch_pharma_molecules.png` | Detailed stainless reactor, condenser, rotary tablet press & molecular lattice. | **PRESERVE (Primary)** |
| `sketch_ports_shipping.png` | Excellent unified-scale isometric container ship at quay with twin gantry cranes. | **PRESERVE (Primary)** |
| `sketch_rare_earth_motors.png` | Crisp technical lamination study of rare-earth-free `FeSynRM` rotor flux barriers. | **PRESERVE (Primary)** |
| `sketch_semiconductor_osat.png` | Crisp open-cavity wire-bonded QFP chip package. Complemented by wafer-fab gripper! | **PRESERVE (Primary)** |
| `sketch_sip_economy.png` | Clean geometric ink study of systematic compounding steps & inflow ring. | **PRESERVE (Primary)** |
| `sketch_software_ai.png` | Pure Kevin Hulsey: exploded compute blade, logic schematic & engineering terminal. | **PRESERVE (Primary)** |
| `sketch_solar_wind.png` | Clean wired solar array + wind turbine + battery energy storage cabinet. | **PRESERVE (Primary)** |
| `sketch_steel_metals.png` | Detailed overhead molten-metal pouring ladle, ingot mould, rolled coils & billets. | **PRESERVE (Primary)** |
| `sketch_telecom_fibre.png` | Sharp cellular microwave lattice tower + cutaway armoured optical fibre cable. | **PRESERVE (Primary)** |
| `sketch_transition_watch.png` | Clean mechanical gear passing through mineral transition glass plane. | **PRESERVE (Primary)** |
| `sketch_urbanisation.png` | Clean architectural drawing of urban apartment blocks, elevated metro & water main. | **PRESERVE (Primary)** |
| `sketch_water_wastewater.png` | Pure engineering manual: circular clarifier basin, rotating skimmer bridge & sand pressure filters. | **PRESERVE (Primary)** |
| `sketch_aviation_airports.png` | **Floating square plinth slab** under apron/terminal — upgrade with plinth-free architectural terminal study. | **UPGRADE** → `super_travel_leisure.png` |
| `sketch_agri_food.png` | **Floating square diorama slab** with oversized tank beside tiny rows — upgrade with true-perspective farm plate. | **UPGRADE** → `super_farm_to_shelf.png` |
| `sketch_building_materials.png` | Mismatched scale collage (kiln + giant I-beams + tiles + pipe fittings). | **PRESERVE (Secondary)** |
| `sketch_falling_crude.png` | Turbofan cowling pasted against refinery columns (used on typography-mode macro theme). | **PRESERVE (Secondary)** |
| `sketch_hospitality_hotels.png` | Refined Indian palace elevation, slightly marred by floating vintage key below. | **COMPARE** vs `ed_hotel_courtyard_section.png` |
| `sketch_insurance_protection.png` | Generic clip-art umbrella + cracked stone shield + blank ribbon. | **UPGRADE** → `ed_insurance_architecture.png` |
| `sketch_oil_gas_pipelines.png` | 3-object scale-mismatched collage (rig + giant gate valve + spherical tank). | **UPGRADE** → `ed_oil_refinery_distillation.png` + `ed_gas_pipeline_station.png` |
| `sketch_retail_commerce.png` | Supermarket shelf with giant floating scanner + parcel + tote. | **PRESERVE (Secondary)** / complement w/ `super_indian_consumer.png` & `ed_quick_commerce_fulfilment.png` |
| `sketch_stock_exchange.png` | Surreal giant clock perched on pediment + vault door sitting outside on front steps. | **UPGRADE** → `super_savings_markets.png` |

---

## 3. Verified New Technical Editorial Plates (22/22 Approved, `borderNonWhite = 0`)

All 22 commissioned plates were generated in strict **Kevin Hulsey & *Manual of Section* Technical Editorial Realism**, normalized via CoreGraphics/Lanczos to pure solid `#FFFFFF` (`borderNonWhitePixels = 0` verified programmatically across the entire 1px perimeter), mirrored byte-identically (SHA-256) between `apps/web/public/illustrations/editorial/` and `assets/illustrations/editorial/`, and visually inspected at high resolution (`read_file`) side-by-side against any superseded `sketch_*.png`.

### 3.1 Priority 1 — Homepage Wide Split-Hero Panorama (1 Plate, `16:9`)

| File (`editorial/`) | Canvas | Fill (W×H) | Border Non-White | Side-by-Side / Visual Inspection Verdict |
| :--- | :---: | :---: | :---: | :--- |
| `hero_indian_economy.png` | `1536×864` | `89.5% × 47.0%` | `0` | **APPROVED:** Unified true-perspective panorama linking Indian residential tower construction w/ crane, elevated Alstom-style metro viaduct, 765kV electrical substation, *Manual of Section* robotics/CNC factory cutaway, and electrified Indian freight corridor. Ground feathers into pure `#FFFFFF`; zero plinths, zero text. |

### 3.2 Priority 2 — Upgraded Supertheme Editorial Plates (11 New + 1 Preserved Original = 12/12)

*(Preserved: `sup_urbanisation` retains the user-praised `/illustrations/sketch_super_urbanisation.png` with visually tightened hotspot coords below.)*

| Supertheme | File (`editorial/`) | Canvas | Fill (W×H) | Border Non-White | Side-by-Side Verdict vs Legacy `sketch_super_*.png` |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `sup_making_in_india` | `super_making_in_india.png` | `1024×768` | `82.6% × 83.3%` | `0` | **SUPERIOR (UPGRADED):** True *Manual of Section* robotic/CNC factory floor at unified human/industrial scale; eliminates giant out-of-scale gears & micrometer. |
| `sup_energy_power` | `super_energy_power.png` | `1024×768` | `83.5% × 77.9%` | `0` | **SUPERIOR (UPGRADED):** Cohesive engineering perspective uniting foreground solar PV arrays, 765kV pylon, oil-filled substation transformer, and hillside wind turbine. |
| `sup_mobility_trade` | `super_mobility_trade.png` | `1024×768` | `83.5% × 75.1%` | `0` | **SUPERIOR (UPGRADED):** Single unified aerial-oblique corridor (viaduct electric train + arterial EV + coastal container terminal); replaces 3-way mismatched collage. |
| `sup_digital_india` | `super_digital_india.png` | `1024×768` | `83.5% × 79.0%` | `0` | **SUPERIOR (UPGRADED):** *Manual of Section* one-point cutaway down a hyperscale data-centre aisle with semiconductor compute rack & raised-floor fibre trays; eliminates giant cartoon IC. |
| `sup_healthcare_longevity` | `super_healthcare_longevity.png` | `1024×768` | `83.5% × 62.0%` | `0` | **SUPERIOR (UPGRADED):** Kevin Hulsey cutaway clinical research microscope beside automated biochemistry analyser; eliminates floating DNA collage. |
| `sup_banking_credit` | `super_banking_credit.png` | `1024×768` | `83.5% × 63.0%` | `0` | **SUPERIOR (UPGRADED):** *Manual of Section* Indian sandstone institutional banking hall revealing public teller galleries and subterranean steel treasury vault; eliminates floating credit card. |
| `sup_farm_to_shelf` | `super_farm_to_shelf.png` | `1024×768` | `83.5% × 65.6%` | `0` | **SUPERIOR (UPGRADED):** True-perspective Indian utility tractor working contoured irrigated farmland leading smoothly to steel grain silos & loading bay; eliminates slab/scale distortion. |
| `sup_indian_consumer` | `super_indian_consumer.png` | `1024×768` | `83.4% × 54.8%` | `0` | **SUPERIOR (UPGRADED):** *Manual of Section* contemporary Indian urban retail streetfront with striped awning, stone jaali balconies & cutaway interior; eliminates double white plinths. |
| `sup_industrial_materials` | `super_industrial_materials.png` | `1024×768` | `83.5% × 78.3%` | `0` | **SUPERIOR (UPGRADED):** *Manual of Section* steel hot-strip rolling mill cutaway with 4-high roll stands, glowing muted-copper strip, bridge crane & floor coils; eliminates giant-coil collage. |
| `sup_travel_leisure` | `super_travel_leisure.png` | `1024×768` | `83.3% × 72.5%` | `0` | **SUPERIOR (UPGRADED):** Sweeping contemporary Indian international airport terminal canopy, stone piers, glass aerobridges & docked airliner; eliminates floating film reel & slab plinth. |
| `sup_savings_markets` | `super_savings_markets.png` | `1024×768` | `74.9% × 83.2%` | `0` | **SUPERIOR (UPGRADED):** Landmark Dalal-Street–inspired Indian Stock Exchange architectural tower & multi-level glazed trading gallery cutaway; eliminates clipart ledger/clock collage. |

### 3.3 Priority 3 — Key Distinct Theme & Electricity Supply-Chain Plates (10 New Plates)

| File (`editorial/`) | Assigned Theme / Process Role | Canvas | Fill (W×H) | Border Non-White | Visual Inspection Verdict |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `ed_railway_braking_assembly.png` | `thm_railway_braking_systems` | `1024×768` | `70.0% × 83.2%` | `0` | **APPROVED:** Kevin Hulsey quarter-sectioned forged rail wheelset, Knorr-Bremse ventilated brake disc, forged caliper, spring-pneumatic actuator & braided air line. |
| `ed_metro_urban_rail.png` | `thm_metro_urban_rail` / Urbanisation story | `1024×768` | `83.5% × 80.5%` | `0` | **APPROVED:** Alstom Chennai Metro raked blue-nose trainset gliding on precast segmental concrete box-girder viaduct & single central piers. |
| `ed_power_generation_turbine.png` | `thm_power_generation_utilities` / Electricity Stage 1 | `1024×768` | `83.4% × 63.3%` | `0` | **APPROVED:** Kevin Hulsey cutaway multi-stage utility steam turbine coupled to copper-wound synchronous generator. |
| `ed_hv_transmission_corridor.png` | `thm_infrastructure_power_finance` / Electricity Stage 2 | `1024×768` | `82.2% × 83.3%` | `0` | **APPROVED (v2):** 765kV double-crossarm lattice transmission corridor marching into horizon depth with ceramic suspension insulators & twin bundled conductors. |
| `ed_power_distribution_switchgear.png` | `thm_wiring_power_distribution` / Electricity Stage 3 | `1024×768` | `47.5% × 83.3%` | `0` | **APPROVED:** Kevin Hulsey cutaway ring-main distribution switchgear exposing copper busbars, vacuum circuit-breaker poles & armoured underground 3-core cable. |
| `ed_cinema_auditorium_section.png` | `thm_media_cinemas_vfx` | `1024×768` | `83.5% × 67.1%` | `0` | **APPROVED:** *Manual of Section* cinema auditorium cutaway showing tiered raked seating, ceiling acoustic clouds, timber wall baffles, projection booth & curved screen. |
| `ed_hotel_courtyard_section.png` | `thm_hotels_hospitality` | `1024×768` | `83.5% × 71.4%` | `0` | **APPROVED:** *Manual of Section* symmetrical Indian sandstone courtyard hotel with cusped arches, twin chhatri pavilions, vaulted basement, date palms & reflection pool. |
| `ed_housing_construction_section.png` | `thm_housing_development` | `1024×768` | `54.7% × 83.3%` | `0` | **APPROVED:** *Manual of Section* Indian residential tower under construction from pile foundations through finished apartments to formwork, rebar & tower crane. |
| `ed_oil_refinery_distillation.png` | `thm_oil_gas_exploration_refining` / `thm_industrial_gases_cryogenics` | `1024×768` | `81.2% × 83.3%` | `0` | **APPROVED:** Unified-scale petroleum refinery fractional distillation columns, caged ladders, heat exchangers & pipe racks (supersedes 3-object collage). |
| `ed_semiconductor_wafer_fab.png` | `thm_semiconductor_packaging_esdm` | `1024×768` | `83.5% × 65.8%` | `0` | **APPROVED:** Kevin Hulsey precision robotic cleanroom wafer gripper sliding a patterned 300mm silicon wafer from a grooved FOUP cassette. |

---

## 4. Visually Verified Spatial Hotspot Coordinates (All 5 `spatial_scene` Superthemes)

Every coordinate pair `(x, y)` below (0–100 percentage space, top-left origin) was plotted onto a 10% diagnostic grid over the exact final normalized `1024×768` PNG and visually verified via `read_file` so every marker sits directly on its physical landmark across desktop, tablet, and mobile:

| Supertheme & Final Image | Hotspot ID | Landmark Label | Verified `(x, y)` | Target Theme |
| :--- | :--- | :--- | :---: | :--- |
| **`sup_energy_power`**<br>`/illustrations/editorial/super_energy_power.png` | `hs_enp_solar`<br>`hs_enp_transmission`<br>`hs_enp_grid`<br>`hs_enp_wind` | Solar photovoltaic array<br>High-voltage pylon<br>Grid power transformer<br>Wind turbine & clean power | **`(28, 76)`**<br>**`(36, 36)`**<br>**`(66, 62)`**<br>**`(76, 24)`** *(hub bullseye!)* | `thm_solar_wind_equipment`<br>`thm_power_generation_utilities`<br>`thm_transformer_grid_bottlenecks`<br>`thm_renewable_power_developers` |
| **`sup_urbanisation`**<br>`/illustrations/sketch_super_urbanisation.png` | `hs_urb_apartments`<br>`hs_urb_cooling`<br>`hs_urb_metro`<br>`hs_urb_water`<br>`hs_urb_power` | Apartment towers<br>Rooftop AC chillers<br>Elevated metro rail<br>Water tower & treatment<br>Power substation & grid | **`(34, 31)`**<br>**`(38, 12)`**<br>**`(56, 44)`**<br>**`(29, 76)`**<br>**`(75, 56)`** | `thm_housing_development`<br>`thm_cooling_heat_resilience`<br>`thm_metro_urban_rail`<br>`thm_water_wastewater`<br>`thm_wiring_power_distribution` |
| **`sup_making_in_india`**<br>`/illustrations/editorial/super_making_in_india.png` | `hs_mii_robotics`<br>`hs_mii_precision`<br>`hs_mii_gantry`<br>`hs_mii_export` | Industrial robotic arm<br>Precision gears & metrology<br>Factory gantry & drives<br>Automated export assembly | **`(25, 53)`**<br>**`(54, 68)`**<br>**`(70, 36)`**<br>**`(72, 70)`** | `thm_robotics`<br>`thm_precision_engineering`<br>`thm_industrial_machinery_automation`<br>`thm_china_plus_one` |
| **`sup_mobility_trade`**<br>`/illustrations/editorial/super_mobility_trade.png` | `hs_mob_rail`<br>`hs_mob_ev`<br>`hs_mob_ports` | Electric passenger train<br>Electric vehicle<br>Port gantry & vessel | **`(42, 28)`**<br>**`(25, 71)`**<br>**`(77, 50)`** | `thm_railway_modernisation`<br>`thm_ev_components`<br>`thm_ports_maritime_shipping` |
| **`sup_digital_india`**<br>`/illustrations/editorial/super_digital_india.png` | `hs_dig_chips`<br>`hs_dig_fibre`<br>`hs_dig_dc` | Silicon semiconductor compute rack<br>Optical fibre cable trays<br>Data-centre server racks | **`(25, 47)`**<br>**`(52, 77)`**<br>**`(76, 54)`** | `thm_semiconductor_packaging_esdm`<br>`thm_urban_connectivity`<br>`thm_datacentre_cooling_power` |

---

## 5. Electricity Supply Chain & Visual Stories — Zero Consecutive Repetition

All 11 `visualStories` entries in `editorial-manifest.json` are programmatically verified to have **zero consecutive repeated illustrations** (`prev_img != img` across every ordered stage):

- **Power Grid Bottlenecks (`story_power_grid_chain` — 5/5 100% distinct):**
  - Primary Stage 1 (`grid_gen` — Power generation): `/illustrations/editorial/ed_power_generation_turbine.png`
  - Primary Stage 2 (`grid_lines` — High-voltage transmission): `/illustrations/editorial/ed_hv_transmission_corridor.png`
  - Primary Stage 3 (`grid_dist` — Distribution & end use): `/illustrations/editorial/ed_power_distribution_switchgear.png`
  - Support 1 (`grid_hv` — Transformers & switchgear): `/illustrations/sketch_grid_transformers.png`
  - Support 2 (`grid_raw` — Conductors & electrical metals): `/illustrations/sketch_steel_metals.png`

---

## 6. Final Programmatic Integrity Certification

- **50 / 50** original `apps/web/public/illustrations/sketch_*.png` files preserved untouched (`0` deleted, `0` overwritten).
- **22 / 22** new editorial plates in `apps/web/public/illustrations/editorial/` are **SHA-256 byte-identical** to `assets/illustrations/editorial/`, pure `#FFFFFF` (`borderNonWhitePixels = 0`), text-free, plinth-free, and visually approved via high-res `read_file`.
- **20 / 20** pixel-locked CAD cutaway assembly states cross-linked via `apps/web/public/illustrations/editorial/assemblies-editorial-manifest.json` (`@cad-lineart-artist`).
- **100% coverage** in `apps/web/public/illustrations/editorial-manifest.json`: `1` Hero + `12` Superthemes + `2` Collections + `90` business themes (`illustrationMode: "editorial"`) + `8` Economic Scenario themes (`illustrationMode: "editorial"`) + `8` Business Characteristic themes (`illustrationMode: "typography"`) + `2` Gold comparison plates + `6` Flagship company plates + `11` Visual Stories — **`0` broken file references, `0` `/illustrations/3d/` references, `0` consecutive story-stage duplicates**.

---

## 7. V5 White-First Editorial Plates (16/16 Approved) & 108-Plate Pure-`#FFFFFF` Perimeter Audit

With Lattice's V5 transition to a **Pure `#FFFFFF` White-First Canvas** (`#FFFFFF` primary, `#F8F9FA` secondary, `#F7F4EE` editorial highlight, `#E6E8EB` dividers), **16 brand-new Kevin Hulsey & *Manual of Section* technical ink plates** were normalized to `1024×768` pure `#FFFFFF`, SHA-256 mirrored to `assets/illustrations/editorial/`, visually verified at high resolution via `read_file`, and registered in `editorial-manifest.json` (`v5.0.0`).

### 7.1 Eight Economic Scenario Directory Plates (8/8)

| File (`editorial/`) | Scenario Theme | Fill (W×H) | Border / 8px Frame Non-White | Visual Verdict |
| :--- | :--- | :---: | :---: | :--- |
| `ed_scen_crude_falls.png` | `thm_falling_crude_oil` | `83.4% × 73.3%` | `0 / 0` | **APPROVED:** Isometric petroleum refinery columns, overhead pipe racks, flare stacks & domed crude tank farm. |
| `ed_scen_rates_high.png` | `thm_rates_remain_high` | `81.6% × 83.3%` | `0 / 0` | **APPROVED:** Classical Reserve-Bank stone colonnade with indigo ledger, brass balance scale & brass vernier caliper. |
| `ed_scen_rates_fall.png` | `thm_rates_fall` | `77.1% × 83.2%` | `0 / 0` | **APPROVED:** *Manual of Section* residential cutaway rising from an unrolled architectural floor-plan blueprint & brass compass. |
| `ed_scen_rupee_weakens.png` | `thm_rupee_weakens` | `83.4% × 79.3%` | `0 / 0` | **APPROVED:** Export container vessel berthed beneath steel port gantry crane with foreground brass compass & trade ledger. |
| `ed_scen_gold_prices.png` | `thm_gold_prices_change` | `56.9% × 83.2%` | `0 / 0` | **APPROVED:** Brass jeweller's analytical balance flanked by ornate Indian gold bangles/necklace, bullion bar & gram weights. |
| `ed_scen_trading_cools.png` | `thm_trading_activity_cools` | `78.3% × 83.3%` | `0 / 0` | **APPROVED:** Modern financial exchange tower paired with quiet empty trading desk, analog clock & order-depth screen. |
| `ed_scen_public_capex_slows.png` | `thm_public_investment_slows` | `83.5% × 79.8%` | `0 / 0` | **APPROVED:** Elevated concrete viaduct pier under construction with rebar cage, launching girder, stacked segments & tower crane. |
| `ed_scen_transition_watch.png` | `thm_disruption_ai_ev_digital` | `83.5% × 65.5%` | `0 / 0` | **APPROVED:** Kevin Hulsey cutaway coupling a sectioned internal-combustion engine across a shaft to a copper-wound EV traction motor & inverter. |

### 7.2 Two Gold Prices Change Interactive Comparison Plates (2/2)

| File (`editorial/`) | Role Side | Fill (W×H) | Border / 8px Frame Non-White | Visual Verdict |
| :--- | :--- | :---: | :---: | :--- |
| `ed_gold_lenders_vault.png` | `Gold-backed lenders` | `83.5% × 49.5%` | `0 / 0` | **APPROVED:** Indian gold bangles & filigree necklace on appraisal tray beside heavy bolted circular steel vault door. |
| `ed_gold_jewellers_scale.png` | `Jewellery retailers` | `80.2% × 83.2%` | `0 / 0` | **APPROVED:** Precision steel-and-brass jeweller's two-pan balance weighing Indian gold ornaments against calibrated brass gram weights. |

### 7.3 Six Flagship Company Editorial Plates (6/6)

| File (`editorial/`) | Company (`NSE`) | Fill (W×H) | Border / 8px Frame Non-White | Visual Verdict |
| :--- | :--- | :---: | :---: | :--- |
| `co_titan.png` | Titan Company (`TITAN`) | `83.5% × 51.3%` | `0 / 0` | **APPROVED:** Exploded mechanical watch movement beside brass jeweller's doublet loupe & faceted brilliant-cut diamond. |
| `co_bhel.png` | Bharat Heavy Electricals (`BHEL`) | `83.7% × 72.4%` | `0 / 0` | **APPROVED:** Heavy-engineering cutaway steam turbine with twin inlet valves coupled to copper-wound synchronous generator. |
| `co_sonacoms.png` | Sona BLW Precision Forgings (`SONACOMS`) | `83.4% × 59.1%` | `0 / 0` | **APPROVED:** Kevin Hulsey cutaway precision bevel differential assembly coupled via helical pinion shaft to EV traction motor. |
| `co_muthootfin.png` | Muthoot Finance (`MUTHOOTFIN`) | `83.5% × 63.5%` | `0 / 0` | **APPROVED:** Open circular steel vault door beside compartmented gold ornament custody trays, kasauti assay touchstone & brass loupe. |
| `co_indigo.png` | InterGlobe Aviation (`INDIGO`) | `83.5% × 59.4%` | `0 / 0` | **APPROVED:** Kevin Hulsey aerospace cutaway of narrowbody fuselage frame, wing box & high-bypass geared turbofan engine. |
| `co_asianpaint.png` | Asian Paints (`ASIANPAINT`) | `83.5% × 45.2%` | `0 / 0` | **APPROVED:** Automated paint tinting cylinders & cutaway emulsion mixers beside layered masonry, plaster & coating wall section. |

### 7.4 Complete 108-Plate White-First Pure-`#FFFFFF` Perimeter Certification
Programmatic pixel audit (`white_audit.swift`) verified across **all 108 raster plates** (`38` commissioned editorial plates + `20` CAD assemblies + `50` preserved `sketch_*.png`):
- **1px outer perimeter non-white pixels:** **`0`** across `108 / 108` plates.
- **8px outer frame non-white pixels:** **`0`** across `108 / 108` plates.
- **All four 24×24 corner patches:** exact **`RGB(255, 255, 255)`** across `108 / 108` plates.
- **Off-white background tint (`245–254`) check:** **`0` flagged** across all `88 / 88` editorial & preserved sketch plates (zero rectangular edge ghosts on `#FFFFFF` canvas).
- **SHA-256 mirror parity:** **`58 / 58`** PNGs in `apps/web/public/illustrations/editorial/` are byte-identical to `assets/illustrations/editorial/`.

---

## 8. V6 Surgical Interior/Exterior White-Ground Polish & 4 New `Explore visually` Hotspot Maps

### 8.1 Surgical Exterior Flood-Fill White-Ground Polish (Before → After Across All 108 Plates)
Live user review on pure `#FFFFFF` spotted subtle residual warm paper smudges/halos just inside the outer 8% margin (e.g., around the lower foundation wash of `ed_cinema_auditorium_section.png` and outer watercolor edges on `ed_scen_rupee_weakens.png` / `super_mobility_trade.png`, plus `248–254` off-white compression noise across legacy `sketch_*.png`).

We ran a **4-connected exterior BFS flood-fill polisher** (`polish_white_ground.swift`, barrier `luma < 228 || chroma > 26`, 2px smooth anti-aliased edge feathering, enclosed interior washes 100% protected, clean sRGB encoding) across all **88** editorial & preserved sketch plates (leaving `@cad-lineart-artist`'s 20 `asm_*.png` CAD assemblies intact since their outer background is already pure `#FFFFFF` and their `#C8C2B7` light strokes are intentional drafting lines):

| Plate Set | Files Audited | Exterior Far-Wash Before | Exterior Far-Wash After | Total Off-White Px Cleaned | Border 1px / 8px Non-White | Corner Min RGB | SHA-256 Mirror Parity |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Commissioned Editorial (`hero_`, `super_`, `ed_`, `co_`)** | 38 | `57,462 px` | **`0 px`** | `221,544 px` | `0 / 0` | `255` | `38/38` exact |
| **Preserved Original Sketches (`sketch_*.png`)** | 50 | `5,817 px` | **`0 px`** | `174,679 px` | `0 / 0` | `255` | — |
| **Blender CAD Assemblies (`asm_*.png`)** | 20 | `0` (verified) | **`0`** | — | `0 / 0` | `255` | `20/20` exact |
| **Total Visual System** | **108** | **`63,279 px`** | **`0 px`** | **`396,223 px`** | **`0 / 0`** | **`255`** | **`58/58` editorial** |

Key plates (`ed_cinema_auditorium_section.png`, `ed_hotel_courtyard_section.png`, `super_travel_leisure.png`, `ed_scen_rupee_weakens.png`, `super_mobility_trade.png`, `sketch_grid_transformers.png`) were composited borderlessly onto pure `#FFFFFF` and visually verified via high-resolution `read_file` with **zero visible rectangular edge or cream cast**.

### 8.2 Verified Clickable Hotspot Coordinates for 4 New `Explore visually` Domains (§9)
Every coordinate pair `(x, y)` (0–100 top-left CSS percentage space) was plotted on a 10% diagnostic grid over the exact `1024×768` plate and visually verified dead-center via high-resolution `read_file` (registered under `editorial-manifest.json → exploreVisuallyHotspots`):

| Theme & Canonical ID | Illustration (`1024×768`) | Part ID | Component Label | Verified `(x, y)` |
| :--- | :--- | :--- | :--- | :---: |
| **Aircraft & Aviation**<br>`thm_airlines_airports_travel` | `/illustrations/editorial/co_indigo.png` | `engine`<br>`airframe`<br>`fuselage`<br>`pylon_mro` | High-bypass turbofan engine<br>Swept wing & airframe structure<br>Pressurised fuselage & airline operations<br>Engine pylon, nacelle & MRO | **`(52, 62)`**<br>**`(64, 37)`**<br>**`(23, 35)`**<br>**`(52, 48)`** |
| **Power Transformers**<br>`thm_transformer_grid_bottlenecks` | `/illustrations/sketch_grid_transformers.png` | `bushings`<br>`core_tank`<br>`transmission_tower` | Porcelain high-voltage bushings & insulators<br>Transformer tank, core windings & switchgear<br>Transmission lattice tower & conductors | **`(31, 54)`**<br>**`(36, 86)`**<br>**`(63, 42)`** |
| **Semiconductor Fabrication**<br>`thm_semiconductor_packaging_esdm` | `/illustrations/editorial/ed_semiconductor_wafer_fab.png` | `wafer_handler`<br>`silicon_wafer`<br>`foup_cassette`<br>`cleanroom_utilities` | Wafer-handling robotic wrist & automation<br>Patterned 300mm silicon wafer & OSAT packaging<br>FOUP wafer cassette & carrier<br>Cleanroom enclosure & ultra-pure utilities | **`(24, 45)`**<br>**`(47, 61)`**<br>**`(69, 55)`**<br>**`(79, 36)`** |
| **Industrial Machinery**<br>`thm_industrial_machinery_automation` | `/illustrations/editorial/co_bhel.png` | `inlet_valves`<br>`turbine_rotor`<br>`turbine_casing`<br>`generator_stator` | High-pressure inlet valves & piping<br>Multi-stage steam turbine rotor<br>Heavy cast-steel casing & exhaust<br>Synchronous generator & copper stator | **`(22, 26)`**<br>**`(44, 48)`**<br>**`(43, 73)`**<br>**`(79, 36)`** |

---

## 9. V7 59-Plate Unique Encyclopaedia Art Pipeline & 118/118 CI Certification

### 9.1 Zero-Duplicate Atlas Mandate
Every live surface across the Lattice visual encyclopaedia now owns a strictly unique illustration file and unique SHA-256 content digest — enforced automatically in CI via `npm run verify:illustrations` (`scripts/verify-illustrations.mjs`) against `packages/ontology/data/illustration-registry.json`:
- **12 Superthemes** → 12 unique plates (`11` commissioned `super_*.png` + `1` preserved `sketch_super_urbanisation.png`).
- **90 Business Themes** → 90 unique plates (`52` newly commissioned v7 `ed_thm_*.png` + `38` previously distinct `sketch_*.png` / `ed_*.png` plates).
- **8 Economic Scenarios** → 8 unique v5 `ed_scen_*.png` plates.
- **8 Business Characteristics** → 8 unique plates (`7` newly commissioned v7 `ed_thm_*.png` plates + `1` preserved `sketch_negative_wc.png` for `thm_negative_working_capital`), retiring typography-only cards so every theme renders full editorial art.
- **Total Atlas Coverage:** **`118 / 118` unique illustrations** (`0` missing files, `0` duplicate paths, `0` duplicate SHA-256 hashes, `0` legacy `/illustrations/3d/` references).

### 9.2 Production Pipeline, Visual QA & Pure-`#FFFFFF` Certification (59/59)
All **59** bespoke Kevin Hulsey / *Manual of Section* technical ink plates (`ed_thm_*.png`) were generated across 17 sequential waves and put through the identical deterministic finishing pipeline:
1. **Normalize & Tight-Crop (`editorial_tool`):** `1024×768` sRGB PNG, exact 8% white margin (`~80–83.5%` primary-axis fill), strict removal of margins/framing.
2. **Surgical Exterior Flood-Fill White-Ground Polish (`polish_white_ground`):** 4-connected exterior BFS flood-fill (`luma < 228 || chroma > 26` barrier, 2px anti-aliased edge feathering) preserving 100% of enclosed interior washes while clamping all exterior off-white cast to exact `RGB(255, 255, 255)`.
3. **Byte-Identical Dual Mirror:** Every finished plate written to `apps/web/public/illustrations/editorial/` and mirrored byte-for-byte into `assets/illustrations/editorial/`.
4. **Full Contact-Sheet Visual Inspection:** All 59 plates visually inspected via `read_file` across 17 contact sheets (`sheet_batch01.png`–`sheet_batch17.png`) confirming accurate mechanical/architectural anatomy, pure `#FFFFFF` ground, zero text/labels, zero floating plinths, and zero toy/plastic rendering.

### 9.3 Complete V7 Plate Inventory & Pixel Audit Summary

| Plate Group | Count | Resolution | Primary-Axis Fill Range | Outer 1px / 8px Non-White | Corner Min RGB | `white_audit` Flagged | SHA-256 Mirror Parity |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **V7 New Business Activity Themes (`ed_thm_*.png`)** | 52 | `1024×768` | `80.0% – 83.5%` | `0 / 0` | `255` | `0` | `52/52` exact |
| **V7 New Business Characteristic Themes (`ed_thm_*.png`)** | 7 | `1024×768` | `83.1% – 83.5%` | `0 / 0` | `255` | `0` | `7/7` exact |
| **Prior Commissioned Editorial (`hero_`, `super_`, `ed_`, `co_`)** | 38 | `1536×864` / `1024×768` | `80.0% – 83.7%` | `0 / 0` | `255` | `0` | `38/38` exact |
| **Blender CAD Assemblies (`asm_*.png`)** | 20 | `1024×768` | verified | `0 / 0` | `255` | `0` | `20/20` exact |
| **Preserved Original Sketches (`sketch_*.png`)** | 50 | `1024×768` | verified | `0 / 0` | `255` | `0` | — |
| **Total Raster Encyclopaedia Library** | **167** | — | — | **`0 / 0`** | **`255`** | **`0`** | **`117/117` editorial** |

#### Complete 59-Plate V7 Catalogue (`apps/web/public/illustrations/editorial/`)
- **Business Activity Themes (52):** `ed_thm_agri_processing_staples.png`, `ed_thm_aluminium_copper_zinc.png`, `ed_thm_apparel_footwear_textiles.png`, `ed_thm_auto_parts_tyres_batteries.png`, `ed_thm_coal_mining_engineering.png`, `ed_thm_cooling_heat_resilience.png`, `ed_thm_credit_ratings_bond_markets.png`, `ed_thm_demat_securities_records.png`, `ed_thm_deposits_everyday_banking.png`, `ed_thm_diagnostic_test_kits.png`, `ed_thm_drug_outsourcing_cdmo_apis.png`, `ed_thm_education_stationery.png`, `ed_thm_engineering_rd_embedded_software.png`, `ed_thm_fertilisers_crop_protection.png`, `ed_thm_financial_software_infrastructure.png`, `ed_thm_fund_recordkeeping.png`, `ed_thm_gold_backed_lending.png`, `ed_thm_healthcare_enterprise_bpm.png`, `ed_thm_heavy_civil_epc_roads.png`, `ed_thm_holding_companies_investment_groups.png`, `ed_thm_home_appliances_electronics.png`, `ed_thm_home_loans.png`, `ed_thm_housing_aftercare.png`, `ed_thm_industrial_consumables_materials.png`, `ed_thm_industrial_gases_cryogenics.png`, `ed_thm_industrial_machinery_automation.png`, `ed_thm_infrastructure_power_finance.png`, `ed_thm_insurance_distribution.png`, `ed_thm_ipos_capital_raising.png`, `ed_thm_life_insurance_retirement.png`, `ed_thm_medical_devices_consumables.png`, `ed_thm_merchant_payments.png`, `ed_thm_microfinance_rural_credit.png`, `ed_thm_online_marketplaces_classifieds.png`, `ed_thm_packaged_foods_beverages.png`, `ed_thm_passenger_commercial_vehicles.png`, `ed_thm_personal_home_care.png`, `ed_thm_plumbing_sanitation.png`, `ed_thm_quick_commerce_food_delivery.png`, `ed_thm_rail_express_freight_distribution.png`, `ed_thm_reinsurance.png`, `ed_thm_renewable_power_developers.png`, `ed_thm_rental_offices_retail_space.png`, `ed_thm_sexual_reproductive_health.png`, `ed_thm_small_business_invoice_finance.png`, `ed_thm_spirits_beer_tobacco.png`, `ed_thm_stockbroking_margin_funding.png`, `ed_thm_supermarkets_modern_retail.png`, `ed_thm_two_wheelers_electric_mobility.png`, `ed_thm_vehicle_equipment_finance.png`, `ed_thm_waste_collection_recycling.png`, `ed_thm_wealth_management.png`.
- **Business Characteristic Themes (7 new + `sketch_negative_wc.png` = 8/8):** `ed_thm_customers_pay_first.png`, `ed_thm_export_receipts_natural_hedges.png`, `ed_thm_installed_base_spare_parts.png`, `ed_thm_net_cash_businesses.png`, `ed_thm_order_book_to_cash.png`, `ed_thm_pricing_power.png`, `ed_thm_recurring_renewal_revenue.png`.

### 9.4 CI & Manifest Sync Verification
- `apps/web/public/illustrations/editorial-manifest.json` updated to **`v7.0.0`** (1:1 synced with `packages/ontology/data/illustration-registry.json`).
- `npm run verify:illustrations` → **`PASSED (118/118 UNIQUE PASS)`**.




