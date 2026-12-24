# Lattice Complete Plain-English Theme Catalogue (NIFTY 500)

**As of:** 24 December 2026 · **Official Roster Snapshot:** 23 December 2026 (`ind_nifty500list.csv`, SHA-256 `6fe41733…e9b1`, **500 unique issuers**: 496 `EQ`, 3 `RR` Office REITs, 1 `BE`)
**Machine-Readable Source:** [`packages/ontology/data/theme-catalogue.json`](../../packages/ontology/data/theme-catalogue.json)

This catalogue defines **three visually and semantically distinct theme kinds** so readers can navigate India's NIFTY 500 from either a company name or an everyday economic question, without confusing real-economy business identity with accounting traits or conditional macro scenarios.

## 1. Executive Summary & Coverage Verification

| Dimension | Count | Governance Rule |
|---|---:|---|
| Plain-English Families | **18** | 16 real-economy families + 2 cross-industry lens families |
| **LIVE** Business Activity Themes (`What each business sells`) | **90** | Covers **500 / 500 (100%)** official NIFTY 500 issuers; zero generic placeholders |
| **LIVE** Financial Characteristic Themes (`How cash moves` · B-series) | **8** | Optional secondary collections; never satisfies primary coverage; excluded for financial institutions |
| **LIVE** Macro & Transition Scenarios (`What could change` · C-series + TW) | **8** | Optional conditional scenarios with explicit shock, path, horizon, counterforce & failure condition |
| **PENDING** Deferred Themes (12 B-ideas + 3 C-ideas) | **15** | Documented with multi-year rules & explicit deferral reasons until full XBRL/maturity parsing completes |
| **REJECTED** Anti-Pattern Ideas | **8** | Permanently excluded taxonomic conflations, misleading aliases & placeholder buckets |
| End-to-End Money-Flow & Urbanisation Journeys | **4** | SIP Flow, Equity Trade Flow, Home Mortgage Flow & Hyderabad Urbanisation Walkthrough |
| Internal Archetypes Covered | **16 / 16** | Exact token parity with `archetypes.json` preserved as internal organising layer |

### Three Distinct Theme Kinds

1. **`BUSINESS_ACTIVITY` — What each business sells:** Specific real-economy operating activities describing how companies earn revenue. Satisfies primary NIFTY 500 coverage (`500 / 500` official issuers mapped with zero `Miscellaneous`, `Others`, `Small-cap`, or raw copied NSE sector labels).
2. **`FINANCIAL_CHARACTERISTIC` — How cash moves (Financial Themes B):** Optional multi-year cross-industry accounting collections measured over 3 to 5 comparable consolidated fiscal years. Never satisfies primary business coverage and strictly excludes banks, NBFCs, housing finance companies, insurers, reinsurers, and stockbrokers from industrial working-capital and net-debt ratios.
3. **`MACRO_SCENARIO` — What could change (Financial Themes C & Transition Watch):** Optional conditional scenario collections detailing shock, transmission path, time horizon, counterforce, and failure condition. Never a price forecast.

### Curated Homepage & Across-Industries Discovery

- **Curated Homepage Lead Themes (7):** **Urbanisation** (`thm_urbanisation`), **Robotics** (`thm_robotics`), **The SIP Economy** (`thm_sip_economy`), **Power Grid Bottlenecks** (`thm_transformer_grid_bottlenecks`), **Semiconductor Packaging** (`thm_semiconductor_packaging_esdm`), **Railways & Metros** (`thm_railway_modernisation`), **Data-Centre Power & Cooling** (`thm_datacentre_cooling_power`)
- **Across Industries Discovery Strip (12):** **Customers Pay First**, **Negative Operating Working Capital**, **Pricing Power**, **Crude Falls**, **Rates Fall**, **Transition Watch**, **Gold-Backed Lending**, **Reinsurance**, **Railway Braking Systems**, **Water & Wastewater**, **Sexual & Reproductive Health**, **Diagnostic Test Kits**
- **Verified Discovery Prompts:**
  - *"Who earns a fee when you start a SIP?"* -> The SIP Economy, Fund Recordkeeping, Wealth Management
  - *"What happens to water after it leaves your apartment?"* -> Water & Wastewater, Plumbing & Sanitation, Urbanisation
  - *"Who supplies the brakes on a train?"* -> Railway Braking Systems, Railways & Metros
  - *"Which businesses collect cash before delivering?"* -> Customers Pay First, Negative Operating Working Capital
  - *"Who insures the insurer?"* -> Reinsurance, Health & Motor Insurance
  - *"What connects precision manufacturing and fuel cells?"* -> Precision Engineering, Data-Centre Power & Cooling

### Shortened Plain-English Renames & Mandatory Split (Legacy Launch Themes)

| Legacy Title / ID | New Plain-English Title | Canonical ID | Theme Kind |
|---|---|---|---|
| Robotics & Autonomous Systems (`thm_robotics`) | **Robotics** | `thm_robotics` | `BUSINESS_ACTIVITY` |
| Transformer Supply Constraints & Power Grid Bottlenecks (`thm_grid_transformers`) | **Power Grid Bottlenecks** | `thm_transformer_grid_bottlenecks` | `BUSINESS_ACTIVITY` |
| Semiconductor Packaging (OSAT) & ESDM (`thm_semiconductor_packaging_esdm`) | **Semiconductor Packaging** | `thm_semiconductor_packaging_esdm` | `BUSINESS_ACTIVITY` |
| EV Components, Drivetrains & Traction Motors (`thm_ev_components`) | **EV Components** | `thm_ev_components` | `BUSINESS_ACTIVITY` |
| Precision Engineering, Gears & Actuators (`thm_precision_engineering`) | **Precision Engineering** | `thm_precision_engineering` | `BUSINESS_ACTIVITY` |
| Data-Centre Power, Fuel Cells & Cooling (`thm_datacentre_power`) | **Data-Centre Power & Cooling** | `thm_datacentre_cooling_power` | `BUSINESS_ACTIVITY` |
| Rare-Earth-Free Motors & Supply-Chain Resilience (`thm_rare_earth_motors`) | **Rare-Earth-Free Motors** | `thm_rare_earth_critical_derisking` | `BUSINESS_ACTIVITY` |
| China+1 & Supply-Chain Diversification (`thm_china_plus_one`) | **Export Manufacturing & China+1** | `thm_china_plus_one` | `BUSINESS_ACTIVITY` |
| Railway Modernisation, Metros & Freight (`thm_railway_modernisation`) | **Railways & Metros** | `thm_railway_modernisation` | `BUSINESS_ACTIVITY` |
| Falling Crude Oil Beneficiaries (`thm_falling_crude_oil`) | **Crude Falls** | `thm_falling_crude_oil` | `MACRO_SCENARIO` (C06) |
| Transition Watch: Exposed to AI, EVs & Digital (`thm_disruption_ai_ev_digital`) | **Transition Watch** | `thm_disruption_ai_ev_digital` | `MACRO_SCENARIO` (TW) |
| Negative Working Capital & Pricing Power (`thm_negative_wc_pricing_power` — **DEPRECATED & SPLIT**) | **Negative Operating Working Capital + Pricing Power (+ Customers Pay First)** | `thm_negative_operating_wc` + `thm_pricing_power` | `FINANCIAL_CHARACTERISTIC` (B03 & B12) |

## 2. Live Published Themes by Family

### 1. Growing Cities (`fam_growing_cities` · `BUSINESS_ACTIVITY` · 12 LIVE)

> **Discovery question:** What has to be built, financed and maintained when a city grows?

Housing, building materials, plumbing, wiring, water, urban rail, cooling, recycling, broadband, commercial rentals, and post-handover home aftercare.

#### Urbanisation (`thm_urbanisation` · `U00` · Parent of 12 subthemes)
- **Question:** What has to be built, financed and maintained when a city grows?
- **One-line thesis:** Follow a new neighbourhood from its first home loan to the water, power and transport it needs.
- **Inclusion rule:** Companies directly financing, developing, equipping, connecting, or maintaining urban housing, municipal utilities, urban transit, or city commercial spaces, linked through the 12 navigable Urbanisation subthemes.
- **Exclusion rule:** Exclude automatic tagging of every cement, steel, bank, or logistics stock without verified urban housing, municipal, or city-infrastructure activity. Do not claim a company supplied a specific city project without direct contract proof.
- **Evidence required:** Project disclosures, mortgage books, municipal water or metro contracts, building-material end-market splits, fixed broadband subscribers, or recurring city rental area; state explicitly when urban revenue share is undisclosed.
- **Related themes:** `thm_home_loans`, `thm_housing_development`, `thm_water_wastewater`, `thm_metro_urban_rail`, `thm_wiring_power_distribution`, `thm_cooling_heat_resilience`
- **Navigable subthemes (12):** Home Loans (`thm_home_loans`), Housing Development (`thm_housing_development`), Building Materials (`thm_building_materials`), Plumbing & Sanitation (`thm_plumbing_sanitation`), Wiring & Power Distribution (`thm_wiring_power_distribution`), Water & Wastewater (`thm_water_wastewater`), Metro & Urban Rail (`thm_metro_urban_rail`), Cooling & Heat Resilience (`thm_cooling_heat_resilience`), Waste Collection & Recycling (`thm_waste_collection_recycling`), Urban Connectivity (`thm_urban_connectivity`), Rental Offices & Retail Space (`thm_rental_offices_retail_space`), Housing Aftercare (`thm_housing_aftercare`)
- **Verified Dec 2026 NIFTY 500 candidate leads (17):** `DLF`, `GODREJPROP`, `LODHA`, `PRESTIGE`, `BRIGADE`, `OBEROIRLTY`, `SOBHA`, `SIGNATURE`, `ABREL`, `PHOENIXLTD`, `BAGMANE`, `BIRET`, `EMBASSY`, `POLYCAB`, `KEI`, `RRKABEL`, `HUDCO`

#### Housing Development (`thm_housing_development` · `U02` · Child of `thm_urbanisation`)
- **Question:** Who acquires urban land, builds apartments and delivers finished homes to households?
- **One-line thesis:** Organised residential property developers launching, constructing and handing over urban housing projects across Indian cities.
- **Inclusion rule:** Listed real estate developers with disclosed residential project pipelines, RERA-registered launches, pre-sales bookings, and unit handovers separated from commercial lease rentals.
- **Exclusion rule:** Exclude pure commercial office REITs, pure mall landlords, and cement or steel suppliers that do not develop housing projects.
- **Evidence required:** Annual report or quarterly operations disclosures showing residential pre-sales, area sold, collections, and completed handovers separately from rental income.
- **Related themes:** `thm_urbanisation`, `thm_home_loans`, `thm_building_materials`, `thm_rental_offices_retail_space`, `thm_rates_remain_high`
- **Verified Dec 2026 NIFTY 500 candidate leads (11):** `DLF`, `GODREJPROP`, `LODHA`, `OBEROIRLTY`, `PRESTIGE`, `BRIGADE`, `SOBHA`, `SIGNATURE`, `ABREL`, `ANANTRAJ`, `NBCC`

#### Building Materials (`thm_building_materials` · `U03` · Child of `thm_urbanisation`)
- **Question:** What structural materials go into concrete frames, walls, floors and finishes?
- **One-line thesis:** Cement producers, ceramic tile makers, structural steel tube manufacturers, architectural glass and construction adhesives supplying building structures.
- **Inclusion rule:** Manufacturers supplying structural cement, ready-mix concrete, structural hollow sections, ceramic tiles, architectural glass, or tile and wood adhesives to construction end markets.
- **Exclusion rule:** Exclude generic steel or mining companies unless structural construction products are disclosed; do not assume 100% urban share where rural or infrastructure cement demand is blended.
- **Evidence required:** Segment product volumes, dealer network disclosures, and construction end-market revenue splits from annual reports and investor updates.
- **Related themes:** `thm_urbanisation`, `thm_housing_development`, `thm_plumbing_sanitation`, `thm_housing_aftercare`, `thm_heavy_civil_epc_roads`
- **Verified Dec 2026 NIFTY 500 candidate leads (19):** `ULTRACEMCO`, `AMBUJACEM`, `ACC`, `SHREECEM`, `DALBHARAT`, `JKCEMENT`, `JSWCEMENT`, `RAMCOCEM`, `NUVOCO`, `INDIACEM`, `GRASIM`, `KAJARIACER`, `APLAPOLLO`, `PIDILITIND`, `ASTRAL`, `SUPREMEIND`, `ASAHIINDIA`, `ASIANPAINT`, `BERGEPAINT`

#### Plumbing & Sanitation (`thm_plumbing_sanitation` · `U04` · Child of `thm_urbanisation`)
- **Question:** Which pipes, fittings and bathware bring clean water into each flat and drain waste safely?
- **One-line thesis:** Makers of CPVC and UPVC plumbing pipes, drainage fittings, water tanks and sanitaryware installed inside residential and commercial buildings.
- **Inclusion rule:** Manufacturers disclosing building plumbing pipe systems, sanitaryware, faucets, or drainage fittings separately from purely agricultural irrigation PVC pipes.
- **Exclusion rule:** Exclude large-diameter municipal ductile-iron mains (covered in Water & Wastewater) and pure farm irrigation pipe vendors without building plumbing lines.
- **Evidence required:** Product-mix disclosures separating plumbing and building pipes or bathware from agricultural irrigation and industrial piping.
- **Related themes:** `thm_urbanisation`, `thm_building_materials`, `thm_water_wastewater`, `thm_housing_development`
- **Verified Dec 2026 NIFTY 500 candidate leads (3):** `ASTRAL`, `SUPREMEIND`, `KAJARIACER`

#### Wiring & Power Distribution (`thm_wiring_power_distribution` · `U05` · Child of `thm_urbanisation`)
- **Question:** Who connects an apartment block or office tower safely to electrical power?
- **One-line thesis:** Manufacturers of flame-retardant housing wires, power cables, circuit breakers, distribution boards and building switchgear.
- **Inclusion rule:** Companies manufacturing and distributing house wires, low- and medium-voltage power cables, miniature circuit breakers, switches, or building distribution switchgear.
- **Exclusion rule:** Exclude high-voltage 765kV grid transmission EPCs and generation utilities unless building-level cable or switchgear lines are separately disclosed.
- **Evidence required:** Audited segment tables for wires, cables, switchgear, or electrical consumer durables in annual reports.
- **Related themes:** `thm_urbanisation`, `thm_transformer_grid_bottlenecks`, `thm_housing_development`, `thm_home_appliances_electronics`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `POLYCAB`, `HAVELLS`, `KEI`, `RRKABEL`, `FINCABLES`, `CROMPTON`, `SCHNEIDER`, `APARINDS`

#### Water & Wastewater (`thm_water_wastewater` · `U06` · Child of `thm_urbanisation`)
- **Question:** Where does city drinking water come from, and what happens after it leaves an apartment?
- **One-line thesis:** Engineering firms, pipeline suppliers and pump makers building water treatment, sewage recycling, desalination and urban supply networks.
- **Inclusion rule:** Companies disclosing municipal or industrial water treatment plants, zero-liquid-discharge systems, water-supply EPC contracts, ductile-iron water pipes, or municipal water pumps.
- **Exclusion rule:** Exclude household water purifier appliances alone and distinguish municipal city contracts from purely industrial factory effluent contracts.
- **Evidence required:** Order-book disclosures, water-division revenue, treatment capacity (MLD), and municipal or Jal Jeevan EPC contracts in filings.
- **Related themes:** `thm_urbanisation`, `thm_plumbing_sanitation`, `thm_waste_collection_recycling`, `thm_heavy_civil_epc_roads`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `THERMAX`, `LT`, `NCC`, `KPIL`, `KSB`, `KIRLOSBROS`, `JINDALSAW`, `WELCORP`
- **Out-of-index roster note:** VA Tech Wabag (WABAG) is a canonical pure-play municipal water and desalination specialist referenced in Part III research, but is outside the official Dec 23, 2026 NIFTY 500 snapshot.

#### Metro & Urban Rail (`thm_metro_urban_rail` · `U07` · Child of `thm_urbanisation`)
- **Question:** Who builds elevated viaducts, underground tunnels, metro trainsets and urban rail signalling?
- **One-line thesis:** Civil contractors, metro coach builders and rail electrification and signalling vendors delivering urban rapid-transit corridors.
- **Inclusion rule:** Companies disclosing active metro rail rolling-stock orders, urban underground tunnelling or viaduct EPC packages, metro traction electrification, or urban rail signalling.
- **Exclusion rule:** Exclude inter-city freight wagon builders without metro contracts and distinguish civil construction scope from trainset manufacturing.
- **Evidence required:** Named metro-rail contract awards (e.g., Delhi, Mumbai, Bengaluru, Chennai, Hyderabad, Pune metros), contract stage, and segment disclosures.
- **Related themes:** `thm_urbanisation`, `thm_railway_modernisation`, `thm_heavy_civil_epc_roads`, `thm_railway_braking_systems`
- **Verified Dec 2026 NIFTY 500 candidate leads (10):** `LT`, `TITAGARH`, `BEML`, `AFCONS`, `CEMPRO`, `RVNL`, `IRCON`, `SIEMENS`, `KEC`, `NCC`

#### Cooling & Heat Resilience (`thm_cooling_heat_resilience` · `U08` · Child of `thm_urbanisation`)
- **Question:** Who cools apartments, offices and malls as Indian cities face longer, hotter summers?
- **One-line thesis:** Room air-conditioner brands, commercial chiller manufacturers and contract cooling-component makers meeting rising urban indoor cooling demand.
- **Inclusion rule:** Manufacturers or brands of residential air conditioners, commercial HVAC chillers, cooling compressors, heat exchangers, or contract AC assemblies.
- **Exclusion rule:** Exclude companies mentioning summer heatwaves only as a weather disruption to outdoor operations; distinguish residential ACs from commercial chiller projects.
- **Evidence required:** Segment disclosures separating room air conditioners, unitary cooling products, commercial HVAC orders, or AC contract-manufacturing volumes.
- **Related themes:** `thm_urbanisation`, `thm_datacentre_cooling_power`, `thm_home_appliances_electronics`, `thm_housing_aftercare`, `thm_power_generation_utilities`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `BLUESTARCO`, `VOLTAS`, `AMBER`, `PGEL`, `LGEINDIA`, `WHIRLPOOL`, `HAVELLS`, `CROMPTON`

#### Waste Collection & Recycling (`thm_waste_collection_recycling` · `U09` · Child of `thm_urbanisation`)
- **Question:** Who collects scrap, recovers usable metals and plastics, and treats growing urban waste streams?
- **One-line thesis:** Secondary metal and plastic recyclers and waste-to-energy engineering firms turning industrial and urban scrap back into usable feedstocks.
- **Inclusion rule:** Companies earning commercial revenue from scrap collection, battery or non-ferrous metal recycling, plastic recycling, or municipal waste-to-energy treatment facilities.
- **Exclusion rule:** Exclude routine internal factory scrap disposal or CSR cleanliness drives without disclosed commercial recycling or concession revenue.
- **Evidence required:** Disclosed recycling tonnage, feedstock sourcing, secondary-metal or plastic sales revenue, or municipal waste concession contracts.
- **Related themes:** `thm_urbanisation`, `thm_water_wastewater`, `thm_aluminium_copper_zinc`, `thm_auto_parts_tyres_batteries`
- **Verified Dec 2026 NIFTY 500 candidate leads (3):** `GRAVITA`, `JAINREC`, `THERMAX`

#### Urban Connectivity (`thm_urban_connectivity` · `U10` · Child of `thm_urbanisation`)
- **Question:** Who delivers last-mile home broadband, mobile data, cell towers and optical fibre across cities?
- **One-line thesis:** Telecom operators, passive tower landlords, optical-fibre manufacturers and network equipment suppliers wiring homes and businesses for high-speed data.
- **Inclusion rule:** Licensed telecom service providers, tower infrastructure owners, optical-fibre cable makers, and telecom access/routing equipment suppliers.
- **Exclusion rule:** Exclude IT software outsourcing firms and general consumer internet apps that ride on third-party telecom networks without building or operating network infrastructure.
- **Evidence required:** Fixed broadband and wireless subscriber metrics, tower tenancy counts, optical-fibre cable volumes, or telecom equipment order books.
- **Related themes:** `thm_urbanisation`, `thm_datacentre_cooling_power`, `thm_online_marketplaces_classifieds`, `thm_wiring_power_distribution`
- **Verified Dec 2026 NIFTY 500 candidate leads (13):** `BHARTIARTL`, `BHARTIHEXA`, `IDEA`, `INDUSTOWER`, `RAILTEL`, `TATACOMM`, `TTML`, `STLTECH`, `HFCL`, `TEJASNET`, `ITI`, `FINCABLES`, `RELIANCE`

#### Rental Offices & Retail Space (`thm_rental_offices_retail_space` · `U11` · Child of `thm_urbanisation`)
- **Question:** Who owns Grade-A office parks and urban shopping malls earning recurring tenant rent?
- **One-line thesis:** Listed office REITs, business-park owners and shopping-mall landlords collecting recurring lease income from corporate and retail tenants.
- **Inclusion rule:** REITs and listed real estate landlords disclosing leasable commercial office or retail mall area, occupancy rates, and recurring lease rental income separately from residential unit sales.
- **Exclusion rule:** Exclude pure build-and-handover residential developers with negligible standing annuity portfolios; clearly state ownership perimeter when rentals sit in a joint venture.
- **Evidence required:** Leased area (million sq. ft.), committed occupancy, net operating income (NOI), and lease-rental segment revenue in quarterly filings.
- **Related themes:** `thm_urbanisation`, `thm_housing_development`, `thm_supermarkets_modern_retail`, `thm_recurring_renewal_revenue`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `BAGMANE`, `BIRET`, `EMBASSY`, `PHOENIXLTD`, `DLF`, `PRESTIGE`, `BRIGADE`, `OBEROIRLTY`, `ANANTRAJ`

#### Housing Aftercare (`thm_housing_aftercare` · `U12` · Child of `thm_urbanisation`)
- **Question:** Who earns recurring revenue years after keys are handed over to a homeowner?
- **One-line thesis:** Decorative paint brands, waterproofing and repair adhesives, home-services platforms and appliance maintenance networks serving occupied homes.
- **Inclusion rule:** Businesses earning meaningful recurring demand from home repainting, waterproofing repairs, home-maintenance services, or post-warranty appliance servicing and spares.
- **Exclusion rule:** Exclude one-time structural cement and primary developer land sales; clearly separate replacement/repainting demand from new-build installation.
- **Evidence required:** Annual report disclosures on repainting share, waterproofing/repair solutions, home-services gross transaction value, or aftermarket service revenue.
- **Related themes:** `thm_urbanisation`, `thm_building_materials`, `thm_cooling_heat_resilience`, `thm_installed_base_spare_parts`, `thm_falling_crude_oil`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `ASIANPAINT`, `BERGEPAINT`, `GRASIM`, `PIDILITIND`, `URBANCO`, `HAVELLS`, `BLUESTARCO`, `VOLTAS`, `WHIRLPOOL`

### 2. Savings, Markets & Wealth (`fam_markets_savings` · `BUSINESS_ACTIVITY` · 8 LIVE)

> **Discovery question:** When a household starts a SIP or trades a share, who earns each fee?

Mutual fund managers, registrars, wealth advisers, stockbrokers, exchanges, depositories, IPO arrangers, and credit rating agencies.

#### The SIP Economy (`thm_sip_economy` · `A01`)
- **Question:** When a household invests Rs 5,000 monthly into a mutual fund, who manages the money?
- **One-line thesis:** Asset management companies earning recurring management fees on household systematic investment plans, equity funds and debt schemes.
- **Inclusion rule:** SEBI-registered asset management companies managing mutual funds, ETFs, and pooled investment schemes where investment-management fees are the core operating revenue.
- **Exclusion rule:** Exclude mutual-fund registrars (Fund Recordkeeping), stockbrokers who only distribute third-party funds without an AMC, and banks where AMC fees are consolidated inside a giant lending balance sheet unless disclosed.
- **Evidence required:** Disclosed quarterly average AUM, equity vs debt mix, monthly SIP book, net inflows, and management-fee yield (bps) from filings.
- **Related themes:** `thm_fund_recordkeeping`, `thm_wealth_management`, `thm_stockbroking_margin_funding`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `HDFCAMC`, `NAM-INDIA`, `UTIAMC`, `ABSLAMC`, `ICICIAMC`, `GROWW`

#### Fund Recordkeeping (`thm_fund_recordkeeping` · `A02`)
- **Question:** Who processes every mutual-fund purchase, redemption, KYC check and investor statement?
- **One-line thesis:** SEBI-licensed registrar and transfer agents running the back-office accounting, folio records and transaction plumbing for Indian mutual funds and issuers.
- **Inclusion rule:** Registrar and transfer agents (RTAs) earning asset-tiered servicing fees and transaction processing fees from mutual funds, AIFs, and corporate share registries.
- **Exclusion rule:** Exclude asset managers who invest the money (The SIP Economy) and securities depositories that maintain demat ownership (Demat & Securities Records).
- **Evidence required:** Disclosed AAUM serviced, active investor folios, transaction counts, and asset-based vs non-asset-based servicing revenue breakdown.
- **Related themes:** `thm_sip_economy`, `thm_demat_securities_records`, `thm_ipos_capital_raising`, `thm_financial_software_infrastructure`
- **Verified Dec 2026 NIFTY 500 candidate leads (2):** `CAMS`, `KFINTECH`

#### Wealth Management (`thm_wealth_management` · `A03`)
- **Question:** Who advises affluent families and earns recurring fees on managed client portfolios?
- **One-line thesis:** Private wealth and portfolio advisory firms earning recurring trail commissions, advisory mandates and asset-servicing fees on high-net-worth client assets.
- **Inclusion rule:** Listed wealth managers disclosing active client assets under advice or management, recurring ARR vs transactional fee split, and private-client relationship teams.
- **Exclusion rule:** Exclude pure discount retail brokers with zero wealth-advisory revenue and mutual fund AMCs that manufacture products rather than advising end families.
- **Evidence required:** Disclosed fee-bearing wealth AUM/AUA, annual recurring revenue (ARR) retention, net new flows, and product distribution commissions.
- **Related themes:** `thm_sip_economy`, `thm_stockbroking_margin_funding`, `thm_ipos_capital_raising`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `360ONE`, `NUVAMA`, `ANANDRATHI`, `MOTILALOFS`, `JMFINANCIL`, `CHOICEIN`, `KOTAKBANK`

#### Stockbroking & Margin Funding (`thm_stockbroking_margin_funding` · `A04`)
- **Question:** Who earns a fee when an investor places an order or borrows margin to finance a trade?
- **One-line thesis:** Retail and institutional stockbrokers earning order brokerage, distribution fees and interest income on client margin trading facilities.
- **Inclusion rule:** SEBI-registered stockbrokers disclosing active trading clients, cash and derivatives order counts, brokerage revenue, and margin-funding loan books.
- **Exclusion rule:** Exclude exchanges and depositories that operate market venues or custody records rather than facing retail order flow directly.
- **Evidence required:** Disclosed brokerage vs net interest income on margin funding, funded MTF book size, client funding losses, and active client metrics.
- **Related themes:** `thm_exchanges_clearing`, `thm_demat_securities_records`, `thm_wealth_management`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (5):** `ANGELONE`, `GROWW`, `MOTILALOFS`, `NUVAMA`, `CHOICEIN`

#### Exchanges & Clearing (`thm_exchanges_clearing` · `A05`)
- **Question:** Who runs the regulated trading venue and clears counterparty obligations after every trade?
- **One-line thesis:** Regulated equity, derivatives, commodity and electricity exchanges operating order-matching engines and clearing corporations.
- **Inclusion rule:** Recognised securities, commodity, or power exchanges earning transaction turnover charges, clearing fees, listing fees, and market-data licences.
- **Exclusion rule:** Exclude retail stockbrokers, asset managers, and unlisted exchanges; clearly check subsidiary ownership of clearing corporations.
- **Evidence required:** Disclosed cash, derivatives, commodity, or electricity traded volumes, transaction fee schedules, listing fees, and clearing subsidiary disclosures.
- **Related themes:** `thm_stockbroking_margin_funding`, `thm_demat_securities_records`, `thm_ipos_capital_raising`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (3):** `BSE`, `MCX`, `IEX`

#### Demat & Securities Records (`thm_demat_securities_records` · `A06`)
- **Question:** Who maintains the legal electronic ownership record of shares after a trade settles?
- **One-line thesis:** Central securities depositories recording dematerialised share ownership and earning both recurring annual issuer fees and transaction charges.
- **Inclusion rule:** SEBI-licensed central securities depositories maintaining demat accounts, corporate-action records, and e-voting infrastructure.
- **Exclusion rule:** Exclude stockbrokers who act as depository participants (DPs) and mutual-fund registrars (Fund Recordkeeping).
- **Evidence required:** Disclosed revenue split separating recurring annual issuer charges from market-linked transaction, pledge, and IPO corporate-action charges.
- **Related themes:** `thm_exchanges_clearing`, `thm_stockbroking_margin_funding`, `thm_fund_recordkeeping`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `CDSL`
- **Out-of-index roster note:** National Securities Depository Ltd. (NSDL) is the second Indian central depository referenced in Part III research, but is outside the official Dec 23, 2026 NIFTY 500 snapshot.

#### IPOs & Capital Raising (`thm_ipos_capital_raising` · `A07`)
- **Question:** Who earns advisory, underwriting, listing and allotment fees when a company goes public?
- **One-line thesis:** Investment banks, IPO registrars and listing exchanges earning fee income when Indian companies raise equity or debt in primary capital markets.
- **Inclusion rule:** Listed financial firms disclosing investment banking mandates, completed equity/debt capital-market deals, IPO registrar allotments, or primary-market listing fees.
- **Exclusion rule:** Exclude operating companies merely issuing their own shares in an IPO — arranging or processing the issuance earns inclusion, not being the issuer.
- **Evidence required:** Disclosed investment-banking fee income, completed IPO/QIP/M&A deal tables, IPO allotment volume, or exchange listing-fee revenue.
- **Related themes:** `thm_exchanges_clearing`, `thm_fund_recordkeeping`, `thm_wealth_management`, `thm_trading_activity_cools`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `JMFINANCIL`, `NUVAMA`, `MOTILALOFS`, `KFINTECH`, `BSE`, `CHOICEIN`

#### Credit Ratings & Bond Markets (`thm_credit_ratings_bond_markets` · `A08`)
- **Question:** Who gets paid to assess a borrower's creditworthiness before bonds or bank loans are priced?
- **One-line thesis:** SEBI-registered credit rating and financial-research agencies earning initial rating fees, annual surveillance income and analytics subscriptions.
- **Inclusion rule:** Regulated credit rating agencies disclosing domestic debt/bank-loan rating fees and surveillance revenue, explicitly separated from global research and analytics segments.
- **Exclusion rule:** Exclude lenders evaluating their own internal credit risk or stockbrokers publishing retail equity notes.
- **Evidence required:** Segment reporting separating credit-rating fee and surveillance revenue from research, risk-analytics, and index-licensing businesses.
- **Related themes:** `thm_ipos_capital_raising`, `thm_infrastructure_power_finance`, `thm_rates_remain_high`, `thm_credit_spreads_widen`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `CRISIL`
- **Out-of-index roster note:** ICRA and CARE Ratings are domestic credit rating peers referenced in research, but are outside the official Dec 23, 2026 NIFTY 500 snapshot.

### 3. Banking, Payments & Credit (`fam_banking_lending` · `BUSINESS_ACTIVITY` · 9 LIVE)

> **Discovery question:** How do deposits, cards, QR payments and loans fund homes, vehicles and infrastructure?

Retail and corporate deposit banks, payment terminals, credit cards, mortgages, vehicle finance, gold-backed lenders, MSME finance, microfinance, and project lenders.

#### Merchant Payments (`thm_merchant_payments` · `A09`)
- **Question:** Where is the actual fee when a shopper scans a QR code or taps a card at a store?
- **One-line thesis:** Payment processors and point-of-sale terminal networks earning device rentals, gateway processing fees and merchant software subscriptions.
- **Inclusion rule:** Companies earning documented merchant-side monetisation through POS terminal rentals, soundbox subscriptions, card/EMI processing MDR, or payment-gateway software fees.
- **Exclusion rule:** Exclude companies citing raw zero-MDR UPI transaction value as revenue without a separately documented fee or subscription monetisation channel.
- **Evidence required:** Disclosed merchant device base, subscription revenue per device, payment processing margin (bps), and merchant software fees in quarterly filings.
- **Related themes:** `thm_cards_consumer_credit`, `thm_financial_software_infrastructure`, `thm_deposits_everyday_banking`, `thm_supermarkets_modern_retail`
- **Verified Dec 2026 NIFTY 500 candidate leads (2):** `PAYTM`, `PINELABS`

#### Cards & Consumer Credit (`thm_cards_consumer_credit` · `A10`)
- **Question:** Who earns interchange and finance charges — and bears default risk — when households spend on credit?
- **One-line thesis:** Credit-card issuers and consumer-durable lenders funding retail purchases through revolving card balances, point-of-sale EMIs and personal loans.
- **Inclusion rule:** Card issuers and retail NBFCs or banks disclosing cards in force, card spends, revolving receivables, consumer-durable EMI books, and unsecured credit costs.
- **Exclusion rule:** Exclude pure payment-gateway hardware providers that take no household credit risk on their own balance sheet.
- **Evidence required:** Disclosed retail card spends, revolving credit receivables, interchange and late-fee income, cost of funds, and credit-loss provisions.
- **Related themes:** `thm_merchant_payments`, `thm_deposits_everyday_banking`, `thm_small_business_invoice_finance`, `thm_household_credit_stress`, `thm_rates_remain_high`
- **Verified Dec 2026 NIFTY 500 candidate leads (12):** `SBICARD`, `BAJFINANCE`, `POONAWALLA`, `HDBFS`, `TATACAP`, `LTF`, `HDFCBANK`, `ICICIBANK`, `AXISBANK`, `SBIN`, `IDFCFIRSTB`, `RBLBANK`

#### Home Loans (`thm_home_loans` · `A11` · Child of `thm_urbanisation`)
- **Question:** How is a family home financed over fifteen to twenty-five years?
- **One-line thesis:** Specialist housing finance companies and retail mortgage banks extending long-term residential loans funded by deposits, bonds and NHB refinance.
- **Inclusion rule:** Housing finance companies (HFCs), diversified NBFCs, and banks disclosing individual retail home-loan portfolios separately from wholesale builder or developer loans.
- **Exclusion rule:** Exclude pure developer-finance lenders without meaningful individual homebuyer mortgage books; keep funding-source differences (deposits vs wholesale borrowing) explicit.
- **Evidence required:** Individual home-loan AUM share, loan-to-value ratios, interest spread, floating-rate reset structure, and stage-3 housing delinquencies.
- **Related themes:** `thm_urbanisation`, `thm_housing_development`, `thm_deposits_everyday_banking`, `thm_rates_fall`, `thm_rates_remain_high`
- **Verified Dec 2026 NIFTY 500 candidate leads (23):** `LICHSGFIN`, `BAJAJHFL`, `PNBHOUSING`, `AADHARHFC`, `AAVAS`, `APTUS`, `CANFINHOME`, `HOMEFIRST`, `SAMMAANCAP`, `PIRAMALFIN`, `HDFCBANK`, `ICICIBANK`, `SBIN`, `KOTAKBANK`, `AXISBANK`, `BANKBARODA`, `PNB`, `CANBK`, `BAJFINANCE`, `TATACAP`, `CHOLAFIN`, `IIFL`, `CGCL`

#### Vehicle & Equipment Finance (`thm_vehicle_equipment_finance` · `A12`)
- **Question:** Who finances a commercial truck, tractor, excavator or pre-owned vehicle?
- **One-line thesis:** Asset-backed NBFCs and banks lending against new and used commercial vehicles, tractors, cars, two-wheelers and construction equipment.
- **Inclusion rule:** Lenders disclosing vehicle, tractor, or construction-equipment loan books, asset-age mix (new vs pre-owned), yields, and repossession/recovery performance.
- **Exclusion rule:** Exclude vehicle OEMs unless financing sits in a material disclosed consolidated subsidiary; keep separate from unsecured consumer credit.
- **Evidence required:** Disclosed vehicle-class loan AUM (CV, PV, 2W, tractor, construction equipment), gross stage-3 ratios, and net interest margin in quarterly decks.
- **Related themes:** `thm_passenger_commercial_vehicles`, `thm_two_wheelers_electric_mobility`, `thm_tractors_farm_machinery`, `thm_rates_fall`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `SHRIRAMFIN`, `CHOLAFIN`, `M&MFIN`, `SUNDARMFIN`, `HDBFS`, `LTF`, `INDUSINDBK`, `AUBANK`

#### Gold-Backed Lending (`thm_gold_backed_lending` · `A13`)
- **Question:** What happens when household gold jewellery becomes short-duration loan collateral?
- **One-line thesis:** Specialist gold-loan NBFCs and banks advancing quick collateralised loans against pledged household gold ornaments.
- **Inclusion rule:** NBFCs and banks with disclosed standalone or segment gold-loan portfolios backed by physical household gold jewellery collateral.
- **Exclusion rule:** Strictly exclude jewellery retailers, watchmakers, and diamond certifiers (covered in Jewellery, Watches & Gem Grading).
- **Evidence required:** Disclosed gold-loan AUM, tonnage pledged, average loan-to-value (LTV), collateral auction disclosures, and borrowing costs.
- **Related themes:** `thm_gold_prices_change`, `thm_small_business_invoice_finance`, `thm_deposits_everyday_banking`, `thm_jewellery_watches_grading`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `MUTHOOTFIN`, `MANAPPURAM`, `IIFL`, `CGCL`, `FEDERALBNK`, `CUB`, `KARURVYSYA`

#### Small-Business & Invoice Finance (`thm_small_business_invoice_finance` · `A14`)
- **Question:** Who funds small shopkeepers and factories during the wait between delivery and payment?
- **One-line thesis:** Small-business NBFCs and commercial banks extending loan-against-property, working-capital lines, SME loans and trade receivables finance.
- **Inclusion rule:** NBFCs and banks disclosing dedicated MSME, small-business loan-against-property (LAP), supply-chain, or trade-invoice discounting portfolios.
- **Exclusion rule:** Exclude pure corporate project-finance lenders and separate fee-only B2B platforms from balance-sheet credit risk takers.
- **Evidence required:** Disclosed MSME/SME or LAP AUM, average ticket size, collateral mix, delinquency cohorts, and funding costs in annual or quarterly reports.
- **Related themes:** `thm_deposits_everyday_banking`, `thm_gold_backed_lending`, `thm_microfinance_rural_credit`, `thm_rates_remain_high`
- **Verified Dec 2026 NIFTY 500 candidate leads (16):** `FIVESTAR`, `CGCL`, `PIRAMALFIN`, `POONAWALLA`, `BAJFINANCE`, `HDBFS`, `TATACAP`, `CHOLAFIN`, `SHRIRAMFIN`, `ABCAPITAL`, `CUB`, `KARURVYSYA`, `AUBANK`, `FEDERALBNK`, `IDFCFIRSTB`, `JMFINANCIL`

#### Microfinance & Rural Credit (`thm_microfinance_rural_credit` · `A15`)
- **Question:** Who extends small group and livelihood loans to underserved rural and semi-urban households?
- **One-line thesis:** Microfinance institutions, small finance banks and rural NBFCs lending small-ticket unsecured or livelihood credit with weekly or monthly doorstep collections.
- **Inclusion rule:** NBFC-MFIs, banks, and NBFCs disclosing joint-liability group (JLG) microfinance books or dedicated rural livelihood credit portfolios.
- **Exclusion rule:** Exclude banks merely operating rural branches for deposits or crop subsidies without a disclosed microfinance or rural livelihood loan portfolio.
- **Evidence required:** Disclosed MFI/JLG loan book, borrower count, collection efficiency, PAR 30/90 overdue cohorts, and credit-cost disclosures.
- **Related themes:** `thm_small_business_invoice_finance`, `thm_vehicle_equipment_finance`, `thm_deposits_everyday_banking`, `thm_household_credit_stress`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `CREDITACC`, `BANDHANBNK`, `LTF`, `M&MFIN`, `RBLBANK`, `INDUSINDBK`, `MANAPPURAM`, `IIFL`

#### Deposits & Everyday Banking (`thm_deposits_everyday_banking` · `A16`)
- **Question:** Where do commercial banks raise sticky household deposits and turn them into loans?
- **One-line thesis:** Private, public-sector and small-finance banks gathering savings, current and term deposits to fund retail, SME and corporate credit.
- **Inclusion rule:** RBI-licensed scheduled commercial banks and small finance banks disclosing deposit mix (CASA vs term deposits), cost of deposits, loan books, net interest margins, and asset quality.
- **Exclusion rule:** Exclude non-deposit-taking NBFCs and standalone fintech apps that partner with banks rather than operating a licensed banking balance sheet.
- **Evidence required:** Audited balance-sheet deposit totals, CASA ratio, cost of deposits, credit-deposit ratio, net interest margin, GNPA/NNPA, and capital adequacy (CRAR).
- **Related themes:** `thm_home_loans`, `thm_cards_consumer_credit`, `thm_small_business_invoice_finance`, `thm_rates_fall`, `thm_rates_remain_high`
- **Verified Dec 2026 NIFTY 500 candidate leads (26):** `HDFCBANK`, `ICICIBANK`, `SBIN`, `KOTAKBANK`, `AXISBANK`, `BANKBARODA`, `PNB`, `CANBK`, `UNIONBANK`, `INDIANB`, `BANKINDIA`, `MAHABANK`, `CENTRALBK`, `IOB`, `UCOBANK`, `IDBI`, `INDUSINDBK`, `FEDERALBNK`, `IDFCFIRSTB`, `YESBANK`, `RBLBANK`, `BANDHANBNK`, `AUBANK`, `CUB`, `KARURVYSYA`, `J&KBANK`

#### Infrastructure & Power Finance (`thm_infrastructure_power_finance` · `A17`)
- **Question:** Who funds a power plant, transmission line, railway asset or urban project before it collects revenue?
- **One-line thesis:** Specialised public-sector and development finance institutions providing long-tenor debt to power utilities, renewables, railways and municipal infrastructure.
- **Inclusion rule:** Infrastructure finance NBFCs and development financial institutions disclosing concentrated project-finance books across power, clean energy, rail rolling stock, or urban infrastructure.
- **Exclusion rule:** Exclude general retail banks unless long-tenor infrastructure lending is their defining franchise, and exclude EPC construction contractors.
- **Evidence required:** Disclosed sector-wise loan book (generation, transmission, discoms, renewables, railways, urban housing), borrowing mix, spreads, and sovereign/state guarantees.
- **Related themes:** `thm_power_generation_utilities`, `thm_renewable_power_developers`, `thm_railway_modernisation`, `thm_urbanisation`, `thm_public_investment_slows`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `PFC`, `RECLTD`, `IRFC`, `IREDA`, `HUDCO`, `IFCI`

### 4. Insurance & Financial Tech (`fam_insurance_fintech` · `BUSINESS_ACTIVITY` · 5 LIVE)

> **Discovery question:** Who absorbs life, health and catastrophe claims, and who builds banking software?

Life insurers, health and motor underwriters, catastrophe reinsurers, insurance marketplaces, and core financial software vendors.

#### Life Insurance & Retirement (`thm_life_insurance_retirement` · `A18`)
- **Question:** How do households lock in long-term family protection and retirement annuities?
- **One-line thesis:** Life insurers underwriting term protection, guaranteed savings, market-linked plans and retirement annuities across decades-long policy horizons.
- **Inclusion rule:** IRDAI-regulated life insurers (and holding companies whose primary operating asset is a life insurer) disclosing annualised premium equivalent (APE), persistency, and value of new business (VNB) margin.
- **Exclusion rule:** Exclude health-only or motor general insurers (Health & Motor Insurance) and commission-only aggregators (Insurance Distribution).
- **Evidence required:** Disclosed APE, protection vs savings/ULIP/annuity product mix, 13th and 61st month persistency, VNB margin, embedded value, and solvency ratio.
- **Related themes:** `thm_health_motor_insurance`, `thm_reinsurance`, `thm_insurance_distribution`, `thm_sip_economy`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `LICI`, `SBILIFE`, `HDFCLIFE`, `ICICILIFE`, `CANHLIFE`, `MFSL`, `BAJAJFINSV`

#### Health & Motor Insurance (`thm_health_motor_insurance` · `A19`)
- **Question:** Who prices annual policies and absorbs hospital bills, car repairs and fire losses?
- **One-line thesis:** General and standalone health insurers collecting annual premiums to underwrite medical claims, motor accidents, property and commercial risks.
- **Inclusion rule:** IRDAI-regulated general insurers and standalone health insurers (and holding groups with material consolidated general-insurance subsidiaries) disclosing gross direct premium and combined ratio.
- **Exclusion rule:** Exclude life insurers (Life Insurance & Retirement), catastrophe reinsurers (Reinsurance), and distribution platforms that take zero underwriting risk.
- **Evidence required:** Disclosed gross direct premium mix (health, motor, commercial), incurred claims ratio, expense ratio, combined ratio, investment float, and solvency.
- **Related themes:** `thm_reinsurance`, `thm_insurance_distribution`, `thm_hospitals_clinical_care`, `thm_life_insurance_retirement`
- **Verified Dec 2026 NIFTY 500 candidate leads (5):** `ICICIGI`, `STARHEALTH`, `NIACL`, `BAJAJFINSV`, `CHOLAHLDNG`

#### Reinsurance (`thm_reinsurance` · `A20`)
- **Question:** Who insures the insurer against major storms, floods, aviation losses and catastrophe claims?
- **One-line thesis:** Reinsurers accepting portions of primary insurers' domestic and international underwriting risk to buffer large catastrophic losses.
- **Inclusion rule:** Licensed reinsurance corporations earning ceded reinsurance premiums across property, agriculture, marine, aviation, and life treaties.
- **Exclusion rule:** Exclude retail primary life, health, and motor insurers selling policies directly to households.
- **Evidence required:** Disclosed gross reinsurance premium accepted, domestic vs international mix, net retention ratio, catastrophe loss experience, combined ratio, and solvency.
- **Related themes:** `thm_health_motor_insurance`, `thm_life_insurance_retirement`, `thm_insurance_distribution`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `GICRE`

#### Insurance Distribution (`thm_insurance_distribution` · `A21`)
- **Question:** Who earns upfront and renewal commissions when a policy is compared, purchased or renewed?
- **One-line thesis:** Digital insurance marketplaces and brokerage platforms distributing term, health and motor policies without carrying balance-sheet claim liability.
- **Inclusion rule:** Listed web aggregators and insurance brokers disclosing insurance premium originated, commission revenue, and renewal-trail income without taking underwriting risk.
- **Exclusion rule:** Exclude regulated insurers that underwrite claim risk on their own balance sheet.
- **Evidence required:** Disclosed insurance premiums originated, new vs renewal commission revenue, take rate, and explicit non-underwriting regulatory status.
- **Related themes:** `thm_health_motor_insurance`, `thm_life_insurance_retirement`, `thm_online_marketplaces_classifieds`, `thm_recurring_renewal_revenue`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `POLICYBZR`

#### Financial Software & Infrastructure (`thm_financial_software_infrastructure` · `A22`)
- **Question:** Who builds the core banking, treasury, KYC and payment software running financial institutions?
- **One-line thesis:** Software product makers and IT vendors supplying core banking platforms, wealth/treasury suites, account-aggregator rails and payment engines.
- **Inclusion rule:** Companies selling proprietary banking/insurance software licences, maintenance, and SaaS processing platforms, or major IT firms with disclosed banking-software platforms.
- **Exclusion rule:** Exclude pure consumer lending balance sheets and general IT firms without verified core financial-product or BFSI platform disclosures.
- **Evidence required:** Disclosed software licence, maintenance, SaaS, or BFSI platform revenue, bank implementation wins, and recurring support share.
- **Related themes:** `thm_deposits_everyday_banking`, `thm_merchant_payments`, `thm_fund_recordkeeping`, `thm_it_consulting_cloud_services`, `thm_recurring_renewal_revenue`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `OFSS`, `INTELLECT`, `PINELABS`, `CAMS`, `TCS`, `INFY`

### 5. Health, Medicines & Care (`fam_health_medicines` · `BUSINESS_ACTIVITY` · 7 LIVE)

> **Discovery question:** Who makes the test kit, who performs the test, who manufactures the medicine, and who runs the hospital?

Hospital chains, diagnostic pathology labs, diagnostic test-kit makers, sexual and reproductive health suppliers, medical devices, branded generics, and outsourced drug synthesis.

#### Hospitals & Clinical Care (`thm_hospitals_clinical_care`)
- **Question:** Who operates multi-specialty and paediatric hospital beds delivering surgical and inpatient care?
- **One-line thesis:** Listed hospital networks providing quaternary cardiac, oncology, orthopaedic, critical care and maternal-paediatric hospital services.
- **Inclusion rule:** Hospital operators disclosing operational bed counts, occupancy rates, average revenue per occupied bed (ARPOB), and specialty surgical/inpatient revenue.
- **Exclusion rule:** Exclude standalone diagnostic pathology labs, pharmaceutical drug makers, and health insurers.
- **Evidence required:** Operational beds, occupancy percentage, ARPOB, inpatient vs outpatient revenue mix, and specialty mix in quarterly filings.
- **Related themes:** `thm_diagnostic_labs`, `thm_health_motor_insurance`, `thm_branded_generic_medicines`, `thm_sexual_reproductive_health`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `APOLLOHOSP`, `MAXHEALTH`, `FORTIS`, `MEDANTA`, `NH`, `KIMS`, `ASTERDM`, `RAINBOW`

#### Diagnostic Labs (`thm_diagnostic_labs`)
- **Question:** Who collects blood and imaging samples and runs pathology and radiology tests for patients?
- **One-line thesis:** Diagnostic laboratory chains operating sample collection centres, reference labs and radiology imaging centres across Indian cities.
- **Inclusion rule:** Listed diagnostic service operators running pathology laboratories, collection centres, and radiology clinics earning per-patient and per-test service fees.
- **Exclusion rule:** Strictly exclude manufacturers of physical in vitro diagnostic test kits (covered separately in Diagnostic Test Kits) and fertility clinics.
- **Evidence required:** Disclosed patient visits, sample/test volumes, revenue per patient, reference lab counts, and B2C vs B2B pathology mix.
- **Related themes:** `thm_diagnostic_test_kits`, `thm_hospitals_clinical_care`, `thm_health_motor_insurance`, `thm_net_cash_businesses`
- **Verified Dec 2026 NIFTY 500 candidate leads (3):** `LALPATHLAB`, `VIJAYA`, `APOLLOHOSP`

#### Diagnostic Test Kits (`thm_diagnostic_test_kits`)
- **Question:** Who manufactures rapid in vitro diagnostic test kits used in clinics, tenders and homes?
- **One-line thesis:** Manufacturers producing physical in vitro diagnostic (IVD) rapid test kits for infectious diseases, pregnancy and clinical screening.
- **Inclusion rule:** Listed manufacturers producing and selling physical in vitro diagnostic (IVD) test strips, cartridges, or rapid screening kits (e.g., HIV, malaria, dengue, hepatitis, pregnancy).
- **Exclusion rule:** Strictly exclude diagnostic laboratory service chains (Diagnostic Labs) and fertility/IVF clinics — IVD means in vitro diagnostics, never IVF. Do not infer revenue share from installed plant capacity.
- **Evidence required:** Disclosed IVD product approvals, actual IVD segment or product sales revenue, and export/public-tender vs retail kit disclosures.
- **Related themes:** `thm_diagnostic_labs`, `thm_sexual_reproductive_health`, `thm_medical_devices_consumables`, `thm_hospitals_clinical_care`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `CUPID`

#### Sexual & Reproductive Health (`thm_sexual_reproductive_health`)
- **Question:** Who manufactures contraceptives and wellness products or delivers maternal and perinatal care?
- **One-line thesis:** Manufacturers of male and female condoms, lubricants and reproductive OTC products alongside specialist maternal and perinatal care hospitals.
- **Inclusion rule:** Companies with disclosed product lines in contraception (male/female condoms, oral contraceptives, lubricants) or specialist maternity, perinatal, and obstetrics hospital care.
- **Exclusion rule:** Distinguish public-health tender procurement from branded retail personal care; keep IVD diagnostic kits separate and never conflate contraceptive manufacturing with IVF fertility clinics.
- **Evidence required:** Disclosed contraceptive or sexual-wellness product revenues, tender vs retail channel mix, or obstetrics/maternity hospital revenue splits.
- **Related themes:** `thm_diagnostic_test_kits`, `thm_hospitals_clinical_care`, `thm_branded_generic_medicines`, `thm_personal_home_care`
- **Verified Dec 2026 NIFTY 500 candidate leads (3):** `CUPID`, `MANKIND`, `RAINBOW`

#### Medical Devices & Consumables (`thm_medical_devices_consumables`)
- **Question:** Who manufactures sterile catheters, infusion sets, dialysis lines and surgical consumables?
- **One-line thesis:** Specialised medical-device engineers making sterile hospital consumables, vascular access devices, renal dialysis equipment and surgical disposables.
- **Inclusion rule:** Companies manufacturing and marketing regulated medical devices, single-use hospital consumables, or clinical equipment.
- **Exclusion rule:** Exclude pharmaceutical drug makers, optical retail eyewear chains, and diagnostic pathology service laboratories.
- **Evidence required:** Disclosed medical-device product categories, domestic hospital vs export sales, regulatory approvals (CE/USFDA/CDSCO), and consumables mix.
- **Related themes:** `thm_hospitals_clinical_care`, `thm_diagnostic_test_kits`, `thm_installed_base_spare_parts`, `thm_china_plus_one`
- **Verified Dec 2026 NIFTY 500 candidate leads (1):** `POLYMED`

#### Branded & Generic Medicines (`thm_branded_generic_medicines`)
- **Question:** Who formulates and markets everyday chronic and acute prescription medicines in India and abroad?
- **One-line thesis:** Pharmaceutical companies developing and marketing branded domestic chronic therapies, specialty drugs and regulated-market generic formulations.
- **Inclusion rule:** Pharmaceutical formulation companies disclosing finished dosage sales across Indian branded therapies, US/EU generics, or emerging-market formulations.
- **Exclusion rule:** Separate pure contract research and API/CDMO manufacturers (Drug Outsourcing, APIs & Biologics) and exclude hospital chains.
- **Evidence required:** Geographic formulation splits (India, US, Europe, RoW), chronic vs acute therapy mix, ANDA/specialty filings, and R&D spend.
- **Related themes:** `thm_drug_outsourcing_cdmo_apis`, `thm_hospitals_clinical_care`, `thm_rupee_weakens`, `thm_export_receipts_natural_hedges`
- **Verified Dec 2026 NIFTY 500 candidate leads (22):** `SUNPHARMA`, `CIPLA`, `DRREDDY`, `LUPIN`, `AUROPHARMA`, `TORNTPHARM`, `ALKEM`, `MANKIND`, `ZYDUSLIFE`, `ABBOTINDIA`, `GLAXO`, `AJANTPHARM`, `IPCALAB`, `GLENMARK`, `EMCURE`, `NATCOPHARM`, `CAPLIPOINT`, `WOCKPHARMA`, `BIOCON`, `RUBICON`, `GLAND`, `GRANULES`

#### Drug Outsourcing, APIs & Biologics (`thm_drug_outsourcing_cdmo_apis`)
- **Question:** Who manufactures active ingredients, peptides and biologics on contract for global drugmakers?
- **One-line thesis:** Contract drug-research and manufacturing specialists, active-ingredient makers and biosimilar producers supplying global pharma innovators.
- **Inclusion rule:** Companies earning material revenue from custom synthesis, contract drug research/development, sterile injectable CDMO, fermentation APIs, or biosimilar manufacturing.
- **Exclusion rule:** Exclude domestic branded-formulation marketers without disclosed API, CDMO, or contract-research revenue streams.
- **Evidence required:** Disclosed CDMO/CRO, custom-synthesis, or API segment revenue, innovator molecule counts, and USFDA/EMA plant inspection status.
- **Related themes:** `thm_branded_generic_medicines`, `thm_china_plus_one`, `thm_specialty_industrial_chemicals`, `thm_rupee_weakens`
- **Verified Dec 2026 NIFTY 500 candidate leads (14):** `DIVISLAB`, `SYNGENE`, `LAURUSLABS`, `ANTHEM`, `SAILIFE`, `COHANCE`, `CONCORDBIO`, `NEULANDLAB`, `ONESOURCE`, `PPLPHARMA`, `BIOCON`, `ACUTAAS`, `GRANULES`, `GLAND`

### 6. Food, Farming & Agri (`fam_food_farming` · `BUSINESS_ACTIVITY` · 5 LIVE)

> **Discovery question:** Who earns at sowing, mechanisation, harvest processing and everyday food staples?

Fertilisers and crop protection, tractors and farm equipment, agri processing and sugar milling, packaged foods and beverages, and spirits, beer, and tobacco.

#### Fertilisers & Crop Protection (`thm_fertilisers_crop_protection`)
- **Question:** Who supplies soil nutrients and crop-protection chemicals needed before and during sowing?
- **One-line thesis:** Manufacturers of urea, complex NPK fertilisers, herbicides, fungicides and custom-synthesised agrochemical molecules for Indian and global farms.
- **Inclusion rule:** Companies producing chemical or bio-based fertilisers, technical-grade pesticides, branded crop-protection formulations, or export agrochemical intermediates.
- **Exclusion rule:** Exclude industrial specialty chemical producers without disclosed agricultural input or fertiliser segments.
- **Evidence required:** Disclosed fertiliser tonnage and subsidy receivables, domestic vs export crop-protection revenue, and custom-synthesis agrochemical disclosures.
- **Related themes:** `thm_tractors_farm_machinery`, `thm_agri_processing_staples`, `thm_specialty_industrial_chemicals`, `thm_china_plus_one`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `COROMANDEL`, `UPL`, `PIIND`, `CHAMBLFERT`, `PARADEEP`, `FACT`, `SUMICHEM`, `DEEPAKFERT`

#### Tractors & Farm Machinery (`thm_tractors_farm_machinery`)
- **Question:** Who manufactures the tractors, off-highway tyres and irrigation pumps that mechanise farming?
- **One-line thesis:** Agricultural tractor OEMs, off-highway farm-tyre specialists and irrigation pump makers equipping rural Indian and export agriculture.
- **Inclusion rule:** Manufacturers disclosing agricultural tractor sales, farm implements, agricultural off-highway tyres, or agricultural irrigation pumps as a material segment.
- **Exclusion rule:** Exclude passenger car OEMs without farm-equipment divisions and exclude urban residential plumbing pipes.
- **Evidence required:** Disclosed tractor unit volumes, farm-equipment segment revenue, agricultural tyre share, or agri-pump volumes in annual filings.
- **Related themes:** `thm_fertilisers_crop_protection`, `thm_vehicle_equipment_finance`, `thm_passenger_commercial_vehicles`, `thm_water_wastewater`
- **Verified Dec 2026 NIFTY 500 candidate leads (4):** `M&M`, `ESCORTS`, `BALKRISIND`, `KIRLOSBROS`

#### Agri Processing & Sugar (`thm_agri_processing_staples`)
- **Question:** Who turns raw harvests — oilseeds, paddy, cane, shrimp and coffee beans — into everyday food staples?
- **One-line thesis:** Edible-oil refiners, basmati rice millers, integrated sugar and ethanol distilleries, aquaculture feed makers and instant-coffee processors.
- **Inclusion rule:** Companies processing raw agricultural or aquaculture commodities into bulk or packaged staples, sugar, ethanol, shrimp feed, or instant coffee.
- **Exclusion rule:** Exclude high-gross-margin confectionery and snack brands with minimal primary crop-crushing or milling exposure.
- **Evidence required:** Disclosed crushing/milling volumes, edible-oil or basmati rice tonnage, ethanol distillery output, or shrimp-feed sales in annual reports.
- **Related themes:** `thm_packaged_foods_beverages`, `thm_fertilisers_crop_protection`, `thm_supermarkets_modern_retail`, `thm_falling_crude_oil`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `AWL`, `PATANJALI`, `LTFOODS`, `BALRAMCHIN`, `EIDPARRY`, `AVANTIFEED`, `CCL`

#### Packaged Foods & Beverages (`thm_packaged_foods_beverages`)
- **Question:** Which branded snacks, dairy products, tea, coffee and cold drinks fill Indian kitchen shelves?
- **One-line thesis:** Consumer food and non-alcoholic beverage companies selling everyday branded biscuits, noodles, tea, coffee, bottled soft drinks and nutrition.
- **Inclusion rule:** Consumer brands earning material revenue from packaged foods, snacks, tea/coffee, nutrition drinks, or soft-drink bottling and distribution.
- **Exclusion rule:** Exclude alcoholic spirits, beer, and tobacco (Spirits, Beer & Tobacco) and exclude pure commodity oilseed or sugar mills.
- **Evidence required:** Segment disclosures of packaged food and beverage volumes, retail outlet reach, and branded FMCG revenue in annual reports.
- **Related themes:** `thm_personal_home_care`, `thm_agri_processing_staples`, `thm_supermarkets_modern_retail`, `thm_pricing_power`, `thm_negative_operating_wc`
- **Verified Dec 2026 NIFTY 500 candidate leads (11):** `BRITANNIA`, `NESTLEIND`, `TATACONSUM`, `VBL`, `ZYDUSWELL`, `ITC`, `DABUR`, `MARICO`, `HINDUNILVR`, `PATANJALI`, `CCL`

#### Spirits, Beer & Tobacco (`thm_spirits_beer_tobacco`)
- **Question:** Who brews beer, distils spirits and manufactures excise-regulated tobacco products?
- **One-line thesis:** Alcoholic beverage distillers, brewers and cigarette manufacturers operating under state excise licensing and brand-led distribution.
- **Inclusion rule:** Companies earning core operating revenue from Indian-made foreign liquor (IMFL), prestige spirits, beer brewing, or cigarettes and leaf tobacco.
- **Exclusion rule:** Exclude non-alcoholic soft drinks and hotels/restaurants serving third-party beverages.
- **Evidence required:** Disclosed case volumes (prestige vs popular spirits, beer hectolitres) or cigarette segment revenue and excise duty notes in filings.
- **Related themes:** `thm_packaged_foods_beverages`, `thm_hotels_hospitality`, `thm_pricing_power`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `UNITDSPR`, `UBL`, `RADICO`, `ABDL`, `ITC`, `GODFRYPHLP`

### 7. Households, Brands & Retail (`fam_households_retail` · `BUSINESS_ACTIVITY` · 7 LIVE)

> **Discovery question:** Which recurring purchases enter a home every week, and who owns the inventory before sale?

Personal and home care brands, home appliances, apparel and textiles, jewellery and gem grading, organised supermarkets, quick commerce, and online marketplaces.

#### Personal & Home Care (`thm_personal_home_care`)
- **Question:** Which everyday soap, toothpaste, skincare, grooming and detergent brands repeat every month?
- **One-line thesis:** Household and personal-care brands supplying soaps, detergents, oral care, hair oils, skincare, grooming and home hygiene products.
- **Inclusion rule:** Branded consumer companies deriving major revenue from personal wash, oral care, skincare, grooming, hair care, insecticides, or laundry/home care.
- **Exclusion rule:** Exclude physical retail store chains and e-commerce beauty marketplaces selling third-party brands without owning manufacturing brands as core.
- **Evidence required:** Audited home-care and personal-care segment revenue, volume growth, and gross margin disclosures in annual reports.
- **Related themes:** `thm_packaged_foods_beverages`, `thm_supermarkets_modern_retail`, `thm_pricing_power`, `thm_negative_operating_wc`, `thm_falling_crude_oil`
- **Verified Dec 2026 NIFTY 500 candidate leads (10):** `HINDUNILVR`, `COLPAL`, `DABUR`, `GODREJCP`, `MARICO`, `EMAMILTD`, `GILLETTE`, `HONASA`, `ZYDUSWELL`, `ITC`

#### Home Appliances & Electronics (`thm_home_appliances_electronics`)
- **Question:** Who designs and assembles the refrigerators, washing machines, TVs, fans and kitchen appliances in Indian homes?
- **One-line thesis:** Consumer-appliance brands and large domestic contract electronics manufacturers building refrigerators, TVs, washing machines, fans, lighting and smartphones.
- **Inclusion rule:** Companies manufacturing or branding home appliances, consumer electronics, fans, lighting, or contract-manufactured consumer white goods and phones.
- **Exclusion rule:** Exclude pure high-voltage grid equipment and exclude retailers that only resell finished appliances.
- **Evidence required:** Disclosed product-line revenues across appliances, consumer durables, lighting, fans, or EMS consumer electronics volumes.
- **Related themes:** `thm_cooling_heat_resilience`, `thm_wiring_power_distribution`, `thm_semiconductor_packaging_esdm`, `thm_housing_aftercare`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `LGEINDIA`, `WHIRLPOOL`, `HAVELLS`, `CROMPTON`, `DIXON`, `AMBER`, `PGEL`, `VOLTAS`, `BLUESTARCO`

#### Apparel, Footwear & Textiles (`thm_apparel_footwear_textiles`)
- **Question:** Who spins yarn, weaves home linens, and designs branded clothing, innerwear, footwear and eyewear?
- **One-line thesis:** Integrated textile exporters, home-linen makers and consumer apparel, innerwear, footwear and eyewear brands serving domestic and export shoppers.
- **Inclusion rule:** Companies earning core operating revenue from yarn spinning, garmenting, home textiles, branded innerwear, footwear, fashion apparel, or prescription eyewear manufacturing.
- **Exclusion rule:** Exclude general multi-category hypermarkets unless own-brand apparel is a disclosed standalone pillar.
- **Evidence required:** Disclosed store counts, same-store sales, garment/home-textile export mix, or footwear/eyewear unit volumes in filings.
- **Related themes:** `thm_supermarkets_modern_retail`, `thm_online_marketplaces_classifieds`, `thm_china_plus_one`, `thm_rupee_weakens`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `TRENT`, `PAGEIND`, `BATAINDIA`, `KPRMILL`, `VTL`, `WELSPUNLIV`, `TRIDENT`, `FIRSTCRY`, `LENSKART`

#### Jewellery, Watches & Gem Grading (`thm_jewellery_watches_grading`)
- **Question:** Who designs, retails and certifies gold jewellery, diamonds and wristwatches?
- **One-line thesis:** Organised jewellery chains, watchmakers and independent diamond-grading laboratories serving wedding, festive and global gem buyers.
- **Inclusion rule:** Listed jewellery retailers, watch brands, and independent diamond/gemstone grading laboratories earning retail margins or per-stone certification fees.
- **Exclusion rule:** Strictly exclude gold-backed NBFC lenders (Gold-Backed Lending) — retail jewellery merchandising and collateral lending have opposite gold-price and inventory dynamics.
- **Evidence required:** Disclosed showroom network, studded vs plain gold mix, watch sales, gold-on-lease hedging policy, or gem certification volumes.
- **Related themes:** `thm_gold_prices_change`, `thm_gold_backed_lending`, `thm_supermarkets_modern_retail`, `thm_pricing_power`
- **Verified Dec 2026 NIFTY 500 candidate leads (4):** `TITAN`, `KALYANKJIL`, `THANGAMAYL`, `IGIL`

#### Supermarkets & Modern Retail (`thm_supermarkets_modern_retail`)
- **Question:** Who owns physical retail stores, funds inventory upfront and turns shelves fast across cities?
- **One-line thesis:** Organised grocery supermarkets, value department stores and omnichannel specialty retail chains owning store inventory and floor space.
- **Inclusion rule:** Retailers operating physical store networks that own merchandise inventory across groceries, value general merchandise, fashion, baby care, beauty, or eyewear.
- **Exclusion rule:** Exclude asset-light pure marketplaces that do not own inventory (Online Marketplaces & Classifieds) and mall landlords (Rental Offices & Retail Space).
- **Evidence required:** Disclosed store counts, retail sq. ft., revenue per sq. ft., inventory turnover, and same-store sales growth in annual reports.
- **Related themes:** `thm_rental_offices_retail_space`, `thm_quick_commerce_food_delivery`, `thm_apparel_footwear_textiles`, `thm_negative_operating_wc`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `DMART`, `VMM`, `TRENT`, `FIRSTCRY`, `LENSKART`, `NYKAA`, `RELIANCE`

#### Quick Commerce & Food Delivery (`thm_quick_commerce_food_delivery`)
- **Question:** Who runs dark-store 10-minute delivery networks and restaurant food-delivery ecosystems?
- **One-line thesis:** Hyperlocal quick-commerce platforms, online restaurant-delivery aggregators and master-franchise quick-service restaurant chains.
- **Inclusion rule:** Companies operating dark-store rapid grocery delivery, online meal-delivery marketplaces, or scaled quick-service restaurant (QSR) delivery networks.
- **Exclusion rule:** Exclude traditional FMCG manufacturers merely listing goods on third-party delivery apps.
- **Evidence required:** Disclosed gross order value (GOV), dark-store counts, contribution margin, take rate, or QSR store count and delivery share.
- **Related themes:** `thm_supermarkets_modern_retail`, `thm_online_marketplaces_classifieds`, `thm_hotels_hospitality`, `thm_urbanisation`
- **Verified Dec 2026 NIFTY 500 candidate leads (4):** `ETERNAL`, `SWIGGY`, `JUBLFOOD`, `DEVYANI`

#### Online Marketplaces & Classifieds (`thm_online_marketplaces_classifieds`)
- **Question:** Who connects buyers and sellers online for jobs, B2B goods, cars, home services and value shopping?
- **One-line thesis:** Digital marketplaces and classifieds platforms earning listing subscriptions, advertising, lead fees or marketplace take rates across online commerce.
- **Inclusion rule:** Multi-sided online platforms earning recurring seller subscriptions, classifieds listings, advertising, or order facilitation fees across e-commerce, recruitment, B2B supply, autos, travel, or home services.
- **Exclusion rule:** Exclude traditional brick-and-mortar manufacturers with a small D2C website.
- **Evidence required:** Disclosed transacting users, paid supplier/recruiter subscriptions, deferred revenue, GMV, and platform take rate in quarterly filings.
- **Related themes:** `thm_quick_commerce_food_delivery`, `thm_supermarkets_modern_retail`, `thm_customers_pay_first`, `thm_housing_aftercare`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `MEESHO`, `NYKAA`, `NAUKRI`, `INDIAMART`, `CARTRADE`, `URBANCO`, `TBOTEK`, `AFFLE`

### 8. Travel, Media & Learning (`fam_travel_media_learning` · `BUSINESS_ACTIVITY` · 4 LIVE)

> **Discovery question:** How many separate businesses earn from one holiday, one film release, or one exam season?

Hotels and hospitality, airlines, airports and travel services, broadcasting, cinemas and visual effects, and test-prep education and stationery.

#### Hotels & Hospitality (`thm_hotels_hospitality`)
- **Question:** Who owns, leases and manages business and leisure hotels earning nightly room revenue?
- **One-line thesis:** Listed hotel groups operating luxury, upscale and mid-market properties through owned assets and asset-light management contracts.
- **Inclusion rule:** Hospitality companies earning core revenue from hotel room nights, banquets, food-and-beverage dining, and hotel management fees.
- **Exclusion rule:** Exclude airlines, airport concessions, and online travel agents that do not operate hotel properties.
- **Evidence required:** Disclosed room inventory (owned vs managed), occupancy rate, average room rate (ARR), and RevPAR in quarterly presentations.
- **Related themes:** `thm_airlines_airports_travel`, `thm_quick_commerce_food_delivery`, `thm_spirits_beer_tobacco`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `INDHOTEL`, `EIHOTEL`, `ITCHOTELS`, `LEMONTREE`, `JUBLFOOD`, `DEVYANI`

#### Airlines, Airports & Travel Services (`thm_airlines_airports_travel`)
- **Question:** Who flies passengers, operates airport terminals, issues rail tickets and processes travel visas?
- **One-line thesis:** Scheduled airlines, private airport concessionaires, online rail-ticketing monopolies, B2B travel platforms and global visa-processing outsourcers.
- **Inclusion rule:** Companies earning core revenue from scheduled passenger aviation, airport aero/non-aero concessions, rail ticketing, B2B travel distribution, or visa/passport processing.
- **Exclusion rule:** Exclude hotel chains (Hotels & Hospitality) and cargo shipping lines (Ports & Maritime Trade).
- **Evidence required:** Disclosed passenger load factors, airport passenger throughput, ticket booking counts, gross travel bookings, or visa application volumes.
- **Related themes:** `thm_hotels_hospitality`, `thm_falling_crude_oil`, `thm_railway_modernisation`, `thm_ports_maritime_shipping`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `INDIGO`, `GMRAIRPORT`, `IRCTC`, `TBOTEK`, `BLS`, `ADANIENT`

#### Media, Cinemas & Visual Effects (`thm_media_cinemas_vfx`)
- **Question:** Who owns broadcast rights, operates movie multiplexes, builds film VFX and monetises digital attention?
- **One-line thesis:** Cinema multiplex chains, regional and national television broadcasters, global Hollywood visual-effects studios and mobile advertising platforms.
- **Inclusion rule:** Companies earning core revenue from theatrical cinema tickets and concessions, TV/streaming content rights, visual-effects post-production, or consumer mobile advertising.
- **Exclusion rule:** Exclude telecom network operators and generic IT outsourcing firms.
- **Evidence required:** Disclosed cinema footfalls and ATP/SPH, broadcast ad and subscription revenue, VFX studio order pipeline, or ad-tech converted-user revenue.
- **Related themes:** `thm_online_marketplaces_classifieds`, `thm_rental_offices_retail_space`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (5):** `PVRINOX`, `SUNTV`, `ZEEL`, `PFOCUS`, `AFFLE`

#### Education & Stationery (`thm_education_stationery`)
- **Question:** Who runs test-prep classrooms and digital courses, and makes the notebooks, pencils and art kits students use?
- **One-line thesis:** Hybrid online-and-offline test-prep education platforms alongside scaled school stationery and art-material manufacturers.
- **Inclusion rule:** Companies earning core revenue from student test-preparation courses, coaching centres, educational publishing, or branded stationery and art supplies.
- **Exclusion rule:** Exclude enterprise IT training departments or general paper mills selling commodity packaging board.
- **Evidence required:** Disclosed paid student enrolments, offline centre counts, or stationery product-category revenue and retail touchpoints in filings.
- **Related themes:** `thm_personal_home_care`, `thm_supermarkets_modern_retail`, `thm_customers_pay_first`
- **Verified Dec 2026 NIFTY 500 candidate leads (2):** `PWL`, `DOMS`

### 9. Electricity & Clean Energy (`fam_electricity_clean_energy` · `BUSINESS_ACTIVITY` · 4 LIVE)

> **Discovery question:** Who builds a power asset, who clears grid bottlenecks, and who earns over its operating life?

Power generation and grid utilities, renewable energy developers, solar and wind equipment makers, and high-voltage transformer bottlenecks.

#### Power Grid Bottlenecks (`thm_transformer_grid_bottlenecks`)
- **Question:** Which constrained transformers, switchgear and conductors bottleneck India's power grid expansion?
- **One-line thesis:** Makers of high-voltage power transformers, long-distance substations, heavy switchgear and grid conductors facing multi-year backlogs.
- **Inclusion rule:** Manufacturers of HV/EHV/MV power transformers, HVDC equipment, GIS switchgear, or grid transmission conductors with verified grid-equipment revenue or backlogs.
- **Exclusion rule:** Respect corporate demergers strictly: Siemens Energy India (ENRIN) owns demerged Siemens HV grid assets, and Hitachi Energy India (POWERINDIA) owns former ABB HV grids; do not credit demerged parents for transferred HV divisions.
- **Evidence required:** Audited grid/T&D segment revenue, transformer MVA capacity, HVDC/substation order backlog, and post-demerger entity verification.
- **Related themes:** `thm_power_generation_utilities`, `thm_renewable_power_developers`, `thm_datacentre_cooling_power`, `thm_wiring_power_distribution`, `thm_aluminium_copper_zinc`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `ENRIN`, `POWERINDIA`, `GVT&D`, `TARIL`, `CGPOWER`, `APARINDS`, `ABB`, `SCHNEIDER`, `KEC`

#### Power Generation & Grid Utilities (`thm_power_generation_utilities`)
- **Question:** Who generates baseload electricity, owns high-voltage transmission lines and distributes power to homes?
- **One-line thesis:** Regulated power generators, national and state transmission-line owners, city electricity distributors and spot power exchanges.
- **Inclusion rule:** Companies owning and operating thermal, hydro, or integrated power stations, inter-state transmission lines, licensed city power distribution, or spot electricity trading.
- **Exclusion rule:** Exclude pure solar/wind equipment factories (Solar & Wind Equipment) and separate pure renewable IPPs where appropriate.
- **Evidence required:** Disclosed installed generation MW, plant load factors (PLF), regulated equity/transmission ckm, distribution AT&C losses, or traded electricity units.
- **Related themes:** `thm_transformer_grid_bottlenecks`, `thm_renewable_power_developers`, `thm_infrastructure_power_finance`, `thm_coal_mining_engineering`, `thm_cooling_heat_resilience`
- **Verified Dec 2026 NIFTY 500 candidate leads (18):** `NTPC`, `POWERGRID`, `ADANIENSOL`, `TATAPOWER`, `ADANIPOWER`, `JSWENERGY`, `TORNTPOWER`, `CESC`, `NHPC`, `SJVN`, `NLCINDIA`, `JPPOWER`, `RPOWER`, `VEDPOWER`, `NAVA`, `IEX`, `BHEL`, `KPIL`

#### Renewable Power Developers (`thm_renewable_power_developers`)
- **Question:** Who builds and operates utility-scale solar parks, wind farms and commercial green-power projects?
- **One-line thesis:** Independent clean-energy developers and utility green arms earning long-term power-purchase tariff revenue from commissioned solar, wind and hydro capacity.
- **Inclusion rule:** Companies owning and operating utility-scale or commercial-and-industrial (C&I) solar, wind, hydro, or battery-storage generation assets backed by power purchase agreements.
- **Exclusion rule:** Strictly separate commissioned operating MW from pipeline/awarded bids; exclude equipment-only panel and turbine factories (Solar & Wind Equipment).
- **Evidence required:** Disclosed commissioned renewable MW, capacity utilisation factor (CUF), long-term PPA counterparty profile, and renewable generation revenue.
- **Related themes:** `thm_solar_wind_equipment`, `thm_power_generation_utilities`, `thm_transformer_grid_bottlenecks`, `thm_infrastructure_power_finance`
- **Verified Dec 2026 NIFTY 500 candidate leads (10):** `ADANIGREEN`, `NTPCGREEN`, `ACMESOLAR`, `CLEANMAX`, `TATAPOWER`, `JSWENERGY`, `NTPC`, `NHPC`, `SJVN`, `IREDA`

#### Solar & Wind Equipment (`thm_solar_wind_equipment`)
- **Question:** Who manufactures the solar cells, photovoltaic modules and wind turbines installed in clean-energy parks?
- **One-line thesis:** Domestic manufacturers of solar ingots, cells, PV modules and wind turbine generators supplying India's utility and rooftop clean-power buildout.
- **Inclusion rule:** Manufacturers earning core operating revenue from producing solar wafers, cells, modules, or wind turbines and wind O&M services.
- **Exclusion rule:** Exclude power-generation utilities that purchase modules/turbines to generate electricity without manufacturing them.
- **Evidence required:** Disclosed manufacturing capacity (GW), shipped module or wind-turbine MW, domestic vs export sales, ALMM/DCR compliance, and order backlog.
- **Related themes:** `thm_renewable_power_developers`, `thm_transformer_grid_bottlenecks`, `thm_china_plus_one`, `thm_order_book_to_cash`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `WAAREEENER`, `PREMIERENE`, `EMMVEE`, `SUZLON`, `INOXWIND`, `ADANIENT`

### 10. Fuels, Metals & Chemicals (`fam_fuels_metals_chemicals` · `BUSINESS_ACTIVITY` · 7 LIVE)

> **Discovery question:** How can the same fuel, metal or chemical be one company's revenue and another's raw-material cost?

Oil and gas refining, gas pipelines and city gas, coal and mineral mining, steel and industrial pipes, non-ferrous metals, specialty chemicals, and industrial gases.

#### Oil, Gas & Refining (`thm_oil_gas_exploration_refining`)
- **Question:** Who extracts crude oil and natural gas, refines transport fuels and markets lubricants?
- **One-line thesis:** Upstream oil and gas producers, crude refineries, national fuel retailers and automotive/industrial lubricant blenders.
- **Inclusion rule:** Companies extracting crude oil/natural gas, operating crude oil refineries, retailing petrol/diesel/ATF, or manufacturing automotive and industrial lubricants.
- **Exclusion rule:** Clearly separate upstream producers (hurt by falling crude) from downstream refiners/lubricant blenders, and separate regulated gas pipelines (Gas Pipelines, LNG & City Gas).
- **Evidence required:** Disclosed oil/gas production volumes, refinery throughput, gross refining margins (GRM), marketing margins, or lubricant volumes.
- **Related themes:** `thm_gas_pipelines_city_gas`, `thm_falling_crude_oil`, `thm_specialty_industrial_chemicals`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (11):** `ONGC`, `OIL`, `VOGL`, `RELIANCE`, `IOC`, `BPCL`, `HINDPETRO`, `MRPL`, `CHENNPETRO`, `CASTROLIND`, `ENGINERSIN`

#### Gas Pipelines, LNG & City Gas (`thm_gas_pipelines_city_gas`)
- **Question:** Who imports liquefied natural gas, moves gas across trunk pipelines and supplies city CNG and kitchens?
- **One-line thesis:** LNG regasification terminals, cross-country gas pipeline operators, liquid/LPG port terminals and urban city-gas distributors.
- **Inclusion rule:** Companies earning revenue from LNG regasification, natural-gas pipeline transmission, LPG/liquid gas storage terminals, or licensed city gas distribution (CNG/PNG).
- **Exclusion rule:** Exclude upstream oil/gas drillers without pipeline or CGD franchises and exclude industrial oxygen/nitrogen gas makers (Industrial Gases & Cryogenics).
- **Evidence required:** Disclosed gas transmission volumes (MMSCMD), LNG terminal utilisation, CNG/PNG sales volumes, and PNGRB geographical area authorisations.
- **Related themes:** `thm_oil_gas_exploration_refining`, `thm_ports_maritime_shipping`, `thm_industrial_gases_cryogenics`, `thm_urbanisation`
- **Verified Dec 2026 NIFTY 500 candidate leads (9):** `GAIL`, `PETRONET`, `IGL`, `MGL`, `ATGL`, `AEGISLOG`, `AEGISVOPAK`, `SWANCORP`, `INOXINDIA`

#### Coal & Mineral Mining (`thm_coal_mining_engineering`)
- **Question:** Who mines thermal coal, coking coal, iron ore and industrial minerals — and plans the mines?
- **One-line thesis:** Public and private coal, lignite and iron-ore miners, geological mine-planning engineers and state mineral-trading enterprises.
- **Inclusion rule:** Companies extracting coal, lignite, iron ore, or industrial minerals, providing geological exploration/mine-planning consultancy, or conducting state-mandated mineral trading.
- **Exclusion rule:** Exclude integrated steelmakers whose captive mines exist solely to feed internal blast furnaces without material merchant ore sales.
- **Evidence required:** Disclosed coal/ore dispatch tonnage, e-auction vs FSA realisation mix, mine-planning consultancy billings, or mineral-trading turnover.
- **Related themes:** `thm_power_generation_utilities`, `thm_steel_ferrous_pipes`, `thm_industrial_consumables_materials`, `thm_rare_earth_critical_derisking`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `COALINDIA`, `BHARATCOAL`, `NMDC`, `GMDCLTD`, `NLCINDIA`, `CMPDI`, `LLOYDSME`, `MMTC`

#### Steel, Alloys & Industrial Pipes (`thm_steel_ferrous_pipes`)
- **Question:** Who smelts primary and stainless steel, ferro-alloys and heavy steel pipes for factories and infrastructure?
- **One-line thesis:** Integrated flat and long steelmakers, stainless-steel mills, ferro-alloy producers and heavy line-pipe and wire-rope manufacturers.
- **Inclusion rule:** Producers of crude/finished steel, stainless steel, sponge iron, ferro-alloys, seamless/SAW industrial pipes, or steel wire ropes.
- **Exclusion rule:** Exclude non-ferrous smelters (Aluminium, Copper & Zinc) and purely plastic building-pipe makers (Plumbing & Sanitation).
- **Evidence required:** Disclosed crude steel and saleable volumes, EBITDA per tonne, captive iron-ore integration, or pipe/ferro-alloy tonnage in quarterly releases.
- **Related themes:** `thm_coal_mining_engineering`, `thm_building_materials`, `thm_water_wastewater`, `thm_industrial_consumables_materials`, `thm_heavy_civil_epc_roads`
- **Verified Dec 2026 NIFTY 500 candidate leads (17):** `TATASTEEL`, `JSWSTEEL`, `JINDALSTEL`, `SAIL`, `JSL`, `NSLNISP`, `VISL`, `SHYAMMETL`, `GPIL`, `GALLANTT`, `SARDAEN`, `LLOYDSME`, `JINDALSAW`, `WELCORP`, `APLAPOLLO`, `USHAMART`, `NAVA`

#### Aluminium, Copper & Zinc (`thm_aluminium_copper_zinc`)
- **Question:** Who mines, smelts and recycles the copper, aluminium, zinc and lead needed for electrification?
- **One-line thesis:** Primary and secondary non-ferrous metal producers supplying electrical-grade copper, rolled aluminium, galvanising zinc and recycled lead.
- **Inclusion rule:** Integrated miners, smelters, rollers, and secondary recyclers of aluminium, copper, zinc, silver, or lead.
- **Exclusion rule:** Exclude downstream wire and cable fabricators that pass copper/aluminium prices through without owning metal smelting or mining exposure.
- **Evidence required:** Disclosed metal production volumes, LME-linked realisations, alumina/smelter cost structure, or recycled metal tonnage.
- **Related themes:** `thm_transformer_grid_bottlenecks`, `thm_ev_components`, `thm_waste_collection_recycling`, `thm_wiring_power_distribution`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `HINDALCO`, `VAML`, `NATIONALUM`, `HINDZINC`, `HINDCOPPER`, `VEDL`, `GRAVITA`, `JAINREC`

#### Specialty & Industrial Chemicals (`thm_specialty_industrial_chemicals`)
- **Question:** Who synthesises fluorochemicals, soda ash, carbon black, aroma ingredients and custom intermediates?
- **One-line thesis:** Chemical manufacturers supplying fluoropolymers, refrigerants, industrial intermediates, carbon black, coal-tar pitch, adhesives and fragrance chemicals.
- **Inclusion rule:** Companies manufacturing specialised or basic industrial chemicals, fluorochemicals, battery-anode carbon materials, rubber carbon black, oleochemicals, or aroma chemicals.
- **Exclusion rule:** Exclude pure pharmaceutical formulation makers, pure fertiliser/agrochemical makers (Fertilisers & Crop Protection), and air-separation gas firms (Industrial Gases & Cryogenics).
- **Evidence required:** Disclosed specialty vs commodity chemical revenue split, export share, plant utilisation, and end-user industry mix in annual reports.
- **Related themes:** `thm_china_plus_one`, `thm_drug_outsourcing_cdmo_apis`, `thm_fertilisers_crop_protection`, `thm_industrial_gases_cryogenics`, `thm_falling_crude_oil`
- **Verified Dec 2026 NIFTY 500 candidate leads (19):** `SRF`, `NAVINFLUOR`, `FLUOROCHEM`, `AARTIIND`, `DEEPAKNTR`, `ATUL`, `TATACHEM`, `CLEAN`, `AETHER`, `ANURAS`, `JUBLINGREA`, `HSCL`, `PCBL`, `PRIVISCL`, `PIDILITIND`, `GODREJIND`, `ACUTAAS`, `DEEPAKFERT`, `GRASIM`

#### Industrial Gases & Cryogenics (`thm_industrial_gases_cryogenics`)
- **Question:** Who produces on-site oxygen, nitrogen and argon for steel mills and hospitals — and builds cryogenic tanks?
- **One-line thesis:** Air-separation gas suppliers running long-term on-site plants alongside makers of vacuum-insulated cryogenic tanks for industrial gases and LNG.
- **Inclusion rule:** Companies producing and piping industrial/medical gases (oxygen, nitrogen, argon, hydrogen) or engineering cryogenic storage, transport, and distribution tanks.
- **Exclusion rule:** Exclude natural-gas city utilities (Gas Pipelines, LNG & City Gas) and general chemical commodity producers.
- **Evidence required:** Disclosed gases vs project-engineering segment revenue, long-term on-site plant contracts, or cryogenic tank order backlogs.
- **Related themes:** `thm_steel_ferrous_pipes`, `thm_gas_pipelines_city_gas`, `thm_hospitals_clinical_care`, `thm_recurring_renewal_revenue`
- **Verified Dec 2026 NIFTY 500 candidate leads (2):** `LINDEINDIA`, `INOXINDIA`

### 11. Factories, Machinery & Defence (`fam_factories_defence` · `BUSINESS_ACTIVITY` · 7 LIVE)

> **Discovery question:** Which precision factories, wear-parts, heavy builders and defence suppliers underpin industrial capacity?

Robotics, precision engineering, industrial machinery and automation, factory wear consumables, heavy civil engineering, defence and shipbuilding, and export manufacturing.

#### Robotics (`thm_robotics`)
- **Question:** Which listed Indian companies build robot controls, automated warehouses, combat robots or robotic actuators?
- **One-line thesis:** Factory robot control systems, automated storage warehouses, unmanned combat robotics, self-driving software and emerging robotic actuators.
- **Inclusion rule:** Listed entities (or consolidated subsidiaries) building or supplying industrial robot controls, automated storage/retrieval systems (ASRS), autonomous unmanned robotics, or robotic actuators externally.
- **Exclusion rule:** Strictly exclude factories merely installing robots internally as adopters, software RPA back-office tools, foreign fellow subsidiaries, and divested robotics units (ABB India Robotics exited effective 1 March 2026).
- **Evidence required:** Primary filing confirmation of external robotics/autonomy products, order-book or segment disclosures, exact page citations, and post-divestiture continuity checks.
- **Related themes:** `thm_precision_engineering`, `thm_industrial_machinery_automation`, `thm_engineering_rd_embedded_software`, `thm_defence_aerospace_shipbuilding`, `thm_rare_earth_critical_derisking`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `SIEMENS`, `CRAFTSMAN`, `ZENTEC`, `BHARATFORG`, `TATAELXSI`, `SONACOMS`

#### Precision Engineering (`thm_precision_engineering`)
- **Question:** Who machines micron-tolerance gears, bearings, turbine blades, aerospace castings and roller screws?
- **One-line thesis:** Specialised metal-machining, forging, bearing and titanium-casting engineers supplying mobility, aerospace, energy and industrial drivetrains.
- **Inclusion rule:** Manufacturers of high-precision machined metal sub-assemblies, industrial bearings, precision bevel/helical gears, aerospace titanium castings, or nuclear/space actuators.
- **Exclusion rule:** Exclude commodity structural steel fabrication and bulk metal smelting.
- **Evidence required:** Disclosed precision-component customer qualifications, aerospace/energy/EV machining mix, export share, and audited segment revenue.
- **Related themes:** `thm_robotics`, `thm_ev_components`, `thm_datacentre_cooling_power`, `thm_defence_aerospace_shipbuilding`, `thm_industrial_machinery_automation`
- **Verified Dec 2026 NIFTY 500 candidate leads (12):** `SONACOMS`, `SCHAEFFLER`, `MTARTECH`, `BHARATFORG`, `AZAD`, `SANSERA`, `CRAFTSMAN`, `ELECON`, `TIMKEN`, `PTCIL`, `JYOTICNC`, `RKFORGE`

#### Industrial Machinery & Automation (`thm_industrial_machinery_automation`)
- **Question:** Who builds the turbines, compressors, cranes, pumps, engines, machine tools and controls inside Indian factories?
- **One-line thesis:** Capital-goods engineers supplying factory automation, industrial drives, steam turbines, compressors, gensets, cranes, machine tools and security systems.
- **Inclusion rule:** Capital-goods manufacturers building industrial machinery, process automation, drives, industrial power gensets, boilers, turbines, cranes, compressors, pumps, CNC machines, or building/industrial electronic security systems.
- **Exclusion rule:** Exclude pure civil construction contractors (Heavy Civil Engineering & Roads) and exclude ABB India's divested Robotics division (retaining ABB's continuing Electrification, Motion, and Automation segments on their own evidence).
- **Evidence required:** Audited capital-goods segment revenue, factory order inflows, executable order backlog, and aftermarket spares/service mix.
- **Related themes:** `thm_precision_engineering`, `thm_robotics`, `thm_industrial_consumables_materials`, `thm_installed_base_spare_parts`, `thm_order_book_to_cash`
- **Verified Dec 2026 NIFTY 500 candidate leads (19):** `ABB`, `SIEMENS`, `HONAUT`, `CUMMINSIND`, `THERMAX`, `TRITURBINE`, `TDPOWERSYS`, `KIRLOSENG`, `KIRLOSBROS`, `KSB`, `ELGIEQUIP`, `ACE`, `JYOTICNC`, `ELECON`, `BHEL`, `CGPOWER`, `HBLENGINE`, `CPPLUS`, `ESCORTS`

#### Industrial Consumables & Refractories (`thm_industrial_consumables_materials`)
- **Question:** Which unglamorous wear-parts and linings are continuously consumed inside mines, furnaces and factories?
- **One-line thesis:** Makers of high-chrome grinding media, mill liners, steel-furnace refractories, graphite electrodes, industrial abrasives, wire ropes and mining explosives.
- **Inclusion rule:** Manufacturers of recurring industrial wear-parts and process consumables replaced continuously during mining, electric-arc steelmaking, cement grinding, or heavy fabrication.
- **Exclusion rule:** Exclude one-time heavy capital machinery OEMs and bulk steel or metal producers.
- **Evidence required:** Disclosed recurring replacement demand share, tonnage shipped (grinding media, electrodes, refractories, explosives), and global mining/steel customer mix.
- **Related themes:** `thm_coal_mining_engineering`, `thm_steel_ferrous_pipes`, `thm_industrial_machinery_automation`, `thm_installed_base_spare_parts`
- **Verified Dec 2026 NIFTY 500 candidate leads (8):** `AIAENG`, `CARBORUNIV`, `RHIM`, `TEGA`, `GRAPHITE`, `HEGAM`, `USHAMART`, `SOLARINDS`

#### Heavy Civil Engineering & Roads (`thm_heavy_civil_epc_roads`)
- **Question:** Who engineers and constructs highways, toll roads, bridges, tunnels, refineries and public buildings?
- **One-line thesis:** Heavy EPC contractors and toll-road developers executing national highways, marine jetties, tunnels, transmission lines and civic projects.
- **Inclusion rule:** Listed civil engineering contractors, toll-road BOT/HAM operators, and industrial EPC consultancies executing large transport, water, refinery, power-grid, or public-building contracts.
- **Exclusion rule:** Exclude residential apartment developers selling flats directly to households (Housing Development).
- **Evidence required:** Disclosed executable order backlog by sector, toll-road concession traffic and collections, working-capital days, and execution conversion.
- **Related themes:** `thm_metro_urban_rail`, `thm_water_wastewater`, `thm_order_book_to_cash`, `thm_public_investment_slows`, `thm_building_materials`
- **Verified Dec 2026 NIFTY 500 candidate leads (13):** `LT`, `AFCONS`, `CEMPRO`, `NCC`, `NBCC`, `IRB`, `ENGINERSIN`, `KPIL`, `KEC`, `TECHNOE`, `IRCON`, `RVNL`, `RITES`

#### Defence, Aerospace & Shipbuilding (`thm_defence_aerospace_shipbuilding`)
- **Question:** Who builds military aircraft, naval warships, radars, missiles, munitions and counter-drone systems?
- **One-line thesis:** Defence primes, naval shipyards, radar and electronics specialists, munitions makers and aerospace suppliers with confirmed MoD and export programmes.
- **Inclusion rule:** Companies supplying military aircraft, naval vessels, tactical radars, avionics, missiles, ammunition, counter-UAS drones, artillery, or aerospace-qualified precision subsystems.
- **Exclusion rule:** Strictly distinguish confirmed production contracts and funded order backlogs from early prototypes, MoUs, or non-defence commercial IT vendors.
- **Evidence required:** Disclosed Ministry of Defence or allied export order books, platform delivery milestones, and defence segment revenue in annual filings.
- **Related themes:** `thm_robotics`, `thm_precision_engineering`, `thm_order_book_to_cash`, `thm_public_investment_slows`, `thm_semiconductor_packaging_esdm`
- **Verified Dec 2026 NIFTY 500 candidate leads (16):** `HAL`, `BEL`, `MAZDOCK`, `BDL`, `COCHINSHIP`, `GRSE`, `DATAPATTNS`, `ZENTEC`, `SOLARINDS`, `BHARATFORG`, `AZAD`, `PTCIL`, `MTARTECH`, `BEML`, `SWANCORP`, `LT`

#### Export Manufacturing & China+1 (`thm_china_plus_one`)
- **Question:** Which Indian manufacturers are winning confirmed global supply-chain orders diversified beyond China?
- **One-line thesis:** Export-oriented Indian precision, electronics, specialty-chemical and pharmaceutical manufacturers qualified as dual-source suppliers to global OEMs.
- **Inclusion rule:** Indian manufacturers disclosing material overseas manufacturing exports or verified global customer dual-sourcing qualifications across auto, aerospace, electronics, chemicals, or pharma.
- **Exclusion rule:** Exclude domestic-only firms repeating generic China+1 macro commentary in MD&A without actual export revenue or qualified global customer orders.
- **Evidence required:** Audited geographic export revenue (Ind-AS 108), global customer approvals, export-oriented factory capex, or confirmed multi-year overseas supply programmes.
- **Related themes:** `thm_semiconductor_packaging_esdm`, `thm_precision_engineering`, `thm_specialty_industrial_chemicals`, `thm_drug_outsourcing_cdmo_apis`, `thm_export_receipts_natural_hedges`
- **Verified Dec 2026 NIFTY 500 candidate leads (12):** `SONACOMS`, `SRF`, `NAVINFLUOR`, `FLUOROCHEM`, `PIIND`, `DIVISLAB`, `SYNGENE`, `KAYNES`, `SYRMA`, `BHARATFORG`, `SANSERA`, `DIXON`

### 12. Vehicles, Mobility & Rail (`fam_mobility_rail` · `BUSINESS_ACTIVITY` · 7 LIVE)

> **Discovery question:** Which parts are shared by petrol and electric vehicles, and who equips India's trains?

Passenger and commercial vehicles, two-wheelers and electric scooters, EV components, rare-earth-free motors, auto parts, tyres and batteries, railways, and railway braking systems.

#### Passenger & Commercial Vehicles (`thm_passenger_commercial_vehicles`)
- **Question:** Who builds India's passenger cars, SUVs, freight trucks and electric city buses?
- **One-line thesis:** Listed passenger-vehicle OEMs, commercial truck manufacturers and electric-bus builders serving domestic mobility, logistics and global exports.
- **Inclusion rule:** Original equipment vehicle manufacturers producing passenger cars, utility vehicles, light/medium/heavy commercial trucks, or diesel and electric buses.
- **Exclusion rule:** Keep pure two-wheeler OEMs in Two-Wheelers & Electric Mobility and keep Tier-1 suppliers in Auto Parts, Tyres & Batteries; respect Tata Motors' commercial (TMCV) vs passenger (TMPV) demerger.
- **Evidence required:** Disclosed wholesale vehicle unit volumes by category (PV, SUV, EV, MHCV, LCV, e-bus), domestic vs export mix, and powertrain share.
- **Related themes:** `thm_ev_components`, `thm_auto_parts_tyres_batteries`, `thm_vehicle_equipment_finance`, `thm_two_wheelers_electric_mobility`
- **Verified Dec 2026 NIFTY 500 candidate leads (11):** `MARUTI`, `M&M`, `HYUNDAI`, `TMPV`, `TMCV`, `ASHOKLEY`, `FORCEMOT`, `EICHERMOT`, `JBMA`, `OLECTRA`, `ESCORTS`

#### Two-Wheelers & Electric Mobility (`thm_two_wheelers_electric_mobility`)
- **Question:** Who manufactures the motorcycles, scooters and electric two-wheelers moving Indian commuters?
- **One-line thesis:** Mass-market and mid-weight motorcycle makers, electric-scooter manufacturers and three-wheeler mobility OEMs serving domestic and export riders.
- **Inclusion rule:** OEMs manufacturing motorcycles, petrol or electric scooters, three-wheelers, or cycles/light electric mobility vehicles.
- **Exclusion rule:** Exclude passenger car/truck OEMs without two-wheeler franchises and exclude component suppliers.
- **Evidence required:** Disclosed domestic and export two-wheeler/three-wheeler unit volumes, electric-scooter registrations, and rural vs urban demand mix.
- **Related themes:** `thm_ev_components`, `thm_auto_parts_tyres_batteries`, `thm_vehicle_equipment_finance`, `thm_passenger_commercial_vehicles`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `BAJAJ-AUTO`, `TVSMOTOR`, `HEROMOTOCO`, `EICHERMOT`, `ATHERENERG`, `OLAELEC`, `TIINDIA`

#### EV Components (`thm_ev_components`)
- **Question:** Who makes the electric drivetrains, motors, wiring harnesses, controllers and batteries inside EVs?
- **One-line thesis:** Tier-1 automotive specialists supplying BEV differentials, traction motors, e-axles, power electronics, high-voltage wiring and battery systems.
- **Inclusion rule:** Component manufacturers disclosing dedicated electric-vehicle powertrain, traction motor, inverter/controller, high-voltage wiring, or lithium-ion battery/BMS programmes.
- **Exclusion rule:** Exclude fleet EV operators and ICE-only exhaust or engine-valve suppliers without disclosed EV-specific components.
- **Evidence required:** Disclosed EV revenue share, EV order-book share (kept strictly distinct from current revenue), or battery/EV-component plant disclosures.
- **Related themes:** `thm_rare_earth_critical_derisking`, `thm_auto_parts_tyres_batteries`, `thm_semiconductor_packaging_esdm`, `thm_precision_engineering`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (13):** `SONACOMS`, `UNOMINDA`, `BOSCHLTD`, `MOTHERSON`, `MSUMI`, `KAYNES`, `SCHAEFFLER`, `EXIDEIND`, `ARE&M`, `ENDURANCE`, `SANSERA`, `MINDACORP`, `GABRIEL`

#### Rare-Earth-Free Motors (`thm_rare_earth_critical_derisking`)
- **Question:** Who engineers motors and local magnet supply chains that reduce reliance on Chinese heavy rare earths?
- **One-line thesis:** Motor engineers and critical-mineral developers building ferrite-assisted, induction and localised traction motors insulated from rare-earth magnet curbs.
- **Inclusion rule:** Companies actively engineering, testing, manufacturing, or localising magnet-free/ferrite-assisted motors, wound-rotor drives, industrial induction motors, or domestic rare-earth processing.
- **Exclusion rule:** Exclude companies merely listing Chinese magnet export curbs inside Risk Factors without active engineering or domestic supply-chain action.
- **Evidence required:** Primary filing disclosures of ferrite/magnet-free motor development, customer validation, induction motor production, or domestic mineral projects.
- **Related themes:** `thm_ev_components`, `thm_robotics`, `thm_china_plus_one`, `thm_coal_mining_engineering`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `SONACOMS`, `UNOMINDA`, `CGPOWER`, `GMDCLTD`, `BOSCHLTD`, `ABB`

#### Auto Parts, Tyres & Batteries (`thm_auto_parts_tyres_batteries`)
- **Question:** Which tyres, batteries, brakes, suspensions, glass and wiring are needed across both petrol and electric vehicles?
- **One-line thesis:** Tyre manufacturers, lead-acid and lithium battery makers, vehicle braking and suspension suppliers, automotive glass, castings and wiring-harness specialists.
- **Inclusion rule:** Tier-1 and Tier-2 automotive component, tyre, and automotive battery manufacturers supplying OEM assembly lines and the replacement aftermarket.
- **Exclusion rule:** Keep commercial truck braking makers (e.g., ZF Commercial Vehicle Control Systems) distinct from railway braking systems; separate ICE-exposed legacy parts cleanly in Transition Watch.
- **Evidence required:** Disclosed OEM vs replacement aftermarket revenue, content per vehicle, product-line mix (tyres, batteries, brakes, lighting, castings), and customer diversification.
- **Related themes:** `thm_ev_components`, `thm_passenger_commercial_vehicles`, `thm_two_wheelers_electric_mobility`, `thm_falling_crude_oil`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (27):** `MRF`, `APOLLOTYRE`, `BALKRISIND`, `CEATLTD`, `JKTYRE`, `EXIDEIND`, `ARE&M`, `MOTHERSON`, `MSUMI`, `BOSCHLTD`, `UNOMINDA`, `ENDURANCE`, `MINDACORP`, `GABRIEL`, `CIEINDIA`, `BELRISE`, `ASAHIINDIA`, `SHRIPISTON`, `TENNIND`, `ZFCVINDIA`, `RKFORGE`, `SANSERA`, `BHARATFORG`, `CRAFTSMAN`, `SCHAEFFLER`, `TIINDIA`, `JBMA`

#### Railways & Metros (`thm_railway_modernisation` · Parent of 1 subthemes)
- **Question:** Who builds modern trainsets, freight wagons, locomotives, Kavach signalling and rail corridors?
- **One-line thesis:** Rolling-stock makers, traction and signalling suppliers, rail builders, financiers and container-train operators upgrading Indian Railways.
- **Inclusion rule:** Companies manufacturing trains, wagons, rail propulsion, Kavach anti-collision signalling, or railway subsystems, or executing rail infrastructure, financing, ticketing, and container rail operations.
- **Exclusion rule:** Exclude general freight shippers merely sending cargo by train, and keep divested railway divisions (such as Escorts Kubota's Railway Equipment Division transferred to Sona Comstar) archived as exited rather than active.
- **Evidence required:** Disclosed Indian Railways or metro rolling-stock/signalling/EPC order books, wagon delivery volumes, or dedicated rail-division revenues.
- **Related themes:** `thm_railway_braking_systems`, `thm_metro_urban_rail`, `thm_heavy_civil_epc_roads`, `thm_infrastructure_power_finance`, `thm_public_investment_slows`
- **Navigable subthemes (1):** Railway Braking Systems (`thm_railway_braking_systems`)
- **Verified Dec 2026 NIFTY 500 candidate leads (16):** `SIEMENS`, `SONACOMS`, `ABB`, `TITAGARH`, `JWL`, `BEML`, `CGPOWER`, `HBLENGINE`, `CONCOR`, `RVNL`, `IRCON`, `RITES`, `IRFC`, `IRCTC`, `RAILTEL`, `BHEL`
- **Out-of-index roster note:** Texmaco Rail & Engineering (TEXRAIL) is a domestic freight-wagon peer outside the official Dec 23, 2026 NIFTY 500 snapshot; Escorts Kubota divested its Railway Equipment Division to Sona Comstar (SONACOMS).

#### Railway Braking Systems (`thm_railway_braking_systems` · Child of `thm_railway_modernisation`)
- **Question:** Who supplies the pneumatic, electro-pneumatic and disc braking systems that stop India's trains safely?
- **One-line thesis:** Specialised railway-subsystem engineers manufacturing train brake systems, brake discs, couplers and suspension gear for locomotives, coaches and freight wagons.
- **Inclusion rule:** Companies disclosing direct manufacturing and Indian Railways/metro qualification of railway braking systems, brake discs, or integrated rail-safety braking subsystems.
- **Exclusion rule:** Strictly exclude commercial truck/bus air-brake suppliers (such as ZF Commercial Vehicle Control Systems) and divested former owners of railway brake divisions (such as Escorts Kubota post-transfer to Sona Comstar).
- **Evidence required:** Disclosed railway braking division revenue, RDSO approvals, brake-system order books, or railway-braking subsidiary/JV financial disclosures.
- **Related themes:** `thm_railway_modernisation`, `thm_metro_urban_rail`, `thm_precision_engineering`, `thm_installed_base_spare_parts`
- **Verified Dec 2026 NIFTY 500 candidate leads (2):** `SONACOMS`, `JWL`

### 13. Ports, Shipping & Logistics (`fam_ports_logistics` · `BUSINESS_ACTIVITY` · 2 LIVE)

> **Discovery question:** Who owns physical port and rail terminals, and who charges per parcel or distributed unit?

Deep-water ports, maritime shipping, container rail freight, parcel delivery networks, and national technology and commodity distribution.

#### Ports & Maritime Trade (`thm_ports_maritime_shipping`)
- **Question:** Who owns deep-water container and bulk ports, liquid terminals and ocean-going cargo fleets?
- **One-line thesis:** Private port concessionaires, liquid-and-gas port terminal operators and commercial tanker and bulk-carrier shipping lines moving India's seaborne trade.
- **Inclusion rule:** Companies owning or operating commercial maritime port concessions, coastal liquid/LPG storage terminals, or ocean-going dry-bulk, tanker, and container vessels.
- **Exclusion rule:** Exclude naval warship builders (Defence, Aerospace & Shipbuilding) and purely inland parcel couriers.
- **Evidence required:** Disclosed port cargo throughput (MMT / TEUs), berth concessions, terminal tankage capacity, or shipping fleet deadweight tonnage and charter rates.
- **Related themes:** `thm_rail_express_freight_distribution`, `thm_gas_pipelines_city_gas`, `thm_china_plus_one`, `thm_oil_gas_exploration_refining`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `ADANIPORTS`, `JSWINFRA`, `GESHIP`, `SCI`, `AEGISLOG`, `AEGISVOPAK`

#### Freight, Parcels & Tech Distribution (`thm_rail_express_freight_distribution`)
- **Question:** Who moves containers inland by rail, delivers e-commerce parcels and distributes IT hardware nationwide?
- **One-line thesis:** Inland container rail operators, national express parcel-delivery networks and large-scale technology and commodity supply-chain distributors.
- **Inclusion rule:** Companies operating inland container rail depots, express parcel and part-truckload logistics networks, or national multi-brand technology/commodity wholesale distribution.
- **Exclusion rule:** Exclude port concessionaires (Ports & Maritime Trade) and quick-commerce grocery apps (Quick Commerce & Food Delivery).
- **Evidence required:** Disclosed TEU rail container volumes, express parcel shipments, part-truckload tonnage, or IT-hardware distribution gross turnover and working-capital days.
- **Related themes:** `thm_ports_maritime_shipping`, `thm_railway_modernisation`, `thm_online_marketplaces_classifieds`, `thm_home_appliances_electronics`
- **Verified Dec 2026 NIFTY 500 candidate leads (4):** `CONCOR`, `DELHIVERY`, `REDINGTON`, `MMTC`

### 14. Chips, Electronics & Data Centres (`fam_chips_digital_infra` · `BUSINESS_ACTIVITY` · 2 LIVE)

> **Discovery question:** Who packages semiconductors, assembles complex electronics, and powers high-density data centres?

Domestic semiconductor packaging and complex electronics assembly alongside data-centre power, fuel cells, switchgear, servers, and thermal cooling.

#### Semiconductor Packaging (`thm_semiconductor_packaging_esdm`)
- **Question:** Who is building India's first chip-packaging plants and complex industrial electronics assembly lines?
- **One-line thesis:** Domestic chip packaging and testing entrants and complex contract electronics makers supplying auto, industrial, telecom and defence OEMs.
- **Inclusion rule:** Companies operating approved domestic semiconductor packaging/testing plants or complex printed-circuit-board and box-build electronics manufacturing services (EMS).
- **Exclusion rule:** Exclude pure software companies, consumer electronics retailers, and companies buying chips without operating assembly or packaging lines.
- **Evidence required:** Disclosed India Semiconductor Mission (ISM) or PLI approvals, OSAT facility milestones, PCB/box-build revenue, and sector-wise EMS order book.
- **Related themes:** `thm_china_plus_one`, `thm_ev_components`, `thm_datacentre_cooling_power`, `thm_home_appliances_electronics`, `thm_defence_aerospace_shipbuilding`
- **Verified Dec 2026 NIFTY 500 candidate leads (7):** `KAYNES`, `CGPOWER`, `SYRMA`, `DIXON`, `AMBER`, `BEL`, `DATAPATTNS`

#### Data-Centre Power & Cooling (`thm_datacentre_cooling_power`)
- **Question:** Who supplies backup power, fuel cells, switchgear, cooling chillers, servers and campuses for data centres?
- **One-line thesis:** Suppliers of backup gensets, fuel-cell assemblies, switchgear, precision cooling chillers, AI servers, network integration and colocation space for data centres.
- **Inclusion rule:** Companies disclosing verified revenue, orders, or capacity serving data-centre electrical distribution, backup generation, fuel-cell assemblies, precision cooling, AI servers, network infrastructure, or colocation campuses.
- **Exclusion rule:** Exclude enterprise IT software firms that merely rent cloud capacity, and never assume all fuel-cell or chiller revenue goes to AI data centres without explicit issuer disclosure.
- **Evidence required:** Disclosed data-centre order inflows, colocation MW capacity, AI server revenue, or verified customer end-use filings (distinguishing clean-energy fuel cells from proven AI end use).
- **Related themes:** `thm_transformer_grid_bottlenecks`, `thm_cooling_heat_resilience`, `thm_precision_engineering`, `thm_urban_connectivity`, `thm_it_consulting_cloud_services`
- **Verified Dec 2026 NIFTY 500 candidate leads (14):** `MTARTECH`, `ABB`, `CUMMINSIND`, `SIEMENS`, `ENRIN`, `HONAUT`, `BLUESTARCO`, `VOLTAS`, `KIRLOSENG`, `SCHNEIDER`, `ANANTRAJ`, `NETWEB`, `BBOX`, `TECHNOE`

### 15. Software, Engineering & Outsourcing (`fam_software_services` · `BUSINESS_ACTIVITY` · 3 LIVE)

> **Discovery question:** Who earns per engineer, per software licence, or per processed healthcare and enterprise workflow?

IT consulting and cloud engineering, embedded product engineering R&D, and specialised healthcare and enterprise business process outsourcing.

#### IT Services & Cloud Engineering (`thm_it_consulting_cloud_services`)
- **Question:** Who builds, migrates and maintains global enterprise software, cloud platforms and AI analytics?
- **One-line thesis:** Indian technology consulting, cloud transformation, enterprise application and AI decision-analytics firms serving global banks, retailers and manufacturers.
- **Inclusion rule:** Listed IT services, cloud systems-integration, and enterprise data/AI analytics firms earning time-and-materials, managed-services, or fixed-price software engineering revenue.
- **Exclusion rule:** Keep embedded hardware/automotive R&D specialists in Engineering R&D & Embedded Software and pure core-banking product vendors in Financial Software & Infrastructure.
- **Evidence required:** Disclosed total contract value (TCV) deal wins, vertical and geographic revenue mix, utilisation, and AI/cloud modernisation disclosures.
- **Related themes:** `thm_engineering_rd_embedded_software`, `thm_financial_software_infrastructure`, `thm_healthcare_enterprise_bpm`, `thm_rupee_weakens`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (15):** `TCS`, `INFY`, `HCLTECH`, `WIPRO`, `TECHM`, `LTM`, `PERSISTENT`, `COFORGE`, `MPHASIS`, `HEXT`, `BSOFT`, `ZENSARTECH`, `FRACTAL`, `BBOX`, `NETWEB`

#### Engineering R&D & Embedded Software (`thm_engineering_rd_embedded_software`)
- **Question:** Who writes the embedded software inside electric cars, aircraft, telecom gear and medical devices?
- **One-line thesis:** Pure-play engineering R&D firms developing self-driving vehicle software, battery firmware, mechanical CAD design and embedded product electronics for global OEMs.
- **Inclusion rule:** Engineering research and development (ER&D) service providers earning primary revenue from embedded automotive/aerospace/medical/industrial product software and design engineering.
- **Exclusion rule:** Exclude generalist enterprise ERP/back-office IT consultancies unless ER&D is a separately disclosed material vertical.
- **Evidence required:** Disclosed ER&D segment revenue, automotive/aerospace/telecom engineering mix, multi-year OEM design wins, and net export receipts.
- **Related themes:** `thm_robotics`, `thm_ev_components`, `thm_it_consulting_cloud_services`, `thm_rupee_weakens`
- **Verified Dec 2026 NIFTY 500 candidate leads (6):** `KPITTECH`, `TATAELXSI`, `LTTS`, `TATATECH`, `CYIENT`, `PERSISTENT`

#### Healthcare & Business Outsourcing (`thm_healthcare_enterprise_bpm`)
- **Question:** Who processes US hospital billing, clinical notes, financial operations and citizen service workflows?
- **One-line thesis:** Specialised business-process outsourcers running US healthcare billing, insurer claims, financial analytics and citizen service workflows.
- **Inclusion rule:** Listed BPM and specialised operations-outsourcing firms earning per-transaction, per-claim, or dedicated-team fees across healthcare payers/providers, financial markets, or citizen services.
- **Exclusion rule:** Exclude general IT application-development outsourcers unless BPM operations are the defining business model.
- **Evidence required:** Disclosed vertical BPM revenue (US healthcare payer/provider, BFSI ops, visa/citizen processing), client retention, and offshore delivery mix.
- **Related themes:** `thm_it_consulting_cloud_services`, `thm_airlines_airports_travel`, `thm_rupee_weakens`, `thm_disruption_ai_ev_digital`
- **Verified Dec 2026 NIFTY 500 candidate leads (5):** `IKS`, `SAGILITY`, `FSL`, `ECLERX`, `BLS`

### 16. Ownership & Capital Allocation (`fam_ownership_capital` · `BUSINESS_ACTIVITY` · 1 LIVE)

> **Discovery question:** When a listed company mainly owns subsidiary stakes, which operating assets sit underneath?

Listed investment holding companies, financial conglomerates, and diversified industrial incubators owning stakes in operating subsidiaries.

#### Holding Companies & Investment Groups (`thm_holding_companies_investment_groups`)
- **Question:** When a listed company mainly owns subsidiary or group stakes, what operating businesses sit underneath?
- **One-line thesis:** Core investment companies, financial conglomerates and industrial incubators whose value reflects dividends and ownership stakes in underlying operating businesses.
- **Inclusion rule:** RBI-registered Core Investment Companies (CICs), listed group holding companies, diversified financial parents, and listed corporate incubators whose primary economic activity is owning and capitalising subsidiary stakes.
- **Exclusion rule:** Exclude standalone operating companies with minor treasury portfolios; always disclose the exact subsidiary ownership percentages and distinguish consolidated vs associate holdings.
- **Evidence required:** Audited Form AOC-1 subsidiary/associate schedule, exact ownership percentages, dividend income, and consolidated vs standalone asset breakdown.
- **Related themes:** `thm_life_insurance_retirement`, `thm_health_motor_insurance`, `thm_small_business_invoice_finance`, `thm_deposits_everyday_banking`
- **Verified Dec 2026 NIFTY 500 candidate leads (11):** `BAJAJHLDNG`, `BAJAJFINSV`, `CHOLAHLDNG`, `ABCAPITAL`, `JIOFIN`, `TATAINVEST`, `AIIL`, `MFSL`, `GODREJIND`, `ADANIENT`, `VEDL`
- **Out-of-index roster note:** Maharashtra Scooters (MAHSCOOTER) is a Bajaj-group holding entity outside the official Dec 23, 2026 NIFTY 500 snapshot.

### 17. How Cash Moves (`fam_how_cash_moves` · `FINANCIAL_CHARACTERISTIC` · 8 LIVE)

> **Discovery question:** Which non-financial businesses collect cash upfront, defend margins, or earn recurring aftermarket revenue?

Optional multi-year accounting collections across industries (Financial Themes B01-B20). Strictly secondary and excluded for banks, NBFCs, insurers, and brokers.

#### Customers Pay First (`thm_customers_pay_first` · `B01`)
- **Question:** Which businesses collect advances, subscriptions or upfront payments before delivering the service?
- **One-line thesis:** Non-financial businesses with recurring customer advances, deferred subscription revenue or milestone prepayments that fund operations upfront.
- **Inclusion rule:** Non-financial companies disclosing recurring contract liabilities, deferred subscription revenue, or structural customer advances across 3 to 5 comparable consolidated fiscal years.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly excluded for banks, NBFCs, insurers, and brokers. Exclude one-off project advances that reverse sharply on completion.
- **Evidence required:** Audited consolidated Ind-AS 115 contract-liability and deferred-revenue notes over 3 to 5 years alongside renewal or execution stability.
- **Related themes:** `thm_negative_operating_wc`, `thm_recurring_renewal_revenue`, `thm_online_marketplaces_classifieds`, `thm_order_book_to_cash`
- **Multi-year rule (`B01`):** Recurring Contract Liabilities (Customer Advances + Deferred Revenue) / Operating Revenue, tested for persistence over 3-5 consolidated years (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** A one-off project advance or single bulk milestone receipt can reverse sharply in the next year and does not indicate structural upfront collection.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (9):** `NAUKRI`, `INDIAMART`, `BEL`, `HAL`, `MAZDOCK`, `LT`, `SIEMENS`, `ABB`, `INDIGO`

#### Negative Operating Working Capital (`thm_negative_operating_wc` · `B03`)
- **Question:** Which non-financial companies run with operating current liabilities structurally exceeding operating current assets?
- **One-line thesis:** Businesses whose average operating current assets stay below average operating current liabilities across multiple years without stretching overdue supplier bills.
- **Inclusion rule:** Non-financial companies where published average operating current assets (inventory + trade receivables + operating advances) minus operating current liabilities (trade payables + contract liabilities + operating accruals) is negative across 3 to 5 comparable consolidated years, passing anti-distress checks.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly excluded for banks, NBFCs, insurers, and brokers. Split strictly from Pricing Power — early collection does not prove pricing power. Never alias positive working capital as disciplined working capital.
- **Evidence required:** Multi-year consolidated balance-sheet operating working capital calculation (showing exact components and window), MCA Schedule III trade-payables ageing check (>180 days), and CARO 2020 clean-default verification.
- **Related themes:** `thm_customers_pay_first`, `thm_pricing_power`, `thm_personal_home_care`, `thm_packaged_foods_beverages`
- **Multi-year rule (`B03`):** Average Operating Current Assets (Inventory + Trade Receivables + Other Operating Current Assets) minus Average Operating Current Liabilities (Trade Payables + Contract Liabilities + Other Operating Current Liabilities) < 0 across 3-5 consolidated years (3 to 5 comparable audited consolidated fiscal years (using average opening/closing balances where available))
- **False-positive guard:** Negative cash conversion days (CCC) and negative balance-sheet operating working capital are distinct measures; delayed vendor payments or financial distress can make working capital look artificially negative.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (7):** `HINDUNILVR`, `NESTLEIND`, `COLPAL`, `BRITANNIA`, `MARUTI`, `BAJAJ-AUTO`, `INDIGO`

#### Net Cash Businesses (`thm_net_cash_businesses` · `B09`)
- **Question:** Which non-financial companies retain more unrestricted cash and liquid investments than total borrowings?
- **One-line thesis:** Debt-light non-financial businesses keeping unrestricted cash and liquid investments consistently above borrowings and lease liabilities across multiple years.
- **Inclusion rule:** Non-financial companies whose unrestricted cash and current liquid investments exceed total borrowings (explicitly showing lease-liability treatment under Ind-AS 116) over 3 to 5 consolidated fiscal years.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly excluded for banks, NBFCs, insurers, and brokers. Exclude client settlement money, escrow/restricted cash, or temporary cash spikes from a recent equity raise or asset sale.
- **Evidence required:** Audited consolidated cash and liquid-investment notes (excluding restricted/earmarked client funds), total debt + Ind-AS 116 lease reconciliation, and 3-5 year history.
- **Related themes:** `thm_negative_operating_wc`, `thm_rates_remain_high`, `thm_it_consulting_cloud_services`, `thm_diagnostic_labs`
- **Multi-year rule (`B09`):** Unrestricted Cash & Cash Equivalents + Unrestricted Liquid Investments minus (Total Borrowings + Disclosed Lease Liabilities shown transparently) > 0 over 3-5 consolidated years (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** Restricted customer funds, clearing/settlement float, escrow balances, or cash sitting idle right after a fresh IPO/QIP equity raise can masquerade as self-generated net cash.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `TCS`, `INFY`, `ABB`, `SIEMENS`, `HAL`, `BEL`, `ZENTEC`, `LALPATHLAB`, `DIVISLAB`, `MARUTI`

#### Pricing Power (`thm_pricing_power` · `B12`)
- **Question:** Which businesses raised prices through raw-material inflation without losing volume or market share?
- **One-line thesis:** Branded or technically differentiated businesses demonstrating real price realisation, stable volumes and resilient gross margins across an input-cost shock.
- **Inclusion rule:** Non-financial companies showing documented price increases alongside resilient volumes, sustained market share, and stable gross margins through a multi-year raw-material inflation cycle.
- **Exclusion rule:** Never satisfies primary business coverage. Split strictly from Negative Operating Working Capital — a premium brand can demonstrate pricing power while carrying months of inventory. Exclude one-year margin bumps caused purely by cheaper commodities or temporary mix shifts.
- **Evidence required:** 3 to 5 year consolidated gross-margin and volume-growth record across an input-cost cycle, paired with primary-filing price-realisation commentary.
- **Related themes:** `thm_negative_operating_wc`, `thm_personal_home_care`, `thm_packaged_foods_beverages`, `thm_housing_aftercare`, `thm_inflation_rises`
- **Multi-year rule (`B12`):** Multi-year gross margin resilience paired with non-negative volume growth and disclosed price realisations during an input-cost shock (3-5 comparable consolidated years) (3 to 5 comparable audited consolidated fiscal years spanning at least one input-cost inflation cycle)
- **False-positive guard:** Temporary gross-margin expansion driven solely by falling commodity input prices or a one-off product-mix shift is not pricing power.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (8):** `PIDILITIND`, `COLPAL`, `NESTLEIND`, `BRITANNIA`, `ASIANPAINT`, `TITAN`, `EICHERMOT`, `PAGEIND`

#### Recurring & Renewal Revenue (`thm_recurring_renewal_revenue` · `B14`)
- **Question:** Which businesses earn contracted subscription, licence renewal, rental or annual maintenance income?
- **One-line thesis:** Software, data, exchange, depository, industrial-gas and commercial-lease businesses where contracted renewals repeat automatically year after year.
- **Inclusion rule:** Companies disclosing recurring subscription, SaaS, software maintenance, annual issuer custody, commercial lease, or multi-year contracted service revenue separately from one-time sales.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly separate contracted recurring revenue from habitual repeat consumer purchases (e.g., toothpaste) or a finite multi-year construction order book.
- **Evidence required:** Audited Ind-AS 115 disaggregation of recurring/subscription/maintenance/lease revenue, renewal or retention rates, and contract tenor.
- **Related themes:** `thm_customers_pay_first`, `thm_installed_base_spare_parts`, `thm_financial_software_infrastructure`, `thm_demat_securities_records`, `thm_rental_offices_retail_space`
- **Multi-year rule (`B14`):** Disclosed Contracted Subscription, Maintenance, Annual Issuer, or Lease Rental Revenue / Total Operating Revenue across 3-5 consolidated years (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** Habitual repeat consumer purchases (FMCG staples) and a finite EPC construction order book are different from contracted recurring or renewal revenue.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (11):** `OFSS`, `INTELLECT`, `CDSL`, `CAMS`, `KFINTECH`, `NAUKRI`, `INDIAMART`, `LINDEINDIA`, `EMBASSY`, `BIRET`, `BAGMANE`

#### Installed Base & Spare Parts (`thm_installed_base_spare_parts` · `B15`)
- **Question:** Which equipment makers earn high-margin aftermarket service, consumables and spare-part sales for decades?
- **One-line thesis:** Industrial machinery, turbine, engine, compressor, railway-subsystem and medical-device makers earning recurring revenue after initial equipment delivery.
- **Inclusion rule:** Manufacturers disclosing aftermarket spare parts, maintenance contracts, consumables, or refurbishment revenue alongside an installed operating base.
- **Exclusion rule:** Never satisfies primary business coverage. Having a large installed base of machines does not automatically prove the original manufacturer captures aftermarket service revenue — third-party workshops often win it.
- **Evidence required:** Audited or investor-deck breakout of aftermarket/spares/services/consumables share of revenue across 3 to 5 years.
- **Related themes:** `thm_industrial_machinery_automation`, `thm_industrial_consumables_materials`, `thm_recurring_renewal_revenue`, `thm_housing_aftercare`
- **Multi-year rule (`B15`):** Disclosed Aftermarket Spares, Service, Refurbishment, or Proprietary Consumables Revenue / Total Operating Revenue over 3-5 consolidated years (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** A large installed base of equipment does not guarantee the original manufacturer captures ongoing service or spare-part revenue if unbranded local mechanics supply replacements.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `TRITURBINE`, `ELGIEQUIP`, `CUMMINSIND`, `THERMAX`, `ABB`, `SIEMENS`, `KSB`, `AIAENG`, `TEGA`, `CARBORUNIV`

#### Order Book to Cash (`thm_order_book_to_cash` · `B17`)
- **Question:** Which project and defence builders turn announced backlogs into invoiced revenue and actual cash receipts?
- **One-line thesis:** Capital-goods, grid, railway, defence and EPC builders tracked on executable order backlogs, milestone billing and real operating-cash collection.
- **Inclusion rule:** Order-book businesses disclosing firm executable backlog (separate from lifetime framework estimates), execution conversion rate, unbilled revenue/contract assets, and actual cash collections over 3 to 5 years.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly excluded for banks, NBFCs, insurers, and brokers. Multi-year lifetime framework estimates or unsigned MoUs must never be treated as next year's revenue.
- **Evidence required:** Disclosed firm order backlog, execution timeline, contract assets (unbilled revenue), receivable days, and cumulative operating cash flow vs EBITDA.
- **Related themes:** `thm_heavy_civil_epc_roads`, `thm_defence_aerospace_shipbuilding`, `thm_transformer_grid_bottlenecks`, `thm_public_investment_slows`, `thm_customers_pay_first`
- **Multi-year rule (`B17`):** Executable Firm Order Backlog / Trailing Revenue paired with Contract Assets (Unbilled Revenue) trend and multi-year OCF / EBITDA conversion (3-5 consolidated years) (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** Multi-year lifetime OEM programme estimates or non-binding framework announcements can be mistaken for next year's guaranteed revenue while unbilled receivables silently pile up.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `LT`, `BEL`, `HAL`, `SIEMENS`, `ABB`, `ENRIN`, `POWERINDIA`, `CUMMINSIND`, `TRITURBINE`, `CGPOWER`

#### Export Receipts & Natural Hedges (`thm_export_receipts_natural_hedges` · `B20`)
- **Question:** Which exporters match foreign-currency earnings against imported inputs, foreign debt and hedges?
- **One-line thesis:** Net foreign-exchange earners verified through audited currency-sensitivity notes and foreign-currency inflow versus outflow matching.
- **Inclusion rule:** Non-financial companies disclosing net foreign-currency earnings, imported raw-material offsets, foreign-currency borrowings, and hedge policies in Ind-AS 107 notes across 3 to 5 years.
- **Exclusion rule:** Never satisfies primary business coverage. Gross export revenue share alone cannot measure net currency exposure when raw materials, overseas payroll, or USD debt offset export inflows.
- **Evidence required:** Audited Ind-AS 107 currency-sensitivity table, foreign-exchange earned vs outgo (Section 134(3)(m)), and hedge/borrowing currency split.
- **Related themes:** `thm_rupee_weakens`, `thm_china_plus_one`, `thm_it_consulting_cloud_services`, `thm_drug_outsourcing_cdmo_apis`
- **Multi-year rule (`B20`):** Foreign-Currency Revenue minus (Foreign-Currency Raw Materials, Overseas Operating Costs, and Unhedged Foreign-Currency Debt Service), corroborated by Ind-AS 107 sensitivity tables over 3-5 years (3 to 5 comparable audited consolidated fiscal years)
- **False-positive guard:** High gross export share alone can overstate currency gain if a company imports key feedstocks in dollars, runs large onsite foreign payrolls, or carries unhedged foreign debt.
- **Excluded sectors:** Commercial Banks, Small Finance Banks, NBFCs, Housing Finance Companies, Life & General Insurers, Reinsurers, Stockbrokers & Clearing Entities
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `TCS`, `INFY`, `HCLTECH`, `KPITTECH`, `TATAELXSI`, `DIVISLAB`, `SONACOMS`, `SRF`, `DRREDDY`, `BHARATFORG`

### 18. What Could Change (`fam_what_could_change` · `MACRO_SCENARIO` · 8 LIVE)

> **Discovery question:** When interest rates, crude oil, gold, the rupee, or technology shifts, how do cash flows respond?

Optional conditional economic and transition scenarios (Financial Themes C01-C10 & Transition Watch), each pairing transmission paths with counterforces and failure conditions.

#### Crude Falls (`thm_falling_crude_oil` · `C06`)
- **Question:** When Brent crude oil falls, whose fuel and chemical raw-material bills drop — and what can offset it?
- **One-line thesis:** Scenario lens tracking airlines, paint makers, adhesive producers, tyre makers and downstream refiners when petroleum-linked costs ease.
- **Inclusion rule:** Downstream fuel or petrochemical-derivative users with audited Schedule III cost sensitivity to crude oil, paired with upstream counter-exposure notes.
- **Exclusion rule:** Never satisfies primary business coverage. Never a commodity or stock-price forecast. Exclude upstream oil producers whose realisations fall when crude declines unless shown explicitly as an inverse sensitivity.
- **Evidence required:** Audited Schedule III Cost of Materials / ATF fuel share of expenses, inventory-holding period, and pass-through/fare-pricing disclosures.
- **Related themes:** `thm_oil_gas_exploration_refining`, `thm_airlines_airports_travel`, `thm_housing_aftercare`, `thm_auto_parts_tyres_batteries`, `thm_pricing_power`
- **Shock (`C06`):** Sustained decline in global Brent crude oil and petroleum-derivative prices.
- **Transmission path:** Lowers aviation turbine fuel (ATF) expense for airlines, crude-linked monomers and solvents for paints and adhesives, synthetic rubber and carbon-black costs for tyres, and crude feedstock costs for downstream marketing refiners; lowers upstream oil realisations.
- **Time horizon:** Immediate (0-1 quarter) for airline ATF and refiners; 1-2 quarters for paint, adhesive, and tyre gross margins as existing inventory clears.
- **Counterforce:** Inventory valuation losses on higher-cost stocks already on hand, competitive airfare or product price cuts passing savings to customers, rupee depreciation raising landed INR crude cost, and contractual pass-through clauses.
- **Failure condition:** Fails to widen margins if crude falls due to a severe demand slump that collapses ticket/volume demand, if aggressive rivals cut prices immediately, or if excise taxes absorb the drop.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `INDIGO`, `ASIANPAINT`, `BERGEPAINT`, `PIDILITIND`, `MRF`, `APOLLOTYRE`, `CEATLTD`, `BPCL`, `HINDPETRO`, `IOC`

#### Rates Remain High (`thm_rates_remain_high` · `C01`)
- **Question:** When policy and bond yields stay elevated, who faces higher rollover costs and who benefits from surplus cash?
- **One-line thesis:** Scenario lens examining floating-rate debt renewals, wholesale-funded NBFC margins, homebuyer EMI affordability and net-cash treasury yields.
- **Inclusion rule:** Companies with audited Ind-AS 107 interest-rate sensitivity, material wholesale debt rollovers, rate-sensitive residential demand, or material net-cash treasury income.
- **Exclusion rule:** Never satisfies primary business coverage. Never predicts RBI policy moves. Distinguish locked-in fixed-rate borrowers from floating-rate borrowers.
- **Evidence required:** Audited Ind-AS 107 interest-rate sensitivity tables, fixed vs floating borrowing splits, debt maturity profile, and CASA deposit costs.
- **Related themes:** `thm_rates_fall`, `thm_home_loans`, `thm_housing_development`, `thm_deposits_everyday_banking`, `thm_net_cash_businesses`
- **Shock (`C01`):** Policy interest rates and domestic bond yields remain elevated for an extended period.
- **Transmission path:** Raises borrowing costs as maturing fixed-rate bonds and floating bank lines renew, lifts term-deposit competition for banks, raises monthly EMIs for home and vehicle buyers, and boosts treasury interest earned by net-cash businesses.
- **Time horizon:** Immediate (0-2 quarters) on floating loans and near-term commercial paper; 1-3 years as multi-year fixed-rate NCDs and term deposits reprice.
- **Counterforce:** Locked-in fixed-rate long-tenor borrowings, low-cost CASA savings franchises, surplus unrestricted cash, and strong household wage growth offsetting higher EMIs.
- **Failure condition:** Fails to pressure borrowers if a firm carries net cash or fixed-rate long-maturity funding, or fails to slow housing demand when urban household incomes grow faster than EMI costs.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (9):** `BAJFINANCE`, `LICHSGFIN`, `CHOLAFIN`, `SHRIRAMFIN`, `DLF`, `GODREJPROP`, `HDFCBANK`, `SBIN`, `TCS`

#### Rates Fall (`thm_rates_fall` · `C02`)
- **Question:** When interest rates decline, which resets first — a lender's loan yield or its deposit cost?
- **One-line thesis:** Scenario lens tracing external-benchmark loan repricing lags, fixed-rate NBFC funding relief and lower household mortgage and vehicle EMIs.
- **Inclusion rule:** Banks, housing/vehicle NBFCs, and rate-sensitive developers with disclosed EBLR/MCLR loan-reset profiles, deposit maturity lags, or fixed-vs-floating asset-liability splits.
- **Exclusion rule:** Never satisfies primary business coverage. Never assume every bank benefits immediately from a rate cut — RBI transmission data shows fresh and outstanding deposit rates move at different speeds.
- **Evidence required:** Disclosed floating vs fixed loan mix (EBLR/MCLR share), deposit repricing maturity buckets, and funding-mix disclosures from quarterly presentations.
- **Related themes:** `thm_rates_remain_high`, `thm_deposits_everyday_banking`, `thm_home_loans`, `thm_vehicle_equipment_finance`, `thm_housing_development`
- **Shock (`C02`):** Policy interest rates decline, triggering staged transmission across loan benchmarks and deposit rates.
- **Transmission path:** External-benchmark (EBLR) floating bank loans reprice downward within a quarter while existing fixed-rate term deposits reprice slower, squeezing near-term bank NIMs; fixed-rate vehicle and gold NBFCs with floating or near-term wholesale funding can see faster funding-cost relief, while lower EMIs improve housing and vehicle affordability.
- **Time horizon:** 0-2 quarters for floating-rate loan yields and money-market borrowing; 3-6 quarters for outstanding retail term-deposit portfolios to fully renew.
- **Counterforce:** Slowing credit demand if rates are cut during an economic downturn, fierce competition for retail deposits keeping deposit rates sticky, and delayed repricing of outstanding term deposits.
- **Failure condition:** Fails to boost lending profits if credit demand weakens sharply, credit costs rise simultaneously, or deposit competition prevents funding costs from following policy cuts.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `HDFCBANK`, `ICICIBANK`, `SBIN`, `KOTAKBANK`, `BAJFINANCE`, `CHOLAFIN`, `SHRIRAMFIN`, `AAVAS`, `LICHSGFIN`, `DLF`

#### The Rupee Weakens (`thm_rupee_weakens` · `C05`)
- **Question:** When the rupee depreciates against the dollar or euro, who gains net INR cash flow and who pays more for imports?
- **One-line thesis:** Scenario lens tracking net foreign-exchange earners versus net importers and unhedged foreign-debt borrowers using audited currency-risk tables.
- **Inclusion rule:** Companies with material audited Ind-AS 107 positive or negative profit sensitivity to USD/INR and EUR/INR movements, explicitly separating gross export share from net currency exposure.
- **Exclusion rule:** Never satisfies primary business coverage. Never forecast exchange rates. Exclude companies whose imported inputs or unhedged FX loans cancel out export gains without showing both sides.
- **Evidence required:** Audited Ind-AS 107 Para 40 currency-sensitivity tables, foreign-exchange earned vs outgo, derivative hedge books, and overseas production footprints.
- **Related themes:** `thm_export_receipts_natural_hedges`, `thm_it_consulting_cloud_services`, `thm_branded_generic_medicines`, `thm_china_plus_one`
- **Shock (`C05`):** Sustained depreciation of the Indian rupee against the US dollar or euro.
- **Transmission path:** Expands INR realisations for net foreign-currency exporters (IT services, ER&D, pharma CDMOs, export auto/chemical suppliers) while raising landed INR costs for crude, electronic-component, and chemical importers and unhedged foreign-currency borrowers.
- **Time horizon:** Immediate (0-1 quarter) on unhedged receivables and payables; 2-4 quarters as rolling forward hedges mature.
- **Counterforce:** Natural hedges from imported raw materials or onsite foreign payrolls, locked-in forward currency hedges, overseas manufacturing subsidiaries, and global buyers negotiating dollar price resets.
- **Failure condition:** Fails to lift exporter profit if overseas client demand contracts simultaneously, if global clients demand dollar-rate discounts, or if hedge losses and imported input inflation absorb the FX gain.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `TCS`, `INFY`, `HCLTECH`, `KPITTECH`, `TATAELXSI`, `DIVISLAB`, `DRREDDY`, `SUNPHARMA`, `SONACOMS`, `SRF`

#### Gold Prices Change (`thm_gold_prices_change` · `C07`)
- **Question:** When gold prices swing sharply, how do gold-backed lenders and jewellery retailers react differently?
- **One-line thesis:** Scenario lens separating collateral-value and auction dynamics at gold lenders from gram-volume and inventory-hedging mechanics at jewellery chains.
- **Inclusion rule:** Gold-backed lenders (disclosing gold AUM, LTV, and auctions) and organised jewellers (disclosing gold-on-lease hedging and weight vs value sales).
- **Exclusion rule:** Never satisfies primary business coverage. Never treat gold lenders and gold retailers as the same exposure — rising gold lifts loan collateral headroom for lenders while potentially weighing on physical jewellery gram volumes.
- **Evidence required:** Disclosed LTV buffers, collateral auction history, gold-metal-loan hedging ratios, and plain vs studded jewellery mix.
- **Related themes:** `thm_gold_backed_lending`, `thm_jewellery_watches_grading`, `thm_exchanges_clearing`
- **Shock (`C07`):** Sharp sustained rise or decline in domestic INR gold prices.
- **Transmission path:** Rising gold expands maximum permissible loan size per gram and strengthens collateral cushion for gold-backed NBFCs while lifting ticket values (but potentially dampening gram volumes) for jewellers; falling gold tightens LTV buffers and can trigger collateral auctions at gold lenders.
- **Time horizon:** Immediate (days to 1 quarter) for LTV ratios, customer top-ups, and showroom footfalls; 1-3 quarters for auction recoveries and inventory turnover.
- **Counterforce:** Gold-metal-loan inventory hedging by organised jewellers, regulatory LTV caps (75%) and timely collateral auctions by lenders, and wedding-season jewellery demand switching toward lighter-weight or studded pieces.
- **Failure condition:** Fails to boost lender earnings if competition compresses lending yields despite higher gold prices, or fails to hurt hedged jewellers whose gold-metal-loan leases insulate gross margins from metal swings.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (7):** `MUTHOOTFIN`, `MANAPPURAM`, `IIFL`, `TITAN`, `KALYANKJIL`, `THANGAMAYL`, `MCX`

#### Trading Activity Cools (`thm_trading_activity_cools` · `C08`)
- **Question:** If equity turnover, derivatives volumes and IPO launches slow, whose fees drop immediately and whose stay sticky?
- **One-line thesis:** Scenario lens distinguishing market-volume-sensitive brokerage and exchange fees from recurring annual issuer custody and SIP asset-servicing fees.
- **Inclusion rule:** Capital-market intermediaries (brokers, exchanges, depositories, RTAs, AMCs, wealth managers, investment banks) disclosing transaction-linked vs recurring fee breakdowns.
- **Exclusion rule:** Never satisfies primary business coverage. Always separate transaction-dependent revenues from annual recurring issuer, custody, or subscription streams.
- **Evidence required:** Disclosed split between transaction/brokerage/IPO fees and recurring annual issuer charges, AUM-based management fees, or subscription fees.
- **Related themes:** `thm_stockbroking_margin_funding`, `thm_exchanges_clearing`, `thm_demat_securities_records`, `thm_sip_economy`, `thm_fund_recordkeeping`, `thm_ipos_capital_raising`
- **Shock (`C08`):** Prolonged decline in retail cash/derivatives trading volumes, margin-funding balances, or primary IPO issuance.
- **Transmission path:** Reduces brokerage commissions, margin-funding interest, exchange transaction turnover fees, demat delivery charges, and IPO mandate/allotment revenue directly with lower activity; market drawdowns also reduce mark-to-market AUM at mutual funds and registrars.
- **Time horizon:** Immediate (same month/quarter) for brokerage, exchange turnover, and IPO fees; 2-4 quarters for monthly SIP inflows and wealth advisory flows.
- **Counterforce:** Recurring annual issuer custody fees at depositories, sticky systematic monthly SIP contributions, fixed wealth-advisory retainers, listing fees, and market-data subscriptions.
- **Failure condition:** Fails to cut revenue sharply where recurring annual issuer fees, sticky SIP folios, or rising market share offset broader industry volume softness.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (10):** `ANGELONE`, `GROWW`, `BSE`, `CDSL`, `MOTILALOFS`, `NUVAMA`, `JMFINANCIL`, `HDFCAMC`, `CAMS`, `KFINTECH`

#### Public Investment Slows (`thm_public_investment_slows` · `C10`)
- **Question:** If central or state government capital spending pauses, whose order awards and collections feel it first?
- **One-line thesis:** Scenario lens examining public-sector order awards, execution rates, customer advances and receivable collections across infrastructure, rail and defence suppliers.
- **Inclusion rule:** Engineering, rail, defence, water, road, and project-finance issuers with high disclosed central or state government order-book share.
- **Exclusion rule:** Never satisfies primary business coverage. Always show already-funded multi-year backlogs, private capex, and export orders as counterforces.
- **Evidence required:** Disclosed government vs private and export order-book split, book-to-bill ratio, government receivable days, and customer-advance trends.
- **Related themes:** `thm_heavy_civil_epc_roads`, `thm_railway_modernisation`, `thm_defence_aerospace_shipbuilding`, `thm_infrastructure_power_finance`, `thm_order_book_to_cash`
- **Shock (`C10`):** Slower pace of central or state government capital-expenditure tenders, order awards, or milestone fund disbursements.
- **Transmission path:** Slows fresh order inflows for rail, road, water, power-grid, and defence contractors, stretches government receivable days, and reduces fresh customer mobilisation advances.
- **Time horizon:** 1-2 quarters for fresh tender awards and receivable collections; 4-8 quarters before revenue growth slows if existing backlog is multi-year.
- **Counterforce:** Already-funded multi-year executable backlogs, private industrial capex recovery, multilateral-funded projects, and growing export manufacturing orders.
- **Failure condition:** Fails to slow execution where a firm holds 3+ years of funded sovereign backlog, shifts capacity to private/export orders, or earns recurring aftermarket service revenue.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (11):** `LT`, `RVNL`, `IRCON`, `NCC`, `NBCC`, `HAL`, `BEL`, `PFC`, `RECLTD`, `IRFC`, `BHEL`

#### Transition Watch (`thm_disruption_ai_ev_digital` · `TW`)
- **Question:** Which established businesses face structural shifts from EVs, generative AI or streaming — and how are they adapting?
- **One-line thesis:** Calm, balanced primary-source audit pairing concrete legacy revenue exposure with each incumbent's disclosed adaptation or pivot.
- **Inclusion rule:** Established companies with concrete, filing-verified revenue exposure to ICE-to-EV electrification, generative-AI IT delivery shifts, or linear-to-digital media transitions — ALWAYS paired with a second verified citation showing management's disclosed adaptation.
- **Exclusion rule:** Never satisfies primary business coverage. Strictly forbids alarmist framing, stock calls, or one-sided citations; every member MUST carry both LEGACY_EXPOSURE and ADAPTATION_PIVOT verified primary-filing citations.
- **Evidence required:** Mandatory dual-citation pair: (1) concrete legacy revenue or risk-factor disclosure and (2) concrete disclosed capex, product pivot, or new-business progress from primary filings.
- **Related themes:** `thm_ev_components`, `thm_it_consulting_cloud_services`, `thm_media_cinemas_vfx`, `thm_auto_parts_tyres_batteries`
- **Shock (`TW`):** Multi-year structural technology or business-model transition (ICE-to-EV electrification, generative AI delivery compression, or digital streaming/commerce substitution).
- **Transmission path:** Gradually erodes legacy product volume or legacy billing rates (e.g., ICE starter batteries, fuel-injection hardware, engine oils, headcount-billed IT support, or linear TV ad share) unless offset by new offerings.
- **Time horizon:** Medium to long-term (2-10 years), unfolding unevenly across vehicle segments, enterprise clients, and Indian geographies.
- **Counterforce:** Disclosed management pivots — lithium-ion cell plants, EV power electronics, data-centre liquid cooling, AI-native software platforms, replacement-aftermarket longevity, and strong incumbent distribution.
- **Failure condition:** Fails to impair the incumbent if transition adoption proceeds far slower than expected, if legacy aftermarket cash flows persist for decades, or if the disclosed pivot captures equal or higher-margin revenue.
- **Illustrative NIFTY 500 research leads (subject to multi-year filing verification) (5):** `EXIDEIND`, `BOSCHLTD`, `CASTROLIND`, `TCS`, `INFY`

## 3. End-to-End Money-Flow Journeys & Urbanisation Walkthrough

### SIP Flow: Following a Monthly Rs 5,000 Mutual Fund Investment (`journey_sip_flow`)

- **Question:** Who earns a fee when you start a monthly SIP?
- **Overview:** Traces a household's recurring Rs 5,000 mutual-fund SIP from bank auto-debit through optional distribution, fund management, registrar recordkeeping and underlying market settlement.
- **Important caveat:** No single SIP flows through every listed company shown. Direct plans bypass commission-earning distributors, and each AMC contracts with either CAMS or KFin Technologies — never both on the same scheme.

| Step | Stage | Payer | Recipient | Fee / Economic Unit | Timing | Key Risk | Parallel / Optional | Theme & NIFTY 500 Leads |
|---:|---|---|---|---|---|---|---|---|
| 1 | **Household Bank Mandate (NACH / UPI AutoPay)** | Household investor (Rs 5,000 monthly debit) | Investor's retail bank & clearing mandate rail | Zero direct SIP fee to household; bank retains savings float before debit date | Recurring monthly auto-debit on chosen SIP date | Insufficient balance bounces or mandate expiry interrupting continuity | Core step | Deposits & Everyday Banking (`HDFCBANK`, `ICICIBANK`, `SBIN`, `AXISBANK`, `KOTAKBANK`) |
| 2 | **Distributor, Wealth Adviser, or Direct Platform (Optional / Parallel)** | AMC via regular-plan TER trail (or investor directly on RIA advisory plans); Rs 0 trail on direct-plan platforms | Wealth manager, bank distributor, or direct investing platform | Annual trail commission (% of regular-plan AUM) or advisory fee; zero brokerage on direct plans (monetised via cross-sell/broking) | Accrued daily on regular-plan assets and paid periodically | Shift toward direct plans reducing distribution trail, or SEBI TER cap revisions | Optional / Parallel | Wealth Management (`360ONE`, `NUVAMA`, `ANANDRATHI`, `GROWW`, `ANGELONE`) |
| 3 | **Asset Management Company (AMC)** | Mutual fund scheme (deducted daily from Net Asset Value) | Asset manager running the equity, hybrid, or debt scheme | Investment management fee in basis points (bps) of daily Average AUM (higher on active equity, lower on debt/ETFs) | Accrued daily on cumulative AUM (driven by both net SIP inflows and market gains/drawdowns) | SEBI telescopic TER slab compression as fund size grows, equity market drawdowns, or shift toward low-fee passive ETFs | Core step | The SIP Economy (`HDFCAMC`, `NAM-INDIA`, `UTIAMC`, `ABSLAMC`, `ICICIAMC`) |
| 4 | **Mutual Fund Registrar & Transfer Agent (RTA)** | Asset Management Company (and select investor/KYC transaction charges) | Appointed SEBI-licensed RTA (each AMC appoints one RTA) | Tiered basis points on AAUM serviced plus fixed transaction, KYC, and folio-servicing fees | Monthly servicing invoice based on daily serviced assets and processed SIP transactions | Fee renegotiation at larger AMC AUM tiers, client concentration, or market-driven AUM contraction | Core step | Fund Recordkeeping (`CAMS`, `KFINTECH`) |
| 5 | **Underlying Portfolio Trade Settlement & Demat Custody (Parallel)** | Mutual fund scheme / AMC executing underlying stock orders | Institutional broker, exchange, clearing corporation, and depository/custodian | Exchange turnover charges, clearing fees, and custody/depository charges when the fund deploys fresh SIP inflows into listed shares | T+1 settlement whenever the fund deploys cash or rebalances | Market liquidity impact costs and statutory STT/exchange fee revisions | Optional / Parallel | Exchanges & Clearing (`BSE`, `CDSL`) |

### Equity Trade Flow: From Order Tap to Legal Ownership Record (`journey_equity_trade_flow`)

- **Question:** When an investor places a stock trade, who collects transaction fees versus recurring custody fees?
- **Overview:** Follows an equity or derivatives order from the investor's trading app through the broker, optional margin funding, exchange, clearing house and central depository.
- **Important caveat:** Cash delivery trades and derivatives contracts follow different fee and depository steps. Margin trading facility (MTF) is optional, and listed companies — not retail traders — pay annual issuer fees to the depository.

| Step | Stage | Payer | Recipient | Fee / Economic Unit | Timing | Key Risk | Parallel / Optional | Theme & NIFTY 500 Leads |
|---:|---|---|---|---|---|---|---|---|
| 1 | **Order Routing & Brokerage Execution** | Retail or institutional investor | SEBI-registered stockbroker | Flat per-order fee or percentage of traded turnover (often Rs 0 on cash delivery at discount brokers, Rs 20/order on intraday/F&O) | Charged immediately upon trade execution | Retail derivatives volume contraction, regulatory lot-size or expiry curbs, and pricing competition | Core step | Stockbroking & Margin Funding (`ANGELONE`, `GROWW`, `MOTILALOFS`, `NUVAMA`, `CHOICEIN`) |
| 2 | **Margin Trading Facility — MTF (Optional)** | Leveraged investor financing part of a delivery purchase | Stockbroker or affiliated NBFC funding arm | Annualised interest rate spread on funded client debit balances | Accrued daily until the client repays or closes the position | Sharp market gaps causing margin-call shortfalls and client credit losses, plus rising wholesale borrowing costs | Optional / Parallel | Stockbroking & Margin Funding (`ANGELONE`, `GROWW`, `MOTILALOFS`, `NUVAMA`) |
| 3 | **Order Matching at the Exchange Venue** | Trading member (passed through to investor on contract note) | Stock or commodity exchange (venue selected by order routing) | Transaction charge per lakh/crore of cash turnover or options premium turnover | Collected on every matched trade; separate annual listing fees paid by listed companies | Market-share shifts across venues, regulatory changes in derivatives turnover, and technology uptime obligations | Core step | Exchanges & Clearing (`BSE`, `MCX`) |
| 4 | **Clearing Corporation Settlement Guarantee** | Exchange / clearing members | Regulated clearing corporation (subsidiary of exchange ecosystem) | Clearing & settlement fees plus interest income on core settlement guarantee fund (SGF) and member collateral | T+1 settlement cycle for Indian cash equities | Counterparty default risk managed via upfront margining, SGF buffers, and interoperability rules | Core step | Exchanges & Clearing (`BSE`, `MCX`) |
| 5 | **Central Depository Electronic Ownership Record** | Depository participant/investor on delivery debits AND listed corporate issuers separately for annual custody | Central securities depository (CDSL or NSDL; NSDL is outside Dec 2026 NIFTY 500) | Per-debit delivery/pledge transaction charge (market-linked) PLUS recurring annual issuer fee based on folios/capital (non-cyclical) | Delivery recorded on T+1; annual issuer charges billed yearly regardless of daily trading volume | Transaction charges soften when retail delivery slows, while annual issuer fees provide a steadier recurring floor | Core step | Demat & Securities Records (`CDSL`) |

### Home Mortgage Flow: From Household Savings to a Finished Flat (`journey_home_mortgage_flow`)

- **Question:** How does money move from a bank deposit or bond into a 20-year home loan and urban housing demand?
- **Overview:** Traces how a bank or housing finance company raises funds, underwrites a long-term residential mortgage, disburses to a developer, and triggers urban building and aftercare demand.
- **Important caveat:** Banks fund mortgages primarily with retail deposits, whereas housing finance companies rely on bank term loans, corporate bonds and NHB refinance — creating different interest-rate repricing speeds.

| Step | Stage | Payer | Recipient | Fee / Economic Unit | Timing | Key Risk | Parallel / Optional | Theme & NIFTY 500 Leads |
|---:|---|---|---|---|---|---|---|---|
| 1 | **Funding Source — Retail Deposits vs Wholesale Bonds & Bank Lines (Parallel)** | Bank (pays savings/FD interest to depositors) OR HFC (pays coupon/interest to bond investors, banks, and NHB) | Household depositors, institutional bond funds, or wholesale lender banks | Cost of deposits (CASA + term FDs) for banks vs wholesale NCD/bank-loan borrowing cost for HFCs | Continuous funding renewal across 1-to-5 year deposit and bond maturity ladders | Repricing lag when floating home loans reset faster than term deposits, or widening corporate bond spreads for wholesale-funded HFCs | Optional / Parallel | Deposits & Everyday Banking (`HDFCBANK`, `SBIN`, `ICICIBANK`, `AXISBANK`, `KOTAKBANK`) |
| 2 | **Mortgage Origination & 15-25 Year Loan Servicing** | Homebuying household (processing fee + monthly EMI principal & interest) | Commercial bank or specialist housing finance company | Net interest spread (mortgage yield minus funding cost) plus origination/processing fees | Disbursed in construction-linked tranches; repaid monthly over 15-25 years (typically EBLR or prime-linked floating rate) | Borrower income shock/delinquency, property-title risk, balance-transfer prepayments, and interest-rate repricing squeeze | Core step | Home Loans (`LICHSGFIN`, `BAJAJHFL`, `AAVAS`, `AADHARHFC`, `PNBHOUSING`, `HOMEFIRST`, `HDFCBANK`) |
| 3 | **Residential Land Acquisition, Construction & Unit Handover** | Homebuyer equity down-payment plus lender construction-linked mortgage disbursements | Organised residential property developer (escrowed under RERA) | Booking price per sq. ft. collected across construction milestones | 3-to-5 year project build cycle from launch pre-sales to occupancy certificate handover | Construction cost inflation, approval delays, unsold inventory if mortgage rates stay high | Core step | Housing Development (`DLF`, `GODREJPROP`, `LODHA`, `PRESTIGE`, `BRIGADE`, `OBEROIRLTY`, `SOBHA`) |
| 4 | **Structure, Plumbing, Wiring & Cooling Fit-Out (Parallel Suppliers)** | Housing developer and homebuyer during fit-out | Cement, tile, CPVC pipe, house-wire, switchgear, and air-conditioner manufacturers | Per-bag cement, per-metre cable/pipe, and per-unit appliance/HVAC sales | Ordered progressively from foundation through final interior handover | Raw-material swings (copper, PVC resin, coal, crude derivatives) and regional construction slowdowns | Optional / Parallel | Building Materials (`ULTRACEMCO`, `ASTRAL`, `SUPREMEIND`, `POLYCAB`, `HAVELLS`, `BLUESTARCO`, `VOLTAS`) |
| 5 | **Post-Handover Repainting, Maintenance & Home Aftercare** | Occupying household or resident welfare association (RWA) | Decorative paint brands, waterproofing makers, home-service platforms, and appliance service networks | Periodic repainting cycles (every 4-6 years), repair materials, and on-demand servicing fees | Recurring over the multi-decade life of the apartment building | New competitive entrants in paints or unorganised local labour undercutting branded services | Optional / Parallel | Housing Aftercare (`ASIANPAINT`, `BERGEPAINT`, `PIDILITIND`, `URBANCO`) |

### Urbanisation Walkthrough: A New Apartment Cluster Near a Hyderabad Metro Corridor (`journey_urbanisation_hyderabad`)

- **Question:** What has to be built, financed and maintained when a city grows?
- **Overview:** Walks step by step through an illustrative new residential neighbourhood beside a Hyderabad metro corridor — from the family's mortgage to pipes, wires, water treatment, metro transit, broadband, offices and lifelong home upkeep.
- **Important caveat:** Illustrative economic map ONLY. Mentioning Hyderabad illustrates how 12 urban subthemes connect around one neighbourhood; it NEVER implies any listed company supplied a specific Hyderabad project without a direct contract filing.

| Step | Stage | Payer | Recipient | Fee / Economic Unit | Timing | Key Risk | Parallel / Optional | Theme & NIFTY 500 Leads |
|---:|---|---|---|---|---|---|---|---|
| 1 | **Financing & Developing the Apartment Cluster** | Homebuying family (down payment + 20-year mortgage EMIs) | Housing finance lender (Home Loans) and residential builder (Housing Development) | Mortgage interest spread and per-sq.-ft. RERA milestone collections | Launch booking through 3-5 year handover and 15-25 year mortgage repayment | Elevated mortgage rates slowing affordability or builder execution delays | Core step | Housing Development (`LICHSGFIN`, `AAVAS`, `HDFCBANK`, `DLF`, `GODREJPROP`, `PRESTIGE`, `BRIGADE`) |
| 2 | **Building the Shell, Plumbing, Wiring & Indoor Cooling** | Developer, electrical/plumbing contractors, and moving-in households | Building Materials, Plumbing & Sanitation, Wiring & Power Distribution, and Cooling & Heat Resilience suppliers | Product sales of cement, tiles, CPVC pipes, building wires, switchgear, and room ACs/chillers | Structural phase (months 1-24) followed by interiors and summer move-in | Commodity input swings (copper, PVC, coal) and regional supply gluts | Optional / Parallel | Wiring & Power Distribution (`ULTRACEMCO`, `ASTRAL`, `SUPREMEIND`, `POLYCAB`, `HAVELLS`, `KEI`, `BLUESTARCO`, `VOLTAS`) |
| 3 | **Connecting Municipal Water, Wastewater, Waste Recycling & Metro Transit** | Municipal water boards, metro rail authorities, and city commuters | Water & Wastewater contractors/pipe/pump makers, Waste Collection & Recycling operators, and Metro & Urban Rail builders | Municipal EPC milestones, O&M annuity tariffs, pipe/pump supply, metro rolling-stock contracts, and scrap recovery | Multi-year civic capex followed by decades of municipal operations and maintenance | State/municipal budget delays, stretched civic receivables, and land-acquisition lags | Optional / Parallel | Water & Wastewater (`THERMAX`, `LT`, `NCC`, `KIRLOSBROS`, `JINDALSAW`, `TITAGARH`, `BEML`, `GRAVITA`, `JAINREC`) |
| 4 | **Living, Working & Maintaining the Neighbourhood Over Decades** | Residents, corporate office tenants, mall retailers, and homeowners | Urban Connectivity (broadband/fibre), Rental Offices & Retail Space (REITs/malls), and Housing Aftercare (paints/repairs) | Monthly broadband bills, recurring office/mall lease rentals, periodic repainting, and home-service bookings | Recurring cash flows continuing decades after construction finishes | Office occupancy cycles, telecom tariff competition, and new decorative-paint rivals | Optional / Parallel | Rental Offices & Retail Space (`BHARTIARTL`, `STLTECH`, `EMBASSY`, `BIRET`, `BAGMANE`, `PHOENIXLTD`, `ASIANPAINT`, `URBANCO`) |

## 4. Pending / Deferred Theme Ideas (15 Total)

These secondary Financial Characteristic (B) and Macro Scenario (C) themes are explicitly defined with multi-year accounting rules or transmission paths, but kept `PENDING` until automated multi-year consolidated XBRL, debt-maturity, or vintage-delinquency parsing is complete across all 500 issuers. None are counted toward active coverage.

| Code | Theme | Kind | Core Mechanism / Guard | Why Deferred (`PENDING`) |
|---|---|---|---|---|
| `B02` | **Fast Cash Collection** (`thm_fast_cash_collection`) | `FINANCIAL_CHARACTERISTIC` | Delayed vendor payments or supplier-finance stretching can make the cash conversion cycle appear artificially favourable. | DEFERRED (PENDING): Requires automated multi-year consolidated Schedule III trade-payables ageing parsing across all non-financial NIFTY 500 issuers to prevent delayed vendor payments from passing as efficient cash collection. |
| `B04` | **Profits That Turn Into Cash** (`thm_profits_turn_into_cash`) | `FINANCIAL_CHARACTERISTIC` | Tiny profit denominators or one-time working-capital liquidations can inflate OCF/PAT temporarily. | DEFERRED (PENDING): Requires a full 5-year comparable consolidated cash-flow panel handling restatements, M&A, and tiny/negative profit denominators explicitly. |
| `B05` | **Free Cash After Investment** (`thm_free_cash_after_investment`) | `FINANCIAL_CHARACTERISTIC` | Deferred maintenance capital expenditure and inconsistent Ind-AS 116 lease treatment can overstate recurring free cash. | DEFERRED (PENDING): Requires consistent multi-year Ind-AS 116 lease-payment adjustment and maintenance-vs-growth capex scrutiny across all 500 issuers. |
| `B06` | **Capital-Light Growth** (`thm_capital_light_growth`) | `FINANCIAL_CHARACTERISTIC` | Outsourced long-term vendor commitments, leased stores/fleets, and capitalised development costs can disguise true capital intensity. | DEFERRED (PENDING): Requires harmonised adjustments for outsourced manufacturing commitments, Ind-AS 116 leases, and capitalised software/development spend. |
| `B07` | **Returns on New Investment** (`thm_returns_on_new_investment`) | `FINANCIAL_CHARACTERISTIC` | Tiny or negative changes in invested capital, serial acquisitions, and immature greenfield projects can distort incremental return ratios. | DEFERRED (PENDING): Requires lagged 3-5 year consolidated NOPAT/IC reconciliation with explicit exclusions for acquisitions, immature CWIP projects, and tiny/negative capital changes. |
| `B08` | **Self-Funded Expansion** (`thm_self_funded_expansion`) | `FINANCIAL_CHARACTERISTIC` | Cash from one-off asset disposals or equity-funded acquisitions can make capex look internally funded when core operations did not cover it. | DEFERRED (PENDING): Requires separating recurring operating cash flow from one-off asset-disposal proceeds and equity-funded acquisitions across 5 years. |
| `B10` | **Debt Coming Down** (`thm_debt_coming_down`) | `FINANCIAL_CHARACTERISTIC` | Falling Net Debt / EBITDA caused solely by unusually high cyclical peak earnings can reverse abruptly when commodity margins normalise. | DEFERRED (PENDING): Requires separating genuine multi-year absolute debt repayment from leverage ratios falling temporarily during peak cyclical commodity margins. |
| `B11` | **Refinancing Pressure** (`thm_refinancing_pressure`) | `FINANCIAL_CHARACTERISTIC` | Ignoring committed undrawn facilities, refinanceable sovereign/parent lines, debt covenants, or debt currency creates false refinancing alarms. | DEFERRED (PENDING): Requires issuer-level parsing of Ind-AS 107 contractual debt maturity schedules, undrawn committed credit lines, covenants, and foreign-currency debt hedges. |
| `B13` | **Contractual Cost Recovery** (`thm_contractual_cost_recovery`) | `FINANCIAL_CHARACTERISTIC` | A company with full cost pass-through can report a falling percentage margin when raw-material prices double even though its rupee profit per unit stays intact. | DEFERRED (PENDING): Requires contract-level verification of pass-through coverage percentages and quarterly/annual reset lags across EPC, utility, cable, and auto-ancillary filings. |
| `B16` | **Operating Leverage** (`thm_operating_leverage`) | `FINANCIAL_CHARACTERISTIC` | Commodity price jumps or favourable currency swings can temporarily expand operating margins while masquerading as fixed-cost operating leverage. | DEFERRED (PENDING): Requires verified plant/asset utilisation series across both rising and falling demand periods so commodity price or currency swings are not mistaken for operating scale. |
| `B18` | **Cash-Backed Dividends** (`thm_cash_backed_dividends`) | `FINANCIAL_CHARACTERISTIC` | Debt-financed dividends, special dividends from subsidiary divestitures, or under-invested capex can create unsustainable dividend records. | DEFERRED (PENDING): Requires a complete 5-year recurring free-cash panel that strips out debt-funded payouts, one-off asset sales, and special divestiture dividends. |
| `B19` | **Customer Concentration** (`thm_customer_concentration`) | `FINANCIAL_CHARACTERISTIC` | A named marquee customer mentioned in a presentation without a disclosed revenue share or contract duration cannot establish customer concentration. | DEFERRED (PENDING): Requires structured extraction of audited Ind-AS 108 Para 34 major-customer footnotes across all 500 annual reports so marquee logos without disclosed revenue shares are never misclassified. |
| `C03` | **Credit Spreads Widen** (`thm_credit_spreads_widen`) | `MACRO_SCENARIO` | Retail deposit franchises, long-maturity borrowings, committed undrawn bank lines, sovereign/parent backing, and high credit ratings. | DEFERRED (PENDING): Requires full issuer-level borrowing-mix and ALM maturity-schedule parsing across all NBFCs and corporates before publishing live. |
| `C04` | **Inflation Rises** (`thm_inflation_rises`) | `MACRO_SCENARIO` | Timely price increases, pack-size grammage adjustments, contractual pass-through clauses, and cost-efficiency programmes. | DEFERRED (PENDING): Requires standardized Schedule III cost-share decomposition (wages, food, freight, energy, materials) and volume-elasticity verification per issuer. |
| `C09` | **Household Credit Stress** (`thm_household_credit_stress`) | `MACRO_SCENARIO` | High collateralised loan share (homes, gold, vehicles), seasoned prime borrower books, conservative provisioning buffers, and disciplined field recoveries. | DEFERRED (PENDING): Requires consistent vintage delinquency cohorts, unsecured portfolio splits, and write-off recovery disclosures across all listed banks and NBFCs. |

## 5. Rejected Theme Ideas & Anti-Patterns (8 Total)

Explicitly rejected framing, placeholder labels, and misleading aliases permanently excluded from Lattice:

| Rejected Idea | Kind | Why Rejected & Replacement |
|---|---|---|
| **Negative Working Capital & Pricing Power (Combined)** (`thm_rej_negative_wc_pricing_combined`) | `FINANCIAL_CHARACTERISTIC` | REJECTED (SPLIT): Directly implements Part III §6 correction — replaced deprecated thm_negative_wc_pricing_power with separate Negative Operating Working Capital (B03), Customers Pay First (B01), and Pricing Power (B12) themes. |
| **Positive Working Capital Aliased as Disciplined Working Capital** (`thm_rej_positive_wc_as_disciplined`) | `FINANCIAL_CHARACTERISTIC` | REJECTED (MISLEADING ALIAS): Directly implements Part III §6 rule forbidding aliasing 'positive working capital' to 'disciplined working capital'. |
| **Industrial Cash-Cycle & Net-Debt Ratios Applied to Financial Institutions** (`thm_rej_industrial_ratios_for_financials`) | `FINANCIAL_CHARACTERISTIC` | REJECTED (DOMAIN MISMATCH): Directly implements Part III §6 rule excluding banks, insurers, NBFCs, and brokers from industrial working-capital and debt screens. |
| **Miscellaneous, Others, Cap-Size or Raw Copied NSE Sector Badges** (`thm_rej_generic_miscellaneous_buckets`) | `BUSINESS_ACTIVITY` | REJECTED (ANTI-PLACEHOLDER RULE): Enforces Part II §2 rule requiring specific, navigable real-economy business themes for 100% of NIFTY 500 issuers. |
| **UPI Payment Volume Beneficiaries** (`thm_rej_upi_volume_as_revenue`) | `BUSINESS_ACTIVITY` | REJECTED (MONETISATION GAP): Directly implements Part III §5 A09 discipline ('UPI value cannot be treated as revenue'). |
| **Conflating IVF Fertility Clinics with IVD Diagnostic Test Kits** (`thm_rej_ivf_conflated_with_ivd`) | `BUSINESS_ACTIVITY` | REJECTED (CONCEPT CONFLATION): Directly implements Part II §1 Cupid & IVD-vs-IVF disambiguation mandate. |
| **Unverified 70% AI Data-Centre Fuel-Cell Revenue Claim** (`thm_rej_unverified_ai_fuel_cell_teaser`) | `BUSINESS_ACTIVITY` | REJECTED (UNVERIFIED END-USE INFERENCE): Directly implements Part III §9 rewrite mandate against unverified AI data-centre fuel-cell percentage claims. |
| **Internal Factory Robot Users & Generic Enterprise AI Adopters** (`thm_rej_internal_robot_ai_adopters`) | `BUSINESS_ACTIVITY` | REJECTED (CUSTOMER VS SUPPLIER BLUR): Directly implements Part II §3 rule ('A company installing robots in a factory is an adopter. It does not become a robot manufacturer.'). |

## 6. Bottom-Up 500 / 500 NIFTY 500 Coverage Audit

Every single one of the **500 official constituents** in `ind_nifty500list.csv` (as of 23 December 2026) maps cleanly to at least one `LIVE` `BUSINESS_ACTIVITY` theme in `nifty500CoverageMap` inside `theme-catalogue.json`. Actual publication of each company-theme link still requires primary-filing verification by the sharded research workers.

| Real-Economy Family | LIVE Business Themes | Primary NIFTY 500 Issuers Mapped |
|---|---:|---:|
| Growing Cities | 12 | 55 |
| Savings, Markets & Wealth | 8 | 20 |
| Banking, Payments & Credit | 9 | 60 |
| Insurance & Financial Tech | 5 | 13 |
| Health, Medicines & Care | 7 | 45 |
| Food, Farming & Agri | 5 | 27 |
| Households, Brands & Retail | 7 | 36 |
| Travel, Media & Learning | 4 | 16 |
| Electricity & Clean Energy | 4 | 31 |
| Fuels, Metals & Chemicals | 7 | 61 |
| Factories, Machinery & Defence | 7 | 49 |
| Vehicles, Mobility & Rail | 7 | 45 |
| Ports, Shipping & Logistics | 2 | 7 |
| Chips, Electronics & Data Centres | 2 | 4 |
| Software, Engineering & Outsourcing | 3 | 22 |
| Ownership & Capital Allocation | 1 | 9 |
| **Total Official NIFTY 500 Issuers** | **90** | **500 / 500 (100.0%)** |
