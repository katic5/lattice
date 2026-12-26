"""Page 4 Purified Three-Class Theme Relationship Graph.

Strictly separates THREE distinct classes of information across ALL 106 themes:

1. `SUPPLY_CHAIN_PAIRS` -> compiles into symmetric, direction-verified `valueChainEdges`:
   - ONLY genuine product, component, or concrete service transfers between
     `BUSINESS_ACTIVITY` themes ("What product or service passes from A to B, and who uses it?").
   - EVERY pair `(upstream_id, downstream_id)` generates BOTH:
       * on `upstream_id`: `ENABLES_DOWNSTREAM` -> `downstream_id` (downstream customer/user)
       * on `downstream_id`: `INDUSTRY_DEPENDENCY` -> `upstream_id` (upstream supplier/input)
   - HARD EXCLUSIONS (enforced by compiler + build_pwa_snapshot.py):
       * ZERO `MACRO_SCENARIO` themes
       * ZERO `FINANCIAL_CHARACTERISTIC` themes
       * ZERO broad umbrella trends (`thm_urbanisation`, `thm_china_plus_one`, `thm_holding_companies_investment_groups`)
       * ZERO retail/consumer lenders (`thm_home_loans`, `thm_vehicle_equipment_finance`, `thm_cards_consumer_credit`, `thm_infrastructure_power_finance`) mixed into physical part supply chains
       * ZERO shared tech, alternatives, competition, or unrelated application paths (e.g., Defence/Warehouse Robotics kept out of Robotics supply chain)

2. `ECONOMIC_SENSITIVITIES` -> completely separate `economicSensitivities` array (ZERO supply-chain arrows!):
   - Macro scenarios and financial drivers affecting each theme (and affected business themes
     on macro/financial cards).

3. `ADJACENT_THEMES` -> completely separate `adjacentThemes` array (strictly outside Upstream/Downstream!):
   - `SHARED_TECHNOLOGY`, `COMPLEMENTARY_PRODUCT`, `COMPETING_TECHNOLOGY`, `SUBSTITUTE`,
     and `FINANCIAL_INTERMEDIARY`.

Never implies company A supplies company B without filing verification (`verifiedByFiling=False`).
"""

from __future__ import annotations

from typing import Any, Dict, List, Tuple

# Tuple: (
#   upstream_id,
#   downstream_id,
#   upstream_provides_verb,      # Shown on upstream theme under DOWNSTREAM ("Who uses it")
#   upstream_provides_desc,
#   downstream_uses_verb,        # Shown on downstream theme under UPSTREAM ("What it needs")
#   downstream_uses_desc,
# )
SupplyChainPair = Tuple[str, str, str, str, str, str]

UMBRELLA_TREND_THEMES = frozenset(
    {
        "thm_urbanisation",
        "thm_china_plus_one",
        "thm_holding_companies_investment_groups",
    }
)

SUPPLY_CHAIN_PAIRS: List[SupplyChainPair] = [
    # ------------------------------------------------------------------
    # Building, Housing, Plumbing, Wiring, Water & Commercial Space
    # ------------------------------------------------------------------
    (
        "thm_coal_mining_engineering",
        "thm_building_materials",
        "Supply thermal coal and lignite for cement kilns.",
        "Cement kilns burn thermal coal and lignite as primary process fuel.",
        "Burn thermal coal and lignite in cement kilns.",
        "Kiln fuel from coal mines is a core production input for cement plants.",
    ),
    (
        "thm_industrial_consumables_materials",
        "thm_building_materials",
        "Provide high-chrome grinding media and cement-mill liners.",
        "Cement grinding plants consume replacement wear liners and grinding balls.",
        "Replace grinding balls and wear liners in cement mills.",
        "Cement plants procure recurring high-chrome grinding consumables.",
    ),
    (
        "thm_building_materials",
        "thm_housing_development",
        "Supply structural cement, ready-mix concrete, glass and tiles.",
        "Residential builders procure cement, concrete, architectural glass, tiles and adhesives.",
        "Procure cement, ready-mix concrete, glass and tiles.",
        "Organised developers rely on building-material makers for every apartment shell.",
    ),
    (
        "thm_building_materials",
        "thm_heavy_civil_epc_roads",
        "Supply bulk cement, concrete and construction chemicals.",
        "Highway, bridge, tunnel and metro civil contractors absorb bulk cement and admixtures.",
        "Consume bulk cement, concrete and admixtures.",
        "Heavy civil EPC contractors procure cement and concrete for roads, bridges and viaducts.",
    ),
    (
        "thm_building_materials",
        "thm_housing_aftercare",
        "Supply tile adhesives, sealants and waterproofing chemicals.",
        "Home renovation and waterproofing contractors use construction adhesives and sealants.",
        "Use waterproofing compounds, adhesives and coatings.",
        "Post-handover maintenance relies on construction chemicals and protective coatings.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_plumbing_sanitation",
        "Supply PVC and CPVC polymer resins for pipe extrusion.",
        "Plumbing-pipe makers extrude petrochemical PVC and CPVC resins into building pipes.",
        "Source PVC and CPVC polymer resins.",
        "Pipe manufacturers depend on petrochemical resin feedstocks for plumbing networks.",
    ),
    (
        "thm_plumbing_sanitation",
        "thm_housing_development",
        "Provide building plumbing pipes, drainage stacks and bathware.",
        "Residential developers install CPVC pipes, drainage fittings and sanitaryware in flats.",
        "Install CPVC plumbing pipes, drainage and bathware.",
        "New apartment towers integrate plumbing and sanitaryware during fit-out.",
    ),
    (
        "thm_aluminium_copper_zinc",
        "thm_wiring_power_distribution",
        "Supply refined copper rods and aluminium conductors.",
        "Cable plants draw refined copper and aluminium into insulated house wires and power cables.",
        "Draw refined copper and aluminium conductors.",
        "Copper and aluminium form the primary metallic input for building wires and cables.",
    ),
    (
        "thm_transformer_grid_bottlenecks",
        "thm_wiring_power_distribution",
        "Step down high-voltage power for city distribution feeders.",
        "Utility substations deliver stepped-down electricity into city cables and switchgear.",
        "Connect building networks to stepped-down grid substations.",
        "Urban cables and distribution boards carry power onward from utility substations.",
    ),
    (
        "thm_wiring_power_distribution",
        "thm_housing_development",
        "Supply building house wires, switches and distribution panels.",
        "Residential towers and townships install concealed wiring, circuit breakers and power cables.",
        "Install house wires, switchgear and underground cables.",
        "Every completed housing block depends on electrical wiring and circuit protection.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_housing_aftercare",
        "Supply decorative paint pigments, emulsions and resins.",
        "Paint and waterproofing makers formulate chemical emulsions, monomers and pigments.",
        "Source pigments, polymer emulsions and paint resins.",
        "Decorative coatings and repair sealants depend on specialty chemical inputs.",
    ),
    (
        "thm_steel_ferrous_pipes",
        "thm_water_wastewater",
        "Supply ductile-iron and welded steel water mains.",
        "Municipal drinking-water networks lay large-diameter ductile-iron and welded steel pipes.",
        "Lay ductile-iron and welded steel water mains.",
        "Urban and rural water transmission projects procure ductile-iron and steel pipelines.",
    ),
    (
        "thm_heavy_civil_epc_roads",
        "thm_water_wastewater",
        "Construct municipal water pipelines, canals and treatment plants.",
        "Civil EPC builders execute turnkey drinking-water and sewerage infrastructure.",
        "Contract civil EPC builders for water and sewerage works.",
        "Municipal water boards rely on turnkey contractors to lay mains and treatment plants.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_cooling_heat_resilience",
        "Supply fluorochemical refrigerant gases for air conditioners.",
        "AC and chiller plants charge cooling compressors with fluorochemical refrigerants.",
        "Charge compressors with fluorochemical refrigerants.",
        "Room air conditioners and commercial chillers depend on low-GWP refrigerant gases.",
    ),
    (
        "thm_aluminium_copper_zinc",
        "thm_cooling_heat_resilience",
        "Supply copper tubing and aluminium heat-exchanger coils.",
        "Air-conditioner makers fabricate heat exchangers and condensers from copper and aluminium.",
        "Use copper tubing and aluminium heat-exchanger coils.",
        "Thermal coils inside residential ACs and chillers rely on refined copper and aluminium.",
    ),
    (
        "thm_rental_offices_retail_space",
        "thm_it_consulting_cloud_services",
        "Lease Grade-A urban office campuses to IT and GCC tenants.",
        "Office REITs and tech parks provide operational workspaces for technology firms.",
        "Lease Grade-A office parks for engineering campuses.",
        "IT services firms and global capability centres are primary occupiers of urban office space.",
    ),
    (
        "thm_rental_offices_retail_space",
        "thm_supermarkets_modern_retail",
        "Lease destination mall anchor stores and retail floors.",
        "Mall operators provide organised high-footfall retail space to store chains.",
        "Lease mall anchor floors and organised retail space.",
        "Modern retail chains operate stores inside shopping malls and urban retail hubs.",
    ),
    (
        "thm_rental_offices_retail_space",
        "thm_jewellery_watches_grading",
        "Lease high-street and destination mall jewellery showrooms.",
        "Organised retail landlords house branded jewellery and watch boutiques.",
        "Lease mall and urban retail showrooms.",
        "Organised jewellery chains expand across leased urban showroom locations.",
    ),
    (
        "thm_rental_offices_retail_space",
        "thm_media_cinemas_vfx",
        "Lease anchor multiplex cinema halls inside shopping malls.",
        "Destination malls host multiplex cinema screens under long-term lease agreements.",
        "Operate multiplex cinema screens inside urban malls.",
        "Cinema exhibitors anchor shopping malls to capture urban entertainment footfall.",
    ),

    # ------------------------------------------------------------------
    # Railways, Metros, Vehicles, EVs, Ports & Logistics (Page 4 benchmark!)
    # ------------------------------------------------------------------
    (
        "thm_railway_braking_systems",
        "thm_metro_urban_rail",
        "Provide braking assemblies, discs and couplers for metro coaches.",
        "Specialist rail-subsystem makers supply certified brakes and air springs to coach builders.",
        "Integrate braking assemblies and couplers into metro coaches.",
        "Metro trainsets require certified braking discs, valves and coach suspension.",
    ),
    (
        "thm_heavy_civil_epc_roads",
        "thm_metro_urban_rail",
        "Build elevated metro viaducts, stations and underground tunnels.",
        "Civil EPC firms construct the physical tracks, piers and stations for urban metro corridors.",
        "Depend on heavy civil EPC for viaducts and tunnels.",
        "Urban rapid-transit networks require specialised tunnelling and viaduct construction.",
    ),
    (
        "thm_railway_braking_systems",
        "thm_railway_modernisation",
        "Provide braking systems, discs and couplers for trains and wagons.",
        "Braking specialists supply freight wagon and passenger coach braking assemblies.",
        "Integrate certified braking assemblies into rolling stock.",
        "Locomotives, Vande Bharat coaches and freight wagons require railway braking systems.",
    ),
    (
        "thm_transformer_grid_bottlenecks",
        "thm_railway_modernisation",
        "Supply traction transformers and railway electrification substations.",
        "Grid equipment makers provide high-reliability traction power gear for electrified rail routes.",
        "Source traction transformers and rail substations.",
        "Electrified railway lines depend on trackside traction transformers and switchgear.",
    ),
    (
        "thm_precision_engineering",
        "thm_railway_modernisation",
        "Supply railway axle bearings and forged wheel assemblies.",
        "Precision bearing and forging plants supply high-load components for wagons and trainsets.",
        "Source precision axle bearings and forged rail wheels.",
        "High-speed coaches and heavy freight wagons rely on precision bearings and forgings.",
    ),
    (
        "thm_railway_modernisation",
        "thm_rail_express_freight_distribution",
        "Supply freight wagons, locomotives and dedicated rail corridors.",
        "Upgraded rolling stock and electrified tracks expand double-stack container freight capacity.",
        "Operate container freight rakes on upgraded rail corridors.",
        "Inland container-train operators rely on wagons, locomotives and rail-corridor upgrades.",
    ),
    (
        "thm_heavy_civil_epc_roads",
        "thm_ports_maritime_shipping",
        "Construct marine berths, jetties and port dredging infrastructure.",
        "Marine civil contractors build deep-water container berths and coastal tank terminals.",
        "Depend on marine civil EPC for berths and jetties.",
        "Deep-water commercial ports require specialised marine foundation and breakwater construction.",
    ),
    (
        "thm_ports_maritime_shipping",
        "thm_rail_express_freight_distribution",
        "Transfer seaborne import-export containers onto inland freight trains.",
        "Deep-water ports hand container cargo directly to inland rail-freight operators.",
        "Haul containerised cargo arriving through coastal ports.",
        "Container rail networks link coastal port berths with inland industrial dry ports.",
    ),
    (
        "thm_ports_maritime_shipping",
        "thm_oil_gas_exploration_refining",
        "Provide ocean tankers and coastal jetties for crude imports.",
        "Refineries receive seaborne crude cargoes through commercial tankers and port berths.",
        "Import crude oil via ocean tankers and coastal ports.",
        "Coastal Indian refineries depend on maritime shipping and port handling for crude supply.",
    ),
    (
        "thm_ports_maritime_shipping",
        "thm_gas_pipelines_city_gas",
        "Provide coastal LNG and LPG tank terminals for gas imports.",
        "Cryogenic port terminals receive seaborne LNG and LPG cargoes for inland dispatch.",
        "Receive imported LNG and LPG cargoes at coastal port terminals.",
        "Gas pipeline and LPG marketers rely on coastal port tank terminals.",
    ),
    (
        "thm_rail_express_freight_distribution",
        "thm_online_marketplaces_classifieds",
        "Deliver e-commerce parcels across Indian pin codes.",
        "Express parcel networks provide nationwide fulfilment and last-mile delivery for marketplaces.",
        "Ship marketplace orders through express parcel networks.",
        "Asset-light digital marketplaces depend on nationwide parcel-delivery fleets.",
    ),
    (
        "thm_rail_express_freight_distribution",
        "thm_home_appliances_electronics",
        "Distribute wholesale IT hardware and consumer electronics nationwide.",
        "Supply-chain distributors move smartphones, laptops and electronics to retail channels.",
        "Distribute consumer electronics through national tech wholesalers.",
        "Device brands rely on scaled wholesale supply-chain distribution.",
    ),
    (
        "thm_steel_ferrous_pipes",
        "thm_heavy_civil_epc_roads",
        "Supply structural steel beams, plates, rebar and bridge strands.",
        "Steel and wire-rope mills furnish structural tonnage for highways, bridges and ports.",
        "Procure structural steel, rebar and prestressing wire strands.",
        "Heavy civil projects consume steel plates, structural beams and prestressing ropes.",
    ),
    (
        "thm_steel_ferrous_pipes",
        "thm_passenger_commercial_vehicles",
        "Supply automotive flat steel coils and heavy alloy forgings.",
        "Integrated steelmakers furnish body panels and chassis grades to vehicle plants.",
        "Stamp automotive flat steel and forge heavy axles.",
        "Cars, SUVs and commercial trucks rely on automotive-grade steel supply.",
    ),
    (
        "thm_steel_ferrous_pipes",
        "thm_auto_parts_tyres_batteries",
        "Supply specialty alloy steels for forged and cast auto parts.",
        "Auto-component foundries machine axles, gears and frames from alloy steel billets.",
        "Forge and cast automotive alloy steels.",
        "Tier-1 auto suppliers consume specialty steel bars, tubes and flats.",
    ),
    (
        "thm_auto_parts_tyres_batteries",
        "thm_passenger_commercial_vehicles",
        "Supply tyres, brakes, wiring harnesses, glass and suspensions.",
        "Tier-1 suppliers deliver mechanical, rubber and electrical assemblies to vehicle OEM lines.",
        "Assemble tyres, brakes, harnesses and chassis components.",
        "Car, SUV and truck OEMs integrate thousands of Tier-1 automotive components.",
    ),
    (
        "thm_auto_parts_tyres_batteries",
        "thm_two_wheelers_electric_mobility",
        "Supply two-wheeler tyres, suspensions, lighting and switches.",
        "Component makers furnish high-volume parts for motorcycles and scooters.",
        "Source tyres, suspensions, switches and lighting assemblies.",
        "Two-wheeler OEMs depend on India's domestic Tier-1 component ecosystem.",
    ),
    (
        "thm_auto_parts_tyres_batteries",
        "thm_tractors_farm_machinery",
        "Supply off-highway agricultural tyres and forged drivetrain castings.",
        "Farm-tyre and forging specialists equip tractors and harvesters.",
        "Equip tractors with off-highway tyres and heavy castings.",
        "Agricultural tractors depend on rugged off-highway tyres and axles.",
    ),
    (
        "thm_auto_parts_tyres_batteries",
        "thm_waste_collection_recycling",
        "Supply spent lead-acid batteries as scrap recycling feedstock.",
        "End-of-life vehicle batteries provide recoverable lead and plastic streams to recyclers.",
        "Collect spent automotive batteries for secondary smelting.",
        "Battery recyclers process end-of-life lead-acid scrap back into refined lead.",
    ),
    (
        "thm_precision_engineering",
        "thm_ev_components",
        "Supply micron-tolerance BEV differential gears and e-axle forgings.",
        "Precision gear and forging specialists machine ultra-quiet EV drivetrain parts.",
        "Source precision differential gears and machined forgings.",
        "Electric drivetrains demand tighter-tolerance gears and shafts than combustion cars.",
    ),
    (
        "thm_semiconductor_packaging_esdm",
        "thm_ev_components",
        "Package automotive power modules and control circuit boards.",
        "Electronics assemblers build BMS boards, inverters and power modules for EVs.",
        "Source packaged power modules and automotive control PCBs.",
        "On-board chargers, inverters and controllers rely on automotive electronics assembly.",
    ),
    (
        "thm_aluminium_copper_zinc",
        "thm_ev_components",
        "Supply electrical copper windings and lightweight aluminium castings.",
        "Non-ferrous producers supply copper wire and aluminium for EV motors and enclosures.",
        "Use copper windings and lightweight aluminium housings.",
        "Electric traction motors and battery packs require elevated copper and aluminium content.",
    ),
    (
        "thm_engineering_rd_embedded_software",
        "thm_ev_components",
        "Develop embedded BMS, traction-control and vehicle firmware.",
        "ER&D specialists engineer software-defined vehicle and battery-management firmware.",
        "Integrate embedded motor-control and battery firmware.",
        "Modern EV electronics rely on specialised embedded automotive software engineering.",
    ),
    (
        "thm_ev_components",
        "thm_passenger_commercial_vehicles",
        "Supply EV traction motors, battery packs and high-voltage harnesses.",
        "Tier-1 EV specialists deliver electric drivetrains to car, SUV and e-bus OEMs.",
        "Integrate EV traction motors, harnesses and battery packs.",
        "Electric passenger SUVs and transit e-buses procure specialised EV powertrain systems.",
    ),
    (
        "thm_ev_components",
        "thm_two_wheelers_electric_mobility",
        "Supply hub motors, chargers, controllers and lithium battery packs.",
        "EV component makers equip domestic electric scooter and three-wheeler platforms.",
        "Source EV motors, chargers and lithium-ion battery packs.",
        "Electric two-wheeler makers rely on domestic EV drivetrain and battery suppliers.",
    ),

    # ------------------------------------------------------------------
    # Making in India, Robotics, Precision, Machinery & Defence
    # ------------------------------------------------------------------
    (
        "thm_steel_ferrous_pipes",
        "thm_precision_engineering",
        "Supply specialty alloy steels and forging billets.",
        "Specialty steel mills furnish high-grade alloys for precision machining and castings.",
        "Machine alloy steels, forgings and specialty metal billets.",
        "Precision gears, bearings and aerospace castings start from specialty steel feedstocks.",
    ),
    (
        "thm_steel_ferrous_pipes",
        "thm_industrial_machinery_automation",
        "Supply heavy structural plates and alloy steels for machinery.",
        "Boilers, turbines, cranes and machine tools consume heavy alloy steel tonnage.",
        "Fabricate boilers, turbines and cranes from alloy steels.",
        "Capital-goods builders depend on heavy steel plates and forgings.",
    ),
    (
        "thm_precision_engineering",
        "thm_robotics",
        "Supply precision gears, roller screws and machined actuator shafts.",
        "Precision component engineers build tight-tolerance mechanical parts used in robotic joints.",
        "Source micron-tolerance gears, bearings and actuator shafts.",
        "Articulated robotic actuators rely on zero-backlash gears and precision bearings.",
    ),
    (
        "thm_semiconductor_packaging_esdm",
        "thm_robotics",
        "Supply industrial control circuit boards and packaged power ICs.",
        "Electronics manufacturers assemble motion-control PCBs and sensor modules.",
        "Source industrial control PCBs and packaged power electronics.",
        "Robotic controllers, servo drives and vision sensors depend on rugged electronics.",
    ),
    (
        "thm_engineering_rd_embedded_software",
        "thm_robotics",
        "Develop embedded perception, control and autonomy software.",
        "ER&D teams build computer-vision and motion-planning software stacks.",
        "Run on embedded perception and motion-control software.",
        "Autonomous robots and self-driving systems depend on specialised embedded firmware.",
    ),
    (
        "thm_precision_engineering",
        "thm_industrial_machinery_automation",
        "Supply industrial bearings, gearboxes and machined shafts.",
        "Turbines, pumps, compressors and machine tools integrate precision bearings and drives.",
        "Integrate precision bearings, gearboxes and castings.",
        "Rotating factory machinery requires qualified industrial bearings and gearboxes.",
    ),
    (
        "thm_precision_engineering",
        "thm_defence_aerospace_shipbuilding",
        "Supply titanium airframe castings and aero-engine machined parts.",
        "Qualified precision engineers machine jet-engine airfoils and superalloy castings.",
        "Source titanium castings and machined aero-engine components.",
        "Fighter aircraft, rockets and naval systems depend on precision superalloy fabrication.",
    ),
    (
        "thm_semiconductor_packaging_esdm",
        "thm_defence_aerospace_shipbuilding",
        "Manufacture ruggedised military radar and avionics assemblies.",
        "High-reliability ESDM lines build radar boards and electronic-warfare subsystems.",
        "Procure ruggedised radar PCBs and avionics electronics.",
        "Military radars, missile seekers and avionics rely on domestic defence electronics.",
    ),
    (
        "thm_engineering_rd_embedded_software",
        "thm_defence_aerospace_shipbuilding",
        "Provide aerospace mechanical CAD and embedded avionics design.",
        "Engineering R&D teams deliver structural design and embedded software for aircraft.",
        "Use outsourced aerospace CAD and avionics software design.",
        "Aerospace platforms draw on specialised mechanical and embedded design engineering.",
    ),
    (
        "thm_industrial_machinery_automation",
        "thm_power_generation_utilities",
        "Supply steam turbines, boilers, pumps and plant control gear.",
        "Capital-goods makers furnish core generating equipment to thermal and nuclear stations.",
        "Procure steam turbines, boilers and engineered power pumps.",
        "Power stations depend on heavy boiler, turbine and pump manufacturers.",
    ),
    (
        "thm_industrial_machinery_automation",
        "thm_datacentre_cooling_power",
        "Supply high-horsepower backup generators and building controls.",
        "Genset and automation makers equip data centres with standby power and fire safety.",
        "Install backup diesel/gas gensets and automated building controls.",
        "Hyperscale campuses rely on industrial standby generators and fire-control gear.",
    ),

    # ------------------------------------------------------------------
    # Metals, Mining, Chemicals, Industrial Gases & Energy
    # ------------------------------------------------------------------
    (
        "thm_industrial_consumables_materials",
        "thm_coal_mining_engineering",
        "Supply bulk mining explosives and crusher wear liners.",
        "Open-cast coal and iron-ore mines consume recurring explosives and mill wear parts.",
        "Consume bulk mining explosives and mill wear liners.",
        "Mining operations depend on continuous supply of explosives and abrasion-resistant liners.",
    ),
    (
        "thm_industrial_consumables_materials",
        "thm_steel_ferrous_pipes",
        "Supply steel-furnace refractories and graphite electrodes.",
        "Blast and electric-arc steel furnaces continually replace refractory linings and electrodes.",
        "Replace refractory bricks and graphite electrodes in furnaces.",
        "Steelmaking furnaces rely on recurring refractory and electrode consumables.",
    ),
    (
        "thm_industrial_gases_cryogenics",
        "thm_steel_ferrous_pipes",
        "Run on-site oxygen and nitrogen air-separation plants for mills.",
        "Industrial-gas suppliers pipe continuous oxygen into integrated steel furnaces.",
        "Consume piped on-site oxygen and nitrogen in steelmaking.",
        "Integrated steel complexes rely on dedicated on-site air-separation gas plants.",
    ),
    (
        "thm_coal_mining_engineering",
        "thm_steel_ferrous_pipes",
        "Supply iron ore and prime coking coal to steel furnaces.",
        "Domestic miners furnish iron ore and washed coking coal for primary steelmaking.",
        "Smelt iron ore and coking coal in blast and DRI furnaces.",
        "Integrated steel mills depend directly on iron-ore and coking-coal supply.",
    ),
    (
        "thm_coal_mining_engineering",
        "thm_power_generation_utilities",
        "Supply thermal coal and lignite to baseload power stations.",
        "Thermal power utilities burn domestic coal and lignite for continuous electricity output.",
        "Burn domestic thermal coal and lignite for baseload power.",
        "Coal and lignite fuel the majority of India's baseload thermal generation fleet.",
    ),
    (
        "thm_waste_collection_recycling",
        "thm_aluminium_copper_zinc",
        "Supply recycled secondary aluminium, copper and lead ingots.",
        "Scrap recyclers return refined secondary non-ferrous metals to industrial markets.",
        "Blend recycled scrap aluminium, copper and lead streams.",
        "Secondary metal recovery supplements primary bauxite and ore smelting.",
    ),
    (
        "thm_power_generation_utilities",
        "thm_aluminium_copper_zinc",
        "Deliver continuous baseload electricity for metal smelting.",
        "Primary aluminium smelters consume large continuous power loads.",
        "Require continuous baseload electricity for aluminium smelting.",
        "Electrolytic aluminium production is highly power-intensive.",
    ),
    (
        "thm_aluminium_copper_zinc",
        "thm_transformer_grid_bottlenecks",
        "Supply electrical copper windings and aluminium conductors.",
        "Power transformers and overhead transmission lines consume copper and aluminium.",
        "Use electrical-grade copper and aluminium conductors.",
        "High-voltage transformers and overhead lines rely on copper and aluminium.",
    ),
    (
        "thm_aluminium_copper_zinc",
        "thm_solar_wind_equipment",
        "Supply extruded aluminium solar frames and copper generator windings.",
        "PV module and wind-turbine plants fabricate frames and windings from non-ferrous metals.",
        "Use aluminium frames and copper windings in panels and turbines.",
        "Solar modules and wind generators depend on aluminium and copper supply.",
    ),
    (
        "thm_solar_wind_equipment",
        "thm_renewable_power_developers",
        "Supply domestic solar PV modules and wind turbine generators.",
        "Clean-energy equipment factories deliver panels and turbines to utility renewable parks.",
        "Procure domestic solar modules and wind turbines.",
        "Renewable developers install PV panels and wind turbines to commission new GW capacity.",
    ),
    (
        "thm_transformer_grid_bottlenecks",
        "thm_power_generation_utilities",
        "Supply 765 kV power transformers, HVDC links and substations.",
        "Grid equipment makers equip transmission utilities to carry bulk electricity nationwide.",
        "Procure high-voltage transformers, substations and transmission lines.",
        "Power utilities rely on substation and transformer deliveries to evacuate electricity.",
    ),
    (
        "thm_transformer_grid_bottlenecks",
        "thm_renewable_power_developers",
        "Supply pooling substations and grid interconnects for green parks.",
        "Transmission equipment enables solar and wind farms to evacuate power onto the grid.",
        "Require pooling substations and grid capacity for evacuation.",
        "Renewable commissioning schedules depend on substation and transmission availability.",
    ),
    (
        "thm_transformer_grid_bottlenecks",
        "thm_datacentre_cooling_power",
        "Supply high-voltage grid substations and power skids to campuses.",
        "Grid equipment suppliers deliver dedicated substation power packages to hyperscale sites.",
        "Require high-voltage substations and modular grid interconnects.",
        "Hyperscale AI data centres depend on dedicated substation power feeds.",
    ),
    (
        "thm_oil_gas_exploration_refining",
        "thm_gas_pipelines_city_gas",
        "Supply domestic natural gas and LPG into national pipelines.",
        "Upstream gas fields and refineries feed cross-country pipelines and city utilities.",
        "Transport domestic gas and refinery LPG through pipeline grids.",
        "Gas pipeline and city-gas operators source domestic gas alongside LNG imports.",
    ),
    (
        "thm_industrial_gases_cryogenics",
        "thm_gas_pipelines_city_gas",
        "Supply vacuum-insulated cryogenic tanks and LNG transport trailers.",
        "Cryogenic hardware makers build storage and transport vessels for LNG networks.",
        "Use cryogenic storage tanks and LNG road trailers.",
        "Coastal LPG storage and off-grid LNG distribution rely on cryogenic vessels.",
    ),
    (
        "thm_oil_gas_exploration_refining",
        "thm_specialty_industrial_chemicals",
        "Supply petrochemical benzene, naphtha and aromatic feedstocks.",
        "Refinery streams furnish base hydrocarbon building blocks to specialty chemical plants.",
        "Source petrochemical benzene, naphtha and aromatic monomers.",
        "Specialty chemical chains start from refinery-derived petrochemical feedstocks.",
    ),
    (
        "thm_oil_gas_exploration_refining",
        "thm_airlines_airports_travel",
        "Supply aviation turbine fuel (ATF) to passenger airlines.",
        "Domestic oil refiners supply jet fuel across Indian airport hydrant networks.",
        "Purchase aviation turbine fuel from domestic refineries.",
        "Jet fuel is the single largest operating cost input for passenger airlines.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_semiconductor_packaging_esdm",
        "Supply electronic-grade process chemicals and specialty additives.",
        "Chip packaging and PCB factories use ultra-pure specialty chemicals.",
        "Source electronic-grade chemicals and specialty substrates.",
        "Semiconductor packaging and PCB lines require high-purity chemical inputs.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_drug_outsourcing_cdmo_apis",
        "Supply fine chemical intermediates and fluorinated building blocks.",
        "Chemical plants furnish multi-step intermediates to pharmaceutical synthesis units.",
        "Source fine chemical intermediates and specialty solvents.",
        "API and CDMO plants depend on domestic specialty chemical feedstocks.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_fertilisers_crop_protection",
        "Supply industrial ammonia, nitric acid and agrochemical intermediates.",
        "Chemical units furnish base acids and active intermediates to fertiliser and crop-care plants.",
        "Use ammonia, nitric acid and chemical intermediates.",
        "Fertiliser and crop-protection makers depend on domestic chemical intermediates.",
    ),
    (
        "thm_gas_pipelines_city_gas",
        "thm_fertilisers_crop_protection",
        "Deliver piped natural gas feedstock to domestic urea plants.",
        "National gas pipelines supply methane feedstock for urea production.",
        "Consume piped natural gas as primary urea feedstock.",
        "Domestic urea factories depend on continuous natural-gas pipeline supply.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_personal_home_care",
        "Supply oleochemical surfactants and pinene aroma molecules.",
        "Specialty chemical makers supply fragrance ingredients and surfactants to FMCG houses.",
        "Source surfactants, oleochemicals and aroma ingredients.",
        "Soaps, detergents and personal-care brands formulate specialty chemical ingredients.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_diagnostic_test_kits",
        "Supply medical-grade polymers and diagnostic reagent substrates.",
        "Rapid IVD kit factories procure precision polymers and chemical reagents.",
        "Source medical polymers and chemical test reagents.",
        "Physical diagnostic test kits rely on specialised chemical substrates.",
    ),
    (
        "thm_specialty_industrial_chemicals",
        "thm_medical_devices_consumables",
        "Supply medical-grade polymer resins and elastomers.",
        "Sterile catheter and infusion makers mould medical-grade polymers.",
        "Mould medical-grade polymer resins and elastomers.",
        "Hospital medical disposables require certified medical polymer feedstocks.",
    ),

    # ------------------------------------------------------------------
    # Digital India, Semiconductors, Data Centres & Software
    # ------------------------------------------------------------------
    (
        "thm_semiconductor_packaging_esdm",
        "thm_urban_connectivity",
        "Assemble 4G/5G radio units, optical transport and routing hardware.",
        "Domestic ESDM plants build telecom electronics and broadband network gear.",
        "Deploy 5G radio, optical-transport and broadband hardware.",
        "Telecom operators and fibre networks rely on domestic electronics assembly.",
    ),
    (
        "thm_semiconductor_packaging_esdm",
        "thm_datacentre_cooling_power",
        "Assemble server circuit boards, networking gear and power modules.",
        "Complex electronics lines build server and power-management boards for compute halls.",
        "Source server circuit boards and power electronics.",
        "Domestic AI servers and power systems rely on complex electronics manufacturing.",
    ),
    (
        "thm_semiconductor_packaging_esdm",
        "thm_home_appliances_electronics",
        "Assemble smartphones, displays and printed circuit boards.",
        "Domestic EMS plants manufacture circuit boards and finished consumer electronics.",
        "Source printed circuit boards and contract electronics builds.",
        "Appliance and phone brands rely on domestic electronics assemblers.",
    ),
    (
        "thm_cooling_heat_resilience",
        "thm_datacentre_cooling_power",
        "Supply commercial chillers and electro-mechanical cooling plants.",
        "HVAC specialists build chilled-water and precision thermal systems for server halls.",
        "Install commercial chillers and electro-mechanical cooling.",
        "High-density AI server racks require continuous industrial cooling infrastructure.",
    ),
    (
        "thm_urban_connectivity",
        "thm_datacentre_cooling_power",
        "Supply high-density optical fibre and subsea network links.",
        "Optical-fibre makers and carriers connect data-centre campuses to enterprise traffic.",
        "Connect server halls with high-density optical fibre.",
        "Hyperscale data centres require low-latency terrestrial and subsea optical fibre.",
    ),
    (
        "thm_datacentre_cooling_power",
        "thm_it_consulting_cloud_services",
        "Host enterprise cloud platforms and AI compute workloads.",
        "Colocation halls and AI servers provide physical compute capacity for cloud services.",
        "Deploy enterprise cloud and AI workloads onto data centres.",
        "IT consulting and cloud engineering firms run client applications atop data centres.",
    ),
    (
        "thm_it_consulting_cloud_services",
        "thm_financial_software_infrastructure",
        "Integrate and customise enterprise cloud and core banking stacks.",
        "IT engineering teams implement and modernise core financial software suites.",
        "Rely on enterprise cloud and systems-integration engineering.",
        "Banks and financial platforms deploy core software with cloud systems integrators.",
    ),
    (
        "thm_urban_connectivity",
        "thm_online_marketplaces_classifieds",
        "Provide mobile 5G data and home broadband reaching shoppers.",
        "Telecom networks carry mobile and broadband traffic for online commerce.",
        "Reach buyers and SME sellers over mobile 5G and broadband.",
        "Digital marketplaces depend on ubiquitous low-cost mobile connectivity.",
    ),
    (
        "thm_urban_connectivity",
        "thm_quick_commerce_food_delivery",
        "Provide mobile 5G connectivity and real-time rider GPS links.",
        "Wireless broadband powers instant consumer ordering and dark-store rider dispatch.",
        "Depend on mobile 5G networks for instant ordering and dispatch.",
        "10-minute delivery platforms rely continuously on mobile data networks.",
    ),
    (
        "thm_urban_connectivity",
        "thm_education_stationery",
        "Deliver hybrid online test-prep classes over broadband.",
        "Affordable mobile data enables live and recorded digital coaching across cities.",
        "Deliver online test-prep classes over home and mobile broadband.",
        "Hybrid education platforms depend on reliable student internet access.",
    ),

    # ------------------------------------------------------------------
    # Concrete Financial-Service Chains (Page 4: Registrar -> Mutual Fund, etc.)
    # ------------------------------------------------------------------
    (
        "thm_fund_recordkeeping",
        "thm_sip_economy",
        "Provide SEBI-licensed folio accounting and SIP transaction servicing.",
        "Mutual-fund registrars process investor KYC, SIP debits and unit records for AMCs.",
        "Contract SEBI-licensed registrars for folio and SIP accounting.",
        "Every mutual fund appoints a registrar to run investor records and daily statements.",
    ),
    (
        "thm_fund_recordkeeping",
        "thm_ipos_capital_raising",
        "Process public-issue applications, allotments and share credits.",
        "Share registrars reconcile retail and institutional bids during primary IPO issues.",
        "Engage share registrars for IPO allotments and refunds.",
        "Investment bankers and issuers rely on registrars to execute public-issue allotments.",
    ),
    (
        "thm_stockbroking_margin_funding",
        "thm_exchanges_clearing",
        "Route retail and institutional orders to exchange matching engines.",
        "SEBI-registered brokers channel trading flow onto regulated stock and commodity venues.",
        "Receive client order flow from registered trading members.",
        "Stock and commodity exchanges rely on brokers to route investor orders.",
    ),
    (
        "thm_exchanges_clearing",
        "thm_demat_securities_records",
        "Deliver T+1 settled equity trades into central depository accounts.",
        "Clearing corporations transfer settled share ownership to central depositories.",
        "Record legal share ownership following T+1 exchange settlement.",
        "Depositories credit electronic share balances directly from cleared exchange trades.",
    ),
    (
        "thm_credit_ratings_bond_markets",
        "thm_infrastructure_power_finance",
        "Provide credit ratings required for rated infrastructure bonds.",
        "Rating agencies assess bond issuances enabling wholesale infra lenders to raise debt.",
        "Obtain credit ratings to issue long-tenor infrastructure bonds.",
        "Power and rail financiers depend on independent credit ratings for bond market access.",
    ),
    (
        "thm_financial_software_infrastructure",
        "thm_deposits_everyday_banking",
        "Provide core banking ledgers, lending and payment software suites.",
        "Banking software makers run deposit ledgers, loan engines and real-time settlements.",
        "Run core deposit ledgers and payments on banking software.",
        "Commercial banks rely on licensed core-banking and treasury software platforms.",
    ),
    (
        "thm_financial_software_infrastructure",
        "thm_merchant_payments",
        "Provide card-issuing, payment-switch and checkout gateway software.",
        "Financial infrastructure vendors power digital checkout processing for merchant acquirers.",
        "Operate checkout terminals on payment gateway and switch software.",
        "Merchant payment processors depend on underlying card-switch and gateway software.",
    ),
    (
        "thm_merchant_payments",
        "thm_supermarkets_modern_retail",
        "Provide POS checkout terminals, QR Soundboxes and card processing.",
        "Payment processors equip retail counters with card swipe and digital checkout hardware.",
        "Accept card and QR checkouts via merchant POS terminals.",
        "Organised retail chains rely on POS terminals and payment gateways at every counter.",
    ),
    (
        "thm_reinsurance",
        "thm_life_insurance_retirement",
        "Provide mortality reinsurance buffering large life-claim exposure.",
        "Reinsurers accept portions of primary life insurers' catastrophic mortality risk.",
        "Cede large mortality tail risk to reinsurance treaties.",
        "Life underwriters purchase reinsurance to protect balance-sheet solvency.",
    ),
    (
        "thm_reinsurance",
        "thm_health_motor_insurance",
        "Provide catastrophe and property reinsurance to general insurers.",
        "Reinsurers absorb large flood, cyclone and commercial fire losses from primary insurers.",
        "Transfer catastrophe and large-loss risk to reinsurers.",
        "General insurers rely on reinsurance treaties to buffer major event claims.",
    ),

    # ------------------------------------------------------------------
    # Healthcare & Pharmaceuticals
    # ------------------------------------------------------------------
    (
        "thm_drug_outsourcing_cdmo_apis",
        "thm_branded_generic_medicines",
        "Supply active pharmaceutical ingredients and contract dosage runs.",
        "API and CDMO specialists manufacture active molecules and sterile vials for drug brands.",
        "Source active pharmaceutical ingredients and contract manufacturing.",
        "Finished medicine formulators depend on API suppliers and sterile CDMOs.",
    ),
    (
        "thm_branded_generic_medicines",
        "thm_hospitals_clinical_care",
        "Supply critical-care, oncology and chronic hospital medicines.",
        "Pharmaceutical makers furnish prescription drugs dispensed in hospital pharmacies.",
        "Dispense branded oncology, critical-care and chronic therapies.",
        "In-patient wards and hospital pharmacies procure prescription formulations.",
    ),
    (
        "thm_medical_devices_consumables",
        "thm_hospitals_clinical_care",
        "Supply sterile catheters, infusion sets, dialysis and surgical devices.",
        "Medtech makers provide recurring hospital disposables and interventional implants.",
        "Consume sterile catheters, implants and dialysis consumables.",
        "Operating theatres and ICUs depend on steady medical-device and consumable supply.",
    ),
    (
        "thm_industrial_gases_cryogenics",
        "thm_hospitals_clinical_care",
        "Supply liquid medical oxygen and hospital cryogenic storage tanks.",
        "Industrial gas suppliers deliver medical-grade oxygen directly to hospital manifolds.",
        "Rely on liquid medical oxygen and hospital cryogenic storage.",
        "Clinical wards and ICUs require uninterrupted medical-oxygen supply.",
    ),
    (
        "thm_diagnostic_test_kits",
        "thm_diagnostic_labs",
        "Supply physical IVD rapid test kits and clinical assay reagents.",
        "Test-kit makers furnish screening kits and reagents used in sample testing.",
        "Procure diagnostic test kits and clinical screening reagents.",
        "Pathology labs and clinics use physical IVD kits and reagents to test patient samples.",
    ),

    # ------------------------------------------------------------------
    # Farm to Shelf & Consumer Retail
    # ------------------------------------------------------------------
    (
        "thm_fertilisers_crop_protection",
        "thm_agri_processing_staples",
        "Support crop yields feeding rice, cane, oilseed and coffee mills.",
        "Soil nutrition and crop care sustain harvest volumes processed by agricultural mills.",
        "Process harvested cane, paddy, oilseed and coffee crops.",
        "Food mills depend on steady regional farm output supported by agricultural inputs.",
    ),
    (
        "thm_agri_processing_staples",
        "thm_packaged_foods_beverages",
        "Supply refined edible oils, milled flour, sugar and instant coffee.",
        "Agricultural processors furnish staple ingredients to branded food and drink companies.",
        "Source milled grains, edible oils, sugar and coffee.",
        "Packaged-food makers rely on processed agricultural staples as core ingredients.",
    ),
    (
        "thm_agri_processing_staples",
        "thm_spirits_beer_tobacco",
        "Supply grain alcohol, molasses spirits and processed leaf tobacco.",
        "Distilleries and tobacco processors supply base agricultural feedstocks to beverage makers.",
        "Source grain spirits, molasses and cured leaf tobacco.",
        "Distillers, brewers and cigarette makers rely on processed agricultural feedstocks.",
    ),
    (
        "thm_agri_processing_staples",
        "thm_supermarkets_modern_retail",
        "Supply branded basmati rice, edible oils and packaged staples.",
        "Agri processors place consumer-packed rice and oil brands onto retail shelves.",
        "Stock branded basmati rice, cooking oils and kitchen staples.",
        "Supermarkets carry high-turn household staples from integrated agri processors.",
    ),
    (
        "thm_packaged_foods_beverages",
        "thm_supermarkets_modern_retail",
        "Supply branded biscuits, noodles, tea and bottled beverages.",
        "Consumer food brands drive daily grocery footfall across organised supermarkets.",
        "Merchandise branded biscuits, snacks and bottled drinks.",
        "Value supermarkets depend on national packaged-food brands for repeat basket traffic.",
    ),
    (
        "thm_packaged_foods_beverages",
        "thm_quick_commerce_food_delivery",
        "Supply snacks, cold drinks and staples to 10-minute dark stores.",
        "Packaged-food brands stock hyperlocal micro-warehouses for instant doorstep delivery.",
        "Fulfil snacks, beverages and staples from 10-minute dark stores.",
        "Quick-commerce platforms rely on high-velocity packaged-food brands.",
    ),
    (
        "thm_personal_home_care",
        "thm_supermarkets_modern_retail",
        "Supply soaps, oral care, detergents and grooming brands.",
        "Household personal-care brands stock modern retail aisles nationwide.",
        "Stock soaps, skincare, oral care and home hygiene essentials.",
        "Organised supermarkets and beauty chains merchandise personal-care portfolios.",
    ),
    (
        "thm_personal_home_care",
        "thm_quick_commerce_food_delivery",
        "Supply urban grooming and household essentials to dark stores.",
        "Personal-care brands replenish convenience baskets through 10-minute delivery apps.",
        "Replenish soaps, skincare and detergents in 10-minute orders.",
        "Quick-commerce apps fulfil everyday personal and home-care replenishment.",
    ),
    (
        "thm_apparel_footwear_textiles",
        "thm_supermarkets_modern_retail",
        "Supply branded clothing, innerwear, footwear and eyewear.",
        "Apparel and textile makers stock value-fashion and omnichannel retail chains.",
        "Merchandise apparel, footwear and eyewear across retail stores.",
        "Modern retail chains retail private-label and branded fashion lines.",
    ),
    (
        "thm_apparel_footwear_textiles",
        "thm_online_marketplaces_classifieds",
        "List mass-market fashion and home textiles on e-commerce platforms.",
        "Apparel manufacturers reach Tier-2/3 shoppers via asset-light online marketplaces.",
        "Connect apparel and textile sellers with online shoppers.",
        "Fashion and home textiles form a core product category on digital marketplaces.",
    ),
    (
        "thm_education_stationery",
        "thm_supermarkets_modern_retail",
        "Distribute notebooks, pencils and art kits through modern retail.",
        "Stationery manufacturers stock school supplies across organised retail chains.",
        "Stock school notebooks, pens and stationery lines.",
        "Modern supermarkets carry seasonal back-to-school stationery assortments.",
    ),
]


# ----------------------------------------------------------------------
# 2. ECONOMIC SENSITIVITIES (Completely Separate from Supply Chain!)
#    Zero supply-chain arrows — strictly macro scenarios & financial traits
# ----------------------------------------------------------------------
# Format: themeId -> list of (targetThemeId, direction, explanation)
ECONOMIC_SENSITIVITIES_MAP: Dict[str, List[Tuple[str, str, str]]] = {
    "thm_housing_development": [
        ("thm_rates_remain_high", "headwind", "Elevated mortgage rates raise monthly EMIs and can slow mid-income homebuyer bookings."),
        ("thm_rates_fall", "tailwind", "Lower policy rates improve residential EMI affordability across Indian cities."),
    ],
    "thm_plumbing_sanitation": [
        ("thm_falling_crude_oil", "tailwind", "Crude-derivative declines can ease PVC and CPVC polymer resin costs after existing inventory clears."),
    ],
    "thm_water_wastewater": [
        ("thm_public_investment_slows", "headwind", "Slower municipal or state water-scheme disbursements can delay new tenders and stretch receivables."),
    ],
    "thm_metro_urban_rail": [
        ("thm_public_investment_slows", "headwind", "Lower public spending may delay new metro corridor tenders and milestone payments."),
    ],
    "thm_rental_offices_retail_space": [
        ("thm_rates_remain_high", "headwind", "Higher domestic bond yields lift REIT refinancing costs and benchmark yield expectations."),
        ("thm_recurring_renewal_revenue", "tailwind", "Multi-year contracted tenant leases generate predictable recurring annuity cash flows."),
    ],
    "thm_housing_aftercare": [
        ("thm_falling_crude_oil", "tailwind", "Lower petroleum-derivative costs ease monomer, solvent and resin input bills for paints and adhesives."),
        ("thm_pricing_power", "tailwind", "Trusted decorative paint and adhesive franchises have historically defended margins across input spikes."),
    ],
    "thm_defence_aerospace_shipbuilding": [
        ("thm_public_investment_slows", "headwind", "Lower Ministry of Defence capital outlays or delayed approvals slow fresh order inflows."),
        ("thm_order_book_to_cash", "conditional", "Multi-year funded backlogs convert to revenue over 3–8 years; cash collection tracks milestone execution."),
        ("thm_installed_base_spare_parts", "tailwind", "Delivered aircraft and naval fleets generate decades of recurring MRO, refit and spare-parts demand."),
    ],
    "thm_china_plus_one": [
        ("thm_rupee_weakens", "tailwind", "A weaker rupee lifts INR export realisations unless offset by imported inputs or client price resets."),
        ("thm_export_receipts_natural_hedges", "conditional", "Audited currency-matching tables separate net FX earners from naturally hedged global exporters."),
    ],
    "thm_sip_economy": [
        ("thm_trading_activity_cools", "headwind", "Equity market drawdowns trim AUM-based management fees even when monthly SIP inflows stay sticky."),
    ],
    "thm_fund_recordkeeping": [
        ("thm_trading_activity_cools", "mixed", "Market pullbacks soften AUM-tiered fees while sticky investor folios cushion servicing revenue."),
    ],
    "thm_wealth_management": [
        ("thm_trading_activity_cools", "mixed", "Quiet equity markets slow transactional broking while recurring advisory fees buffer revenue."),
    ],
    "thm_stockbroking_margin_funding": [
        ("thm_trading_activity_cools", "headwind", "Slower retail trading volumes and smaller margin-funding books cut brokerage revenue immediately."),
    ],
    "thm_exchanges_clearing": [
        ("thm_trading_activity_cools", "headwind", "Lower derivatives and cash turnover cuts transaction fees while annual listing fees cushion declines."),
    ],
    "thm_demat_securities_records": [
        ("thm_trading_activity_cools", "mixed", "Delivery and IPO transaction fees soften in quiet markets while annual issuer custody fees remain recurring."),
        ("thm_recurring_renewal_revenue", "tailwind", "Listed companies pay recurring annual custody charges independent of daily trading volume."),
    ],
    "thm_ipos_capital_raising": [
        ("thm_trading_activity_cools", "headwind", "Risk-off equity markets delay IPO launches and investment-banking fee closures."),
    ],
    "thm_credit_ratings_bond_markets": [
        ("thm_rates_remain_high", "headwind", "Elevated bond yields can delay opportunistic corporate debt issuance and initial rating mandates."),
    ],
    "thm_passenger_commercial_vehicles": [
        ("thm_rates_fall", "tailwind", "Lower vehicle-loan EMIs improve affordability for passenger cars and commercial fleet replacements."),
    ],
    "thm_two_wheelers_electric_mobility": [
        ("thm_disruption_ai_ev_digital", "mixed", "Electric scooter adoption reshapes legacy petrol commuter lineups while opening EV platforms."),
    ],
    "thm_ev_components": [
        ("thm_disruption_ai_ev_digital", "tailwind", "Powertrain electrification shifts vehicle component value from combustion hardware toward motors, electronics and batteries."),
    ],
    "thm_auto_parts_tyres_batteries": [
        ("thm_falling_crude_oil", "tailwind", "Lower crude prices ease petrochemical synthetic rubber and carbon-black costs for tyre makers."),
        ("thm_disruption_ai_ev_digital", "mixed", "EV adoption challenges combustion-only pistons and starter batteries while creating thermal and cell pivots."),
    ],
    "thm_railway_modernisation": [
        ("thm_public_investment_slows", "headwind", "Lower Union railway capital budgets slow new wagon, locomotive and Kavach signalling tenders."),
    ],
    "thm_railway_braking_systems": [
        ("thm_public_investment_slows", "headwind", "Slower railway rolling-stock awards moderate OEM brake deliveries while replacement spares recur."),
    ],
    "thm_heavy_civil_epc_roads": [
        ("thm_public_investment_slows", "headwind", "Slower NHAI and state public capex tenders directly moderate civil EPC order inflows."),
        ("thm_order_book_to_cash", "conditional", "Working-capital discipline depends on turning multi-year public backlogs into milestone cash."),
    ],
    "thm_transformer_grid_bottlenecks": [
        ("thm_order_book_to_cash", "conditional", "Strong multi-year substation backlogs convert into cash as transformers clear factory acceptance."),
    ],
    "thm_oil_gas_exploration_refining": [
        ("thm_falling_crude_oil", "mixed", "Lower Brent crude reduces upstream producer realisations while widening downstream retail marketing spreads, subject to inventory swings."),
        ("thm_disruption_ai_ev_digital", "headwind", "Long-term transport electrification gradually shifts retail fuel and combustion lubricant demand."),
    ],
    "thm_it_consulting_cloud_services": [
        ("thm_rupee_weakens", "tailwind", "Weaker INR boosts rupee realisations on USD and EUR export contracts, partially offset by onsite payrolls."),
        ("thm_disruption_ai_ev_digital", "mixed", "Generative AI tools compress legacy headcount maintenance while expanding enterprise AI platform budgets."),
    ],
    "thm_engineering_rd_embedded_software": [
        ("thm_rupee_weakens", "tailwind", "Offshore engineering R&D billings earn foreign currency that translates higher when the rupee weakens."),
    ],
    "thm_healthcare_enterprise_bpm": [
        ("thm_rupee_weakens", "tailwind", "US healthcare and financial BPM export contracts benefit from rupee depreciation over hedge cycles."),
        ("thm_disruption_ai_ev_digital", "mixed", "AI automation reshapes routine claims coding while expanding higher-value clinical analytics work."),
    ],
    "thm_branded_generic_medicines": [
        ("thm_rupee_weakens", "tailwind", "Export-heavy pharma firms earn USD and EUR sales, partially offset by overseas marketing and R&D costs."),
        ("thm_export_receipts_natural_hedges", "conditional", "Audited FX sensitivity notes verify net foreign-exchange earnings across global drug markets."),
        ("thm_net_cash_businesses", "tailwind", "Several established Indian pharmaceutical leaders operate debt-free with substantial liquid reserves."),
    ],
    "thm_drug_outsourcing_cdmo_apis": [
        ("thm_rupee_weakens", "tailwind", "Global innovator synthesis contracts earn foreign currency benefiting from rupee weakness as hedges mature."),
        ("thm_export_receipts_natural_hedges", "conditional", "High domestic manufacturing cost bases create strong net FX inflows on export drug synthesis."),
    ],
    "thm_deposits_everyday_banking": [
        ("thm_rates_fall", "mixed", "Floating repo-linked loans reprice downward faster than fixed-rate term deposits, temporarily testing bank margins."),
        ("thm_rates_remain_high", "mixed", "Elevated yields intensify retail deposit competition and reward franchises with low-cost CASA balances."),
    ],
    "thm_cards_consumer_credit": [
        ("thm_rates_remain_high", "headwind", "Standalone wholesale-funded card and consumer NBFCs face higher borrowing costs when yields stay elevated."),
    ],
    "thm_home_loans": [
        ("thm_rates_fall", "tailwind", "Lower market yields ease wholesale borrowing costs for housing finance companies and lower monthly buyer EMIs."),
        ("thm_rates_remain_high", "headwind", "Prolonged elevated rates raise wholesale debt rollover costs and test borrower EMI affordability."),
    ],
    "thm_vehicle_equipment_finance": [
        ("thm_rates_fall", "tailwind", "Falling market yields can widen net spreads on fixed-rate commercial-vehicle and tractor loan books."),
        ("thm_rates_remain_high", "headwind", "Elevated wholesale borrowing rates compress margins on fixed-rate vehicle portfolios."),
    ],
    "thm_gold_backed_lending": [
        ("thm_gold_prices_change", "mixed", "Rising gold prices expand per-gram loan headroom; sharp drops tighten LTV buffers and trigger auctions."),
    ],
    "thm_small_business_invoice_finance": [
        ("thm_rates_remain_high", "headwind", "Elevated market yields raise wholesale funding costs for MSME NBFCs and borrower interest burdens."),
    ],
    "thm_infrastructure_power_finance": [
        ("thm_public_investment_slows", "headwind", "Slower central and state power, rail or urban capex directly moderates sovereign project disbursements."),
    ],
    "thm_personal_home_care": [
        ("thm_falling_crude_oil", "tailwind", "Lower crude derivatives ease detergent surfactant and plastic packaging input costs."),
        ("thm_negative_operating_wc", "tailwind", "Fast distributor cash turns enable sustained negative working capital across leading FMCG brands."),
        ("thm_pricing_power", "tailwind", "Category-leading oral and personal-care brands defend gross margins through input inflation."),
    ],
    "thm_packaged_foods_beverages": [
        ("thm_negative_operating_wc", "tailwind", "Quick inventory turnover and cash collections fund operations with minimal working capital."),
        ("thm_pricing_power", "tailwind", "Pack-price discipline lets established food brands absorb agricultural input swings."),
    ],
    "thm_apparel_footwear_textiles": [
        ("thm_rupee_weakens", "tailwind", "Export home-textile and knitwear producers earn stronger rupee realisations when USD appreciates."),
    ],
    "thm_jewellery_watches_grading": [
        ("thm_gold_prices_change", "mixed", "Higher bullion lifts showroom ticket sizes while nudging gram mix; gold-metal-loan leases hedge inventory margins."),
    ],
    "thm_specialty_industrial_chemicals": [
        ("thm_falling_crude_oil", "mixed", "Crude-derivative swings influence benzene, phenol and carbon-black input costs alongside finished pricing."),
    ],
    "thm_airlines_airports_travel": [
        ("thm_falling_crude_oil", "tailwind", "Lower jet fuel costs may improve airline margins. Fare competition and currency depreciation can offset the benefit."),
    ],
    "thm_media_cinemas_vfx": [
        ("thm_disruption_ai_ev_digital", "mixed", "Digital OTT streaming pressures linear television ad share while AI tools reshape film VFX production."),
    ],
    # On the 8 Macro Scenarios & 8 Financial Characteristics themselves:
    "thm_falling_crude_oil": [
        ("thm_airlines_airports_travel", "tailwind", "Lower crude eases jet-fuel bills, though airfare rivalry and FX can offset gains."),
        ("thm_housing_aftercare", "tailwind", "Crude-linked paint resins, monomers and solvents ease with a 1–2 quarter inventory lag."),
        ("thm_auto_parts_tyres_batteries", "tailwind", "Petrochemical synthetic rubber and carbon-black costs soften for tyre makers."),
        ("thm_oil_gas_exploration_refining", "mixed", "Upstream producers face lower realisations while downstream marketers balance spreads against stock losses."),
    ],
    "thm_rates_remain_high": [
        ("thm_home_loans", "headwind", "Wholesale-funded housing finance companies face higher debt rollovers while buyers face elevated mortgage EMIs."),
        ("thm_vehicle_equipment_finance", "headwind", "Fixed-rate commercial-vehicle lenders face spread pressure when wholesale borrowing stays high."),
        ("thm_housing_development", "headwind", "Sustained elevated mortgage rates can test mid-income residential demand."),
        ("thm_net_cash_businesses", "tailwind", "Debt-free firms holding liquid cash earn higher treasury interest yields."),
    ],
    "thm_rates_fall": [
        ("thm_deposits_everyday_banking", "mixed", "Repo-linked bank loans reset down faster than fixed term deposits, squeezing near-term NIMs."),
        ("thm_home_loans", "tailwind", "Wholesale housing finance company funding costs ease and lower EMIs support housing demand."),
        ("thm_vehicle_equipment_finance", "tailwind", "Fixed-rate vehicle NBFC spreads can widen as market borrowing costs decline."),
        ("thm_housing_development", "tailwind", "Improved mortgage affordability supports residential housing pre-sales."),
    ],
    "thm_rupee_weakens": [
        ("thm_branded_generic_medicines", "tailwind", "Net USD and EUR generic exporters earn higher rupee realisations, moderated by overseas costs."),
        ("thm_drug_outsourcing_cdmo_apis", "tailwind", "Indian contract drug synthesis hubs gain over rolling currency hedge cycles."),
        ("thm_it_consulting_cloud_services", "tailwind", "Offshore IT billings translate higher in INR, partly offset by onsite foreign payrolls."),
    ],
    "thm_gold_prices_change": [
        ("thm_gold_backed_lending", "mixed", "Higher gold expands loan headroom per gram; sharp drops compress LTV cushions."),
        ("thm_jewellery_watches_grading", "mixed", "Higher bullion lifts ticket values while gold-metal-loan leases hedge showroom margins."),
        ("thm_exchanges_clearing", "conditional", "Bullion volatility stimulates hedging turnover on regulated commodity exchanges."),
    ],
    "thm_trading_activity_cools": [
        ("thm_stockbroking_margin_funding", "headwind", "Order brokerage and margin-funding interest fall rapidly when retail trading slows."),
        ("thm_exchanges_clearing", "headwind", "Equity and derivatives transaction fees drop directly with market turnover."),
        ("thm_demat_securities_records", "mixed", "Delivery charges soften while recurring annual issuer custody fees provide a steady floor."),
        ("thm_sip_economy", "mixed", "Equity drawdowns trim AUM fees even when monthly SIP contributions continue."),
        ("thm_fund_recordkeeping", "mixed", "Asset-tiered servicing fees move with AUM while active investor folios stay sticky."),
    ],
    "thm_public_investment_slows": [
        ("thm_defence_aerospace_shipbuilding", "headwind", "Defence prime and shipyard order inflows track Ministry of Defence capital budgets."),
        ("thm_railway_modernisation", "headwind", "Wagon, trainset and Kavach awards depend on Union railway capital outlays."),
        ("thm_heavy_civil_epc_roads", "headwind", "Slower highway and public tenders reduce EPC book-to-bill ratios and stretch collections."),
        ("thm_infrastructure_power_finance", "headwind", "Sovereign project financiers track central and state grid and rail disbursements."),
    ],
    "thm_disruption_ai_ev_digital": [
        ("thm_ev_components", "tailwind", "Powertrain electrification expands demand for traction motors, batteries and EV electronics."),
        ("thm_auto_parts_tyres_batteries", "mixed", "Combustion injection and starter-battery incumbents invest in EV and lithium-cell pivots."),
        ("thm_it_consulting_cloud_services", "mixed", "Generative AI reshapes traditional headcount IT delivery while creating AI platform work."),
        ("thm_media_cinemas_vfx", "mixed", "OTT streaming shifts linear TV ad budgets while AI transforms visual-effects pipelines."),
    ],
    "thm_customers_pay_first": [
        ("thm_online_marketplaces_classifieds", "tailwind", "B2B subscription directories collect multi-year supplier fees ahead of service delivery."),
    ],
    "thm_negative_operating_wc": [
        ("thm_personal_home_care", "tailwind", "Branded FMCG leaders collect cash from distributors faster than supplier payables fall due."),
        ("thm_packaged_foods_beverages", "tailwind", "Fast-turning bakery and staple franchises self-fund operations with negative working capital."),
    ],
    "thm_net_cash_businesses": [
        ("thm_branded_generic_medicines", "tailwind", "Cash-generative Indian pharma leaders maintain debt-free balance sheets with liquid surpluses."),
        ("thm_rates_remain_high", "tailwind", "Higher domestic yields lift treasury income earned on unrestricted surplus cash."),
    ],
    "thm_pricing_power": [
        ("thm_personal_home_care", "tailwind", "Leading oral and personal-care brands defend gross margins through commodity shocks."),
        ("thm_packaged_foods_beverages", "tailwind", "Established food brands use pack-price discipline to absorb raw-material inflation."),
        ("thm_housing_aftercare", "tailwind", "Differentiated paint and adhesive brands protect realisations across input cycles."),
    ],
    "thm_recurring_renewal_revenue": [
        ("thm_rental_offices_retail_space", "tailwind", "Office REITs and malls earn multi-year contracted tenant lease annuities."),
        ("thm_financial_software_infrastructure", "tailwind", "Mission-critical core banking platforms renew annual maintenance and cloud licences."),
        ("thm_demat_securities_records", "tailwind", "Depositories bill recurring annual issuer custody fees every year."),
        ("thm_industrial_gases_cryogenics", "tailwind", "On-site gas plants run multi-decade take-or-pay facility contracts."),
    ],
    "thm_installed_base_spare_parts": [
        ("thm_industrial_machinery_automation", "tailwind", "Fielded gensets, turbines and compressors earn decades of aftermarket service and spares."),
        ("thm_industrial_consumables_materials", "tailwind", "Mines and cement mills continually replace wear liners and grinding media."),
        ("thm_defence_aerospace_shipbuilding", "tailwind", "Delivered aircraft and naval vessels drive multi-decade MRO and refit revenue."),
    ],
    "thm_order_book_to_cash": [
        ("thm_defence_aerospace_shipbuilding", "conditional", "Multi-year sovereign backlogs turn into operating cash across delivery milestones."),
        ("thm_transformer_grid_bottlenecks", "conditional", "Executable transformer order books convert as utility substations commission."),
        ("thm_solar_wind_equipment", "conditional", "Solar and wind factory backlogs convert to cash upon park delivery."),
    ],
    "thm_export_receipts_natural_hedges": [
        ("thm_branded_generic_medicines", "conditional", "International generic portfolios generate net USD and EUR receipts verified in FX footnotes."),
        ("thm_drug_outsourcing_cdmo_apis", "conditional", "Export drug synthesis plants earn foreign currency against largely domestic cost bases."),
        ("thm_rupee_weakens", "tailwind", "Net foreign-exchange earners benefit from rupee depreciation after natural overseas hedges."),
    ],
}


# ----------------------------------------------------------------------
# 3. ADJACENT / RELATED THEMES (Strictly OUTSIDE Upstream / Downstream!)
#    Shared tech, alternatives, connected industries, financial intermediaries,
#    and umbrella-trend relationships (thm_urbanisation, thm_china_plus_one)
# ----------------------------------------------------------------------
# Format: (themeA, themeB, relationshipType, labelA_to_B, explanationA_to_B, labelB_to_A, explanationB_to_A)
AdjacentPair = Tuple[str, str, str, str, str, str, str]

ADJACENT_THEME_PAIRS: List[AdjacentPair] = [
    # Financial intermediaries (lenders / distribution / capital allocation — NOT physical supply chains!)
    (
        "thm_home_loans",
        "thm_housing_development",
        "FINANCIAL_INTERMEDIARY",
        "Finances residential homebuyers",
        "Banks and housing finance companies extend 15–25 year mortgages enabling households to purchase flats from developers.",
        "Buyer purchases funded via mortgages",
        "Construction-linked mortgage disbursements convert homebuyer bookings into developer cash.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_home_loans",
        "FINANCIAL_INTERMEDIARY",
        "Funds bank mortgage books via deposits",
        "Universal banks deploy retail CASA and term deposits into residential mortgages while housing finance companies borrow wholesale.",
        "Funded by retail bank deposits or bank lines",
        "Mortgage lenders raise funding either through bank deposits or wholesale bank lines and bonds.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_small_business_invoice_finance",
        "FINANCIAL_INTERMEDIARY",
        "Funds MSME working-capital and trade credit",
        "Branch deposits finance bank SME books and wholesale term loans to MSME NBFCs.",
        "Funded via bank deposits and wholesale lines",
        "MSME lenders draw on retail bank deposits or wholesale bank credit lines.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_cards_consumer_credit",
        "FINANCIAL_INTERMEDIARY",
        "Underwrites cards and retail personal loans",
        "Universal banks issue credit cards and consumer credit alongside branch deposit accounts.",
        "Backed by bank deposits or wholesale funding",
        "Card issuers fund revolving receivables via bank deposits or wholesale market debt.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_sip_economy",
        "FINANCIAL_INTERMEDIARY",
        "Executes monthly household SIP auto-debits",
        "Retail bank accounts execute recurring NACH and UPI AutoPay mandates into mutual funds.",
        "Collects monthly SIP debits from bank accounts",
        "Household SIPs move money automatically from retail savings accounts into mutual-fund schemes.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_vehicle_equipment_finance",
        "FINANCIAL_INTERMEDIARY",
        "Provides bank lines to vehicle NBFCs",
        "Commercial banks lend wholesale term credit to asset-backed truck and tractor NBFCs.",
        "Raises bank term loans and bonds for fleet credit",
        "Vehicle finance NBFCs borrow from banks and bond markets to fund retail and fleet loans.",
    ),
    (
        "thm_deposits_everyday_banking",
        "thm_microfinance_rural_credit",
        "FINANCIAL_INTERMEDIARY",
        "Provides wholesale funding and SFB deposit base",
        "Small-finance banks and bank term loans fund doorstep rural microfinance portfolios.",
        "Funded via bank deposits and wholesale credit lines",
        "Microfinance lenders rely on bank borrowings or small-finance-bank retail deposits.",
    ),
    (
        "thm_vehicle_equipment_finance",
        "thm_passenger_commercial_vehicles",
        "FINANCIAL_INTERMEDIARY",
        "Finances passenger car and truck buyers",
        "NBFCs and banks finance the majority of commercial trucks, buses and passenger vehicles.",
        "Buyer purchases financed via vehicle loans",
        "Commercial fleet operators and car buyers rely on auto and truck financing.",
    ),
    (
        "thm_vehicle_equipment_finance",
        "thm_two_wheelers_electric_mobility",
        "FINANCIAL_INTERMEDIARY",
        "Finances commuter motorcycles and e-scooters",
        "Consumer and rural lenders extend two-wheeler loans to retail riders.",
        "Retail riders rely on two-wheeler finance",
        "Mass-market motorcycle and e-scooter sales depend heavily on retail instalment credit.",
    ),
    (
        "thm_vehicle_equipment_finance",
        "thm_tractors_farm_machinery",
        "FINANCIAL_INTERMEDIARY",
        "Finances rural tractors and farm implements",
        "Rural asset-backed NBFCs underwrite tractor purchases tied to agricultural harvest cycles.",
        "Farmers finance tractor purchases via rural NBFCs",
        "Rural tractor demand depends on accessible agricultural equipment credit.",
    ),
    (
        "thm_cards_consumer_credit",
        "thm_home_appliances_electronics",
        "FINANCIAL_INTERMEDIARY",
        "Finances point-of-sale consumer durable EMIs",
        "Retail instalment credit helps households purchase TVs, refrigerators and smartphones.",
        "Big-ticket sales aided by consumer EMI plans",
        "Point-of-sale instalment schemes lift affordability for home appliances and electronics.",
    ),
    (
        "thm_infrastructure_power_finance",
        "thm_power_generation_utilities",
        "FINANCIAL_INTERMEDIARY",
        "Provides long-tenor debt to power utilities",
        "Specialised power financiers fund generation plants, grids and state utility reforms.",
        "Financed by dedicated long-tenor power lenders",
        "Power utilities raise multi-year project debt from public infrastructure lenders.",
    ),
    (
        "thm_infrastructure_power_finance",
        "thm_renewable_power_developers",
        "FINANCIAL_INTERMEDIARY",
        "Finances utility solar, wind and storage parks",
        "Clean-energy lenders underwrite multi-year renewable generation capex.",
        "Funded via long-tenor clean-energy project debt",
        "Utility renewable parks rely on specialised infrastructure and green lenders.",
    ),
    (
        "thm_infrastructure_power_finance",
        "thm_railway_modernisation",
        "FINANCIAL_INTERMEDIARY",
        "Raises long-tenor debt for Indian Railways assets",
        "Sovereign-backed rail finance mobilises debt for locomotives, coaches and wagons.",
        "Rolling stock funded via dedicated rail finance",
        "Indian Railways finances rolling-stock expansion through long-tenor rail borrowing.",
    ),
    (
        "thm_wealth_management",
        "thm_sip_economy",
        "FINANCIAL_INTERMEDIARY",
        "Distributes regular-plan mutual funds and AIFs",
        "Wealth advisers allocate HNI and retail assets into mutual-fund schemes for trail or advisory fees.",
        "Regular-plan inflows channelled by wealth advisers",
        "Wealth managers and distributors channel regular-plan assets into mutual funds (bypassed on direct plans).",
    ),
    (
        "thm_sip_economy",
        "thm_exchanges_clearing",
        "FINANCIAL_INTERMEDIARY",
        "Deploys net fund inflows across listed exchanges",
        "Mutual-fund schemes execute underlying portfolio trades on regulated equity exchanges.",
        "Receives institutional portfolio flow from mutual funds",
        "Growing domestic mutual-fund assets deepen secondary-market liquidity on exchanges.",
    ),
    (
        "thm_exchanges_clearing",
        "thm_ipos_capital_raising",
        "FINANCIAL_INTERMEDIARY",
        "Lists newly public companies on trading boards",
        "Regulated exchanges list primary equity issues and earn ongoing annual listing fees.",
        "Lists public equity issues on regulated exchanges",
        "Investment bankers bring private companies to market on listed stock exchanges.",
    ),
    (
        "thm_demat_securities_records",
        "thm_ipos_capital_raising",
        "FINANCIAL_INTERMEDIARY",
        "Credits allotted IPO shares to investor demat accounts",
        "Primary share allotments expand depository accounts and annual corporate issuer fees.",
        "Settles newly issued shares into investor demat accounts",
        "Electronic IPO share allotments are credited directly inside central depositories.",
    ),
    (
        "thm_stockbroking_margin_funding",
        "thm_demat_securities_records",
        "FINANCIAL_INTERMEDIARY",
        "Acts as depository participant for retail investors",
        "Stockbrokers open demat accounts and transmit client delivery instructions to depositories.",
        "Onboards retail accounts through stockbroker participants",
        "Central depositories reach retail investors through SEBI-registered broker participants.",
    ),
    (
        "thm_insurance_distribution",
        "thm_health_motor_insurance",
        "FINANCIAL_INTERMEDIARY",
        "Distributes retail health and motor policies",
        "Digital marketplaces match policyholders to general insurers without carrying claim liability.",
        "Acquires retail policyholders via online marketplaces",
        "General insurers pay policy commissions to digital comparison and broking platforms.",
    ),
    (
        "thm_insurance_distribution",
        "thm_life_insurance_retirement",
        "FINANCIAL_INTERMEDIARY",
        "Originates pure-term and savings life policies",
        "Online marketplaces earn upfront and renewal commissions distributing life plans.",
        "Distributes retail term plans via digital brokers",
        "Life insurers reach online protection buyers through digital insurance distributors.",
    ),
    (
        "thm_health_motor_insurance",
        "thm_hospitals_clinical_care",
        "FINANCIAL_INTERMEDIARY",
        "Reimburses cashless hospital treatment bills",
        "Health insurers settle patient procedure claims directly with empanelled hospital networks.",
        "Cashless insurance expands hospital affordability",
        "Rising retail health-insurance penetration lifts organised hospital utilisation.",
    ),
    (
        "thm_merchant_payments",
        "thm_small_business_invoice_finance",
        "FINANCIAL_INTERMEDIARY",
        "Distributes partner SME loans using merchant flows",
        "Payment platforms originate partner business loans informed by merchant settlement histories.",
        "Uses merchant checkout histories for SME lending",
        "Small-business lenders partner with payment platforms to underwrite micro-merchants.",
    ),

    # Shared technology & engineering capabilities
    (
        "thm_metro_urban_rail",
        "thm_railway_modernisation",
        "SHARED_TECHNOLOGY",
        "Shares rolling-stock, traction and signalling platforms",
        "Coach builders and signalling vendors serve both urban metro networks and mainline Indian Railways.",
        "Shares coach building and signalling technology",
        "Mainline railway equipment suppliers adapt rolling-stock and signalling platforms for city metros.",
    ),
    (
        "thm_robotics",
        "thm_industrial_machinery_automation",
        "SHARED_TECHNOLOGY",
        "Shares industrial drives, PLC controls and factory sensors",
        "Factory automation suppliers combine motion controllers, drives and automated storage systems.",
        "Pairs factory drives and PLCs with robotic cells",
        "Automated manufacturing lines integrate drives, sensors and robotic workstations.",
    ),
    (
        "thm_robotics",
        "thm_defence_aerospace_shipbuilding",
        "SHARED_TECHNOLOGY",
        "Extends autonomous control into unmanned defence systems",
        "Autonomous naval underwater vehicles and counter-drone systems represent a separate defence application path.",
        "Adopts unmanned naval and counter-drone robotics",
        "Defence forces procure autonomous drones and unmanned vessels alongside conventional platforms.",
    ),
    (
        "thm_precision_engineering",
        "thm_datacentre_cooling_power",
        "SHARED_TECHNOLOGY",
        "Bridges precision fabrication into fuel-cell and server enclosures",
        "Precision engineers apply clean-energy fuel-cell and sheet-metal craft to data-centre hardware.",
        "Draws on precision clean-energy fuel-cell fabrication",
        "Specialised precision fabricators manufacture fuel-cell assemblies and enclosures for data centres.",
    ),
    (
        "thm_water_wastewater",
        "thm_industrial_machinery_automation",
        "SHARED_TECHNOLOGY",
        "Shares centrifugal pump and hydraulic engineering",
        "Engineered pump manufacturers serve both municipal water networks and industrial process plants.",
        "Shares industrial and municipal pump engineering",
        "Pump makers apply similar hydraulic platforms across power plants, factories and city water.",
    ),
    (
        "thm_urban_connectivity",
        "thm_wiring_power_distribution",
        "SHARED_TECHNOLOGY",
        "Shares cable extrusion and optical-fibre manufacturing",
        "Cable makers frequently operate lines for both electrical house wires and optical-fibre cables.",
        "Shares cable extrusion and dealer channels with fibre",
        "Electrical cable manufacturers extend extrusion plants into structured LAN and optical cables.",
    ),
    (
        "thm_financial_software_infrastructure",
        "thm_fund_recordkeeping",
        "SHARED_TECHNOLOGY",
        "Shares KYC, payment-mandate and ledger software",
        "Core financial-rails builders and mutual-fund registrars both operate high-volume ledger and KYC systems.",
        "Extends registrar ledger technology into payment rails",
        "Mutual-fund registrars build adjacent payment, KYC registry and account-aggregator platforms.",
    ),
    (
        "thm_diagnostic_test_kits",
        "thm_medical_devices_consumables",
        "SHARED_TECHNOLOGY",
        "Shares clean-room regulated medtech manufacturing",
        "IVD kit producers and sterile hospital-device makers operate under medical quality systems.",
        "Shares regulated clean-room medical manufacturing",
        "Medical-device and rapid-test makers share clinical quality certification standards.",
    ),
    (
        "thm_auto_parts_tyres_batteries",
        "thm_ev_components",
        "SHARED_TECHNOLOGY",
        "Adapts precision casting, braking and wiring lines to EVs",
        "Established auto-component makers repurpose casting, harness and thermal plants for EV platforms.",
        "Builds on Tier-1 automotive casting and harness engineering",
        "EV component makers leverage existing Tier-1 automotive manufacturing and OEM qualification.",
    ),
    (
        "thm_it_consulting_cloud_services",
        "thm_engineering_rd_embedded_software",
        "SHARED_TECHNOLOGY",
        "Shares Indian global software-engineering talent",
        "Enterprise IT integrators and product ER&D specialists draw from overlapping engineering ecosystems.",
        "Shares global software delivery and cloud tooling",
        "Embedded product engineering firms share enterprise cloud and software-delivery practices with IT services.",
    ),
    (
        "thm_it_consulting_cloud_services",
        "thm_healthcare_enterprise_bpm",
        "SHARED_TECHNOLOGY",
        "Shares enterprise cloud automation and AI workflow tools",
        "IT vendors and specialised BPM firms deploy shared workflow-automation platforms.",
        "Uses enterprise cloud and AI workflow automation",
        "Process outsourcers combine domain specialists with enterprise automation platforms.",
    ),
    (
        "thm_coal_mining_engineering",
        "thm_rare_earth_critical_derisking",
        "SHARED_TECHNOLOGY",
        "Extends state geological exploration into critical minerals",
        "Mining PSUs apply domestic exploration expertise to early rare-earth prospects.",
        "Draws on domestic geological exploration capabilities",
        "Early rare-earth value-chain initiatives partner with established state mineral miners.",
    ),

    # Alternatives, Substitutes & Competing Technologies
    (
        "thm_ev_components",
        "thm_rare_earth_critical_derisking",
        "SUBSTITUTE",
        "Adopts ferrite-assisted and localised motor designs",
        "Alternative motor architectures reduce reliance on restricted heavy-rare-earth NdFeB magnets.",
        "Substitutes restricted rare-earth magnets in EV motors",
        "Light-rare-earth and magnet-free traction motors insulate EV makers from rare-earth curbs.",
    ),
    (
        "thm_robotics",
        "thm_rare_earth_critical_derisking",
        "SUBSTITUTE",
        "Reduces servo and actuator rare-earth magnet reliance",
        "Alternative motor designs mitigate magnet supply bottlenecks for robotic actuators.",
        "De-risks servo and actuator magnet supply chains",
        "Localised magnet-free motor engineering reduces critical-mineral bottlenecks in robotics.",
    ),
    (
        "thm_supermarkets_modern_retail",
        "thm_quick_commerce_food_delivery",
        "COMPETING_TECHNOLOGY",
        "Competes for urban top-up grocery baskets",
        "10-minute dark stores challenge physical supermarkets on high-frequency convenience purchases.",
        "Competes with physical supermarkets on delivery speed",
        "Quick-commerce platforms trade physical store browsing for instant doorstep convenience.",
    ),
    (
        "thm_online_marketplaces_classifieds",
        "thm_quick_commerce_food_delivery",
        "COMPETING_TECHNOLOGY",
        "Competes on delivery speed in everyday urban categories",
        "Quick commerce increasingly overlaps with scheduled e-commerce across personal care and home.",
        "Challenges scheduled e-commerce in urban convenience",
        "Instant dark-store fulfilment competes with next-day online marketplaces in metro pin codes.",
    ),
    (
        "thm_power_generation_utilities",
        "thm_renewable_power_developers",
        "COMPETING_TECHNOLOGY",
        "Competes with renewables for incremental capacity additions",
        "Utility solar, wind and battery hybrids compete with thermal coal for new electricity demand.",
        "Displaces fossil generation in incremental grid additions",
        "Clean-power parks and storage compete with new coal plants while pairing for grid reliability.",
    ),
    (
        "thm_life_insurance_retirement",
        "thm_sip_economy",
        "COMPETING_TECHNOLOGY",
        "Competes for long-term household financial savings",
        "Guaranteed savings, ULIP and annuity policies compete alongside mutual funds for household savings.",
        "Competes with insurance savings plans for household flows",
        "Systematic mutual-fund plans compete with traditional life-insurance savings products.",
    ),
    (
        "thm_airlines_airports_travel",
        "thm_railway_modernisation",
        "COMPETING_TECHNOLOGY",
        "Semi-high-speed trains compete on regional corridors",
        "Upgraded Vande Bharat rail services offer an alternative to regional passenger flights.",
        "Offers fast intercity rail alternative to domestic flights",
        "Faster electrified intercity trains compete with airlines on 300–600 km routes.",
    ),

    # Complementary / Connected Industries
    (
        "thm_housing_development",
        "thm_rental_offices_retail_space",
        "COMPLEMENTARY_PRODUCT",
        "Co-developed inside mixed-use urban townships",
        "Integrated developers pair residential towers with leased tech parks and shopping malls.",
        "Co-located beside residential urban catchments",
        "Office parks and malls thrive alongside dense new apartment neighbourhoods.",
    ),
    (
        "thm_building_materials",
        "thm_steel_ferrous_pipes",
        "COMPLEMENTARY_PRODUCT",
        "Paired with rebar and structural steel on build sites",
        "Cement, concrete and structural steel demand move together across construction cycles.",
        "Paired with cement and concrete across construction",
        "Structural steel and cement are consumed side by side in buildings and infrastructure.",
    ),
    (
        "thm_plumbing_sanitation",
        "thm_water_wastewater",
        "COMPLEMENTARY_PRODUCT",
        "Connects building plumbing to municipal water mains",
        "Interior CPVC plumbing ties directly into municipal drinking-water and sewerage networks.",
        "Connects civic water mains to interior building plumbing",
        "Municipal water supply infrastructure connects to residential building plumbing systems.",
    ),
    (
        "thm_wiring_power_distribution",
        "thm_home_appliances_electronics",
        "COMPLEMENTARY_PRODUCT",
        "Distributed alongside fans, lighting and switches",
        "Electrical consumer brands distribute wires through the same dealer network as fans and lighting.",
        "Shares electrical dealer networks with house wires",
        "Consumer electrical brands bundle fans, lighting and appliances alongside switches and wires.",
    ),
    (
        "thm_cooling_heat_resilience",
        "thm_home_appliances_electronics",
        "COMPLEMENTARY_PRODUCT",
        "Shares consumer durable retail floors and EMS plants",
        "Appliance brands and contract makers build room ACs alongside washing machines and refrigerators.",
        "Shares white-goods factories and seasonal retail floors",
        "Home-appliance brands and OEMs manufacture both air conditioners and white goods.",
    ),
    (
        "thm_cooling_heat_resilience",
        "thm_power_generation_utilities",
        "COMPLEMENTARY_PRODUCT",
        "Summer cooling spikes lift peak grid electricity load",
        "Widespread residential air conditioning drives seasonal peak power demand on Indian grids.",
        "Meets rising summer urban air-conditioning demand",
        "Peak electricity generation tracks growing summer cooling adoption across cities.",
    ),
    (
        "thm_housing_aftercare",
        "thm_online_marketplaces_classifieds",
        "COMPLEMENTARY_PRODUCT",
        "Digital service platforms book urban home maintenance",
        "Online home-services marketplaces connect homeowners with painting, plumbing and repair pros.",
        "Formalises recurring urban home-maintenance bookings",
        "Service marketplaces digitise urban appliance servicing and home-repair demand.",
    ),
    (
        "thm_airlines_airports_travel",
        "thm_hotels_hospitality",
        "COMPLEMENTARY_PRODUCT",
        "Air passenger growth lifts hotel room occupancy",
        "Business and leisure flights feed room demand across city and resort hotels.",
        "Business and leisure flights drive hotel occupancy",
        "Airport connectivity and airline capacity directly support hospitality demand.",
    ),
    (
        "thm_hotels_hospitality",
        "thm_spirits_beer_tobacco",
        "COMPLEMENTARY_PRODUCT",
        "Hotel bars and banquets serve prestige spirits and beer",
        "Upscale hospitality venues earn meaningful dining and beverage revenue.",
        "Prestige spirits and beer feature in hotel dining",
        "Bars, restaurants and hotel banquets anchor premium alcoholic-beverage consumption.",
    ),
    (
        "thm_hotels_hospitality",
        "thm_quick_commerce_food_delivery",
        "COMPLEMENTARY_PRODUCT",
        "Shares urban dining and culinary demand trends",
        "Hospitality operators and food-delivery apps reflect growing discretionary eating-out spend.",
        "Aggregates urban restaurant and QSR meal orders",
        "Food-delivery apps connect restaurant kitchens and QSR chains with home diners.",
    ),
    (
        "thm_hospitals_clinical_care",
        "thm_diagnostic_labs",
        "COMPLEMENTARY_PRODUCT",
        "Relies on pathology and radiology testing for diagnosis",
        "Clinical treatment plans pair hospital care with diagnostic lab panels and imaging.",
        "Guides physician diagnosis and hospital follow-up",
        "Doctors order lab panels and scans before and after hospital procedures.",
    ),
    (
        "thm_diagnostic_test_kits",
        "thm_sexual_reproductive_health",
        "COMPLEMENTARY_PRODUCT",
        "Shares OTC pharmacy and public-health tender channels",
        "Rapid pregnancy and screening kits share distribution with sexual-wellness products.",
        "Paired with rapid pregnancy and screening test kits",
        "Manufacturers often market both contraceptive wellness brands and rapid IVD kits.",
    ),
    (
        "thm_sexual_reproductive_health",
        "thm_personal_home_care",
        "COMPLEMENTARY_PRODUCT",
        "Expands across retail pharmacy and personal-care shelves",
        "Consumer wellness makers extend distribution into fragrances and personal care.",
        "Shares urban pharmacy and FMCG distribution",
        "Personal-care retail channels overlap with OTC reproductive-wellness products.",
    ),
    (
        "thm_fertilisers_crop_protection",
        "thm_tractors_farm_machinery",
        "COMPLEMENTARY_PRODUCT",
        "Tracks farm incomes and monsoon sowing seasons",
        "Crop-input spending and tractor purchases both move with rural farm liquidity.",
        "Moves with rural farm incomes and sowing seasons",
        "Agricultural machinery and fertiliser demand respond to shared farm-economy cycles.",
    ),
    (
        "thm_packaged_foods_beverages",
        "thm_personal_home_care",
        "COMPLEMENTARY_PRODUCT",
        "Shares national kirana distribution networks",
        "Large FMCG houses distribute packaged foods alongside soaps and household care.",
        "Shares pan-India general-trade distributor reach",
        "Personal-care leaders often share retail salesforces with packaged-food portfolios.",
    ),
    (
        "thm_gold_backed_lending",
        "thm_jewellery_watches_grading",
        "COMPLEMENTARY_PRODUCT",
        "Draws loan collateral from household gold ornaments",
        "Gold lenders advance liquidity against gold jewellery accumulated by Indian households.",
        "Household gold purchases build future loan collateral",
        "Organised jewellery retail and gold lending sit on opposite sides of household bullion.",
    ),
    (
        "thm_small_business_invoice_finance",
        "thm_microfinance_rural_credit",
        "COMPLEMENTARY_PRODUCT",
        "Serves graduating micro-entrepreneurs with secured credit",
        "Growing micro-borrowers transition from group microloans to property-backed SME finance.",
        "Anchors the entry tier of micro-enterprise credit",
        "Rural group livelihood loans serve tiny enterprises below formal SME ticket sizes.",
    ),
    (
        "thm_merchant_payments",
        "thm_cards_consumer_credit",
        "COMPLEMENTARY_PRODUCT",
        "Processes card swipes and point-of-sale EMI spends",
        "Merchant POS terminals earn processing and affordability fees on retail card usage.",
        "Card spends execute across merchant POS networks",
        "Growing merchant terminal acceptance expands retail credit-card transaction volumes.",
    ),
    (
        "thm_stockbroking_margin_funding",
        "thm_wealth_management",
        "COMPLEMENTARY_PRODUCT",
        "Cross-sells private wealth advisory to active investors",
        "Broking houses expand into wealth management and portfolio advisory for affluent clients.",
        "Pairs wealth advisory with equity execution and lending",
        "Wealth platforms combine portfolio advice with broking and loan-against-shares.",
    ),
    (
        "thm_ipos_capital_raising",
        "thm_credit_ratings_bond_markets",
        "COMPLEMENTARY_PRODUCT",
        "Pairs equity capital raising with rated debt issuance",
        "Corporate issuers tap both equity IPO desks and credit-rating agencies for bond funding.",
        "Assesses corporate debt alongside primary equity deals",
        "Rating agencies evaluate bonds and bank loans across the same corporate capital markets.",
    ),
    (
        "thm_life_insurance_retirement",
        "thm_health_motor_insurance",
        "COMPLEMENTARY_PRODUCT",
        "Operated alongside general insurers in financial groups",
        "Composite financial groups cross-sell life protection alongside health and motor cover.",
        "Paired with life insurance inside composite groups",
        "Financial conglomerates distribute general and life cover through shared channels.",
    ),
    (
        "thm_china_plus_one",
        "thm_ports_maritime_shipping",
        "COMPLEMENTARY_PRODUCT",
        "Export manufacturing volumes move through coastal ports",
        "Higher Indian merchandise exports lift container berth and maritime shipping utilisation.",
        "Handles rising export container trade from India",
        "Deep-water ports support India's broader export-manufacturing diversification trend.",
    ),
    (
        "thm_china_plus_one",
        "thm_drug_outsourcing_cdmo_apis",
        "COMPLEMENTARY_PRODUCT",
        "Global biotech innovators qualify Indian pharma CDMOs",
        "Western pharmaceutical firms diversify custom synthesis and biologics supply to India.",
        "Captures Western pharma supply-chain diversification",
        "Indian CDMOs are core beneficiaries of global non-China drug-manufacturing sourcing.",
    ),
    (
        "thm_china_plus_one",
        "thm_specialty_industrial_chemicals",
        "COMPLEMENTARY_PRODUCT",
        "Global chemical buyers dual-source Indian intermediates",
        "Fluorochemical and custom synthesis contracts expand across Indian chemical plants.",
        "Wins global dual-sourcing specialty chemical orders",
        "Specialty chemical exporters anchor India's global supply-chain diversification.",
    ),
    (
        "thm_china_plus_one",
        "thm_semiconductor_packaging_esdm",
        "COMPLEMENTARY_PRODUCT",
        "Global brands diversify electronics assembly into India",
        "Smartphone and industrial OEMs expand domestic Indian contract electronics hubs.",
        "Captures global electronics manufacturing diversification",
        "Domestic ESDM and OSAT lines build alternative non-China electronics capacity.",
    ),
    (
        "thm_holding_companies_investment_groups",
        "thm_deposits_everyday_banking",
        "COMPLEMENTARY_PRODUCT",
        "Owns controlling stakes in financial operating groups",
        "Financial holding companies consolidate lending, AMC and insurance subsidiaries.",
        "Anchored within listed financial holding groups",
        "Several major financial franchises sit inside listed group holding structures.",
    ),
    (
        "thm_holding_companies_investment_groups",
        "thm_building_materials",
        "COMPLEMENTARY_PRODUCT",
        "Holds controlling stakes in flagship cement leaders",
        "Industrial holding groups consolidate major cement and building-material arms.",
        "Consolidated inside industrial parent groups",
        "Flagship cement capacity forms a major value pillar for listed industrial parents.",
    ),
    (
        "thm_urbanisation",
        "thm_housing_development",
        "COMPLEMENTARY_PRODUCT",
        "Umbrella theme encompassing residential apartment growth",
        "Residential development is one of the 12 core chapters inside India's urbanisation ecosystem.",
        "Core urban housing chapter within Urbanisation",
        "Part of the broader Urbanisation chapter.",
    ),
    (
        "thm_urbanisation",
        "thm_metro_urban_rail",
        "COMPLEMENTARY_PRODUCT",
        "Umbrella theme encompassing urban rapid-transit expansion",
        "Metro rail is a core mobility chapter inside India's urbanisation ecosystem.",
        "Core urban transit chapter within Urbanisation",
        "Part of the broader Urbanisation chapter.",
    ),
    (
        "thm_urbanisation",
        "thm_water_wastewater",
        "COMPLEMENTARY_PRODUCT",
        "Umbrella theme encompassing municipal water systems",
        "Municipal drinking water and sewerage sit inside India's urbanisation ecosystem.",
        "Core civic utility chapter within Urbanisation",
        "Part of the broader Urbanisation chapter.",
    ),
]


def build_purified_relationship_maps(
    theme_kinds: Dict[str, str],
    theme_names: Dict[str, str],
) -> Tuple[
    Dict[str, List[Dict[str, Any]]],
    Dict[str, List[Dict[str, Any]]],
    Dict[str, List[Dict[str, Any]]],
]:
    """Compile the 3 strictly separated relationship maps across ALL 106 themes.

    Returns:
      - supply_chain_by_theme: ONLY symmetric genuine BUSINESS_ACTIVITY supply-chain edges
      - sensitivities_by_theme: ONLY separate economicSensitivities (zero arrows)
      - adjacent_by_theme: ONLY adjacentThemes (shared tech, alternatives, connected, financial intermediary)
    """
    supply_chain: Dict[str, List[Dict[str, Any]]] = {tid: [] for tid in theme_kinds}
    sensitivities: Dict[str, List[Dict[str, Any]]] = {tid: [] for tid in theme_kinds}
    adjacent: Dict[str, List[Dict[str, Any]]] = {tid: [] for tid in theme_kinds}

    seen_sc: set[Tuple[str, str]] = set()
    for (
        up_id,
        down_id,
        up_verb,
        up_desc,
        down_verb,
        down_desc,
    ) in SUPPLY_CHAIN_PAIRS:
        if up_id not in theme_kinds or down_id not in theme_kinds:
            raise ValueError(f"Supply-chain pair references unknown theme: {up_id} -> {down_id}")
        if up_id == down_id:
            raise ValueError(f"Self-loop forbidden in supply chain: {up_id}")
        if theme_kinds[up_id] != "BUSINESS_ACTIVITY" or theme_kinds[down_id] != "BUSINESS_ACTIVITY":
            raise ValueError(
                f"HARD GUARD: Non-BUSINESS_ACTIVITY theme disallowed in supply chain: {up_id} ({theme_kinds[up_id]}) -> {down_id} ({theme_kinds[down_id]})"
            )
        if up_id in UMBRELLA_TREND_THEMES or down_id in UMBRELLA_TREND_THEMES:
            raise ValueError(
                f"HARD GUARD: Umbrella trend disallowed in supply chain: {up_id} -> {down_id}"
            )
        if (up_id, down_id) in seen_sc:
            continue
        seen_sc.add((up_id, down_id))

        # Emit symmetric direction-verified pair on BOTH endpoints!
        supply_chain[up_id].append(
            {
                "targetThemeId": down_id,
                "edgeType": "ENABLES_DOWNSTREAM",
                "relationshipVerb": up_verb,
                "description": up_desc,
                "reverseVerb": down_verb,
                "reverseDescription": down_desc,
                "verifiedByFiling": False,
            }
        )
        supply_chain[down_id].append(
            {
                "targetThemeId": up_id,
                "edgeType": "INDUSTRY_DEPENDENCY",
                "relationshipVerb": down_verb,
                "description": down_desc,
                "reverseVerb": up_verb,
                "reverseDescription": up_desc,
                "verifiedByFiling": False,
            }
        )

    # Compile completely separate Economic Sensitivities (ZERO supply-chain arrows)
    for tid, items in ECONOMIC_SENSITIVITIES_MAP.items():
        if tid not in theme_kinds:
            raise ValueError(f"ECONOMIC_SENSITIVITIES_MAP unknown theme: {tid}")
        seen_sens: set[str] = set()
        for target_id, direction, explanation in items:
            if target_id not in theme_kinds:
                raise ValueError(f"Economic sensitivity on {tid} references unknown theme: {target_id}")
            if target_id in seen_sens:
                continue
            seen_sens.add(target_id)
            target_kind = theme_kinds[target_id]
            sensitivities[tid].append(
                {
                    "themeId": target_id,
                    "label": theme_names[target_id],
                    "kind": target_kind,
                    "direction": direction,
                    "explanation": explanation,
                }
            )

    # Compile symmetric Adjacent / Related Themes (strictly outside Upstream/Downstream)
    # Use crisp 1–3 word category labels (never sentence-length pill strings!) per §11 & §14.
    adj_category_labels: Dict[str, str] = {
        "SHARED_TECHNOLOGY": "Shared technology",
        "COMPLEMENTARY_PRODUCT": "Related business",
        "COMPETING_TECHNOLOGY": "Competing alternative",
        "SUBSTITUTE": "Alternative",
        "FINANCIAL_INTERMEDIARY": "Financing link",
    }
    seen_adj: set[Tuple[str, str]] = set()
    for a_id, b_id, rel_type, _label_ab, exp_ab, _label_ba, exp_ba in ADJACENT_THEME_PAIRS:
        if a_id not in theme_kinds or b_id not in theme_kinds:
            raise ValueError(f"Adjacent pair references unknown theme: {a_id} <-> {b_id}")
        if a_id == b_id:
            raise ValueError(f"Self-loop forbidden in adjacentThemes: {a_id}")
        short_cat = adj_category_labels.get(rel_type, "Related business")
        if (a_id, b_id) not in seen_adj:
            seen_adj.add((a_id, b_id))
            adjacent[a_id].append(
                {
                    "targetThemeId": b_id,
                    "relationshipType": rel_type,
                    "label": short_cat,
                    "explanation": exp_ab,
                }
            )
        if (b_id, a_id) not in seen_adj:
            seen_adj.add((b_id, a_id))
            adjacent[b_id].append(
                {
                    "targetThemeId": a_id,
                    "relationshipType": rel_type,
                    "label": short_cat,
                    "explanation": exp_ba,
                }
            )

    return supply_chain, sensitivities, adjacent
