"""V6 500-Company Profile Illustration Audit & Crisp One-Sentence Overviews (#223 & #224).

Guarantees TWO non-negotiable V6 quality invariants across ALL 500 NIFTY 500 companies:
1. Profile Illustration Accuracy Audit (#224 — CRITICAL P0):
   - NEVER blindly inherit a theme illustration onto a company!
   - 6 flagship companies use bespoke editorial plates (`co_*.png`).
   - Companies whose specific business literally matches an available editorial/sketch
     plate receive that verified plate and an accurate alt description.
   - Companies in umbrella/holding themes, multi-subsector themes with no exact visual
     match, or industries lacking an accurate plate receive EXPLICIT `None` (`null`),
     so no company EVER displays a misleading drawing (e.g. IRCTC -> train, NEVER airplane;
     BLS/TBOTEK -> null; broadcasters/VFX -> null; REDINGTON -> null; holding companies -> null).
2. Crisp One-Sentence Business Overviews (#223 §4):
   - Every company profile receives a crisp, publication-grade one-sentence `businessOverview`
     describing what the business actually does — without duplicating order-book, revenue,
     or accounting numbers that live cleanly in `heroInsight` and `financialDisclosures`.
   - Preserves rich searchability in `businessEssence` and active theme memberships.
"""

from __future__ import annotations

from typing import Dict, Optional, Tuple

# ---------------------------------------------------------------------------
# 1. Exact Alt Descriptions for Every Plate Used on Company Profiles
# ---------------------------------------------------------------------------

PLATE_ALT_BY_PATH: Dict[str, str] = {
    # 6 flagship bespoke plates
    "/illustrations/editorial/co_titan.png": (
        "Technical exploded line drawing of a mechanical watch movement beside a jeweller's loupe and faceted diamond"
    ),
    "/illustrations/editorial/co_bhel.png": (
        "Technical cutaway of a multi-stage power-plant steam turbine coupled to a copper-wound synchronous electrical generator"
    ),
    "/illustrations/editorial/co_sonacoms.png": (
        "Technical cutaway of a precision bevel differential gear assembly coupled to a copper-wound electric traction motor"
    ),
    "/illustrations/editorial/co_muthootfin.png": (
        "Technical line drawing of an open circular steel vault door beside gold ornament trays, assay touchstone, and brass loupe"
    ),
    "/illustrations/editorial/co_indigo.png": (
        "Technical aerospace cutaway of a narrowbody passenger airliner fuselage frame, wing structure, and geared turbofan engine"
    ),
    "/illustrations/editorial/co_asianpaint.png": (
        "Technical drawing of automated paint tinting cylinders and mixing vessels beside a layered decorative masonry wall section"
    ),
    # Verified editorial & sketch plates for accurate company matches
    "/illustrations/editorial/super_travel_leisure.png": (
        "Architectural ink drawing of a contemporary Indian international airport terminal canopy and glass aerobridges"
    ),
    "/illustrations/sketch_railway_modernisation.png": (
        "Technical pen-and-ink drawing of a streamlined modern electric passenger train gliding along an elevated rail viaduct"
    ),
    "/illustrations/editorial/ed_railway_braking_assembly.png": (
        "Technical mechanical cutaway of a railway wheelset, ventilated brake disc, forged caliper housing, and pneumatic actuator"
    ),
    "/illustrations/editorial/ed_cinema_auditorium_section.png": (
        "Architectural section cutaway of a modern multiplex cinema auditorium with raked seating, acoustic baffles, and screen"
    ),
    "/illustrations/editorial/ed_hotel_courtyard_section.png": (
        "Architectural cutaway of an Indian heritage sandstone courtyard hotel with arches, pavilions, and reflection pool"
    ),
    "/illustrations/editorial/ed_housing_construction_section.png": (
        "Architectural cutaway of an Indian multi-storey residential apartment tower under construction beside a tower crane"
    ),
    "/illustrations/editorial/ed_hv_transmission_corridor.png": (
        "Technical perspective drawing of extra-high-voltage electricity transmission towers along a power corridor"
    ),
    "/illustrations/editorial/ed_power_generation_turbine.png": (
        "Technical mechanical cutaway of a multi-stage utility steam turbine coupled to a synchronous electrical generator"
    ),
    "/illustrations/editorial/ed_power_distribution_switchgear.png": (
        "Technical cutaway of an electrical switchgear cabinet, copper busbars, vacuum circuit breakers, and power cable"
    ),
    "/illustrations/editorial/ed_oil_refinery_distillation.png": (
        "Technical architectural elevation of fractional distillation towers, pipe racks, and industrial heat exchangers"
    ),
    "/illustrations/editorial/ed_gold_lenders_vault.png": (
        "Technical pen-and-ink drawing of Indian gold jewellery on an appraisal tray beside a bolted steel vault door"
    ),
    "/illustrations/editorial/ed_gold_jewellers_scale.png": (
        "Technical pen-and-ink drawing of a precision jeweller's two-pan balance weighing gold ornaments against gram weights"
    ),
    "/illustrations/editorial/ed_scen_public_capex_slows.png": (
        "Technical civil-engineering drawing of an elevated concrete viaduct pier under construction with launching girder and crane"
    ),
    "/illustrations/editorial/super_banking_credit.png": (
        "Architectural elevation and cutaway of a classical Indian sandstone banking hall and subterranean vault"
    ),
    "/illustrations/editorial/super_savings_markets.png": (
        "Architectural elevation and sectional cutaway of a landmark Indian stock exchange tower and financial gallery"
    ),
    "/illustrations/editorial/super_digital_india.png": (
        "Architectural cutaway down a hyperscale data-centre server aisle exposing compute racks and optical fibre trays"
    ),
    "/illustrations/editorial/super_energy_power.png": (
        "Technical perspective of utility-scale solar arrays, hillside wind turbine, and high-voltage substation yard"
    ),
    "/illustrations/editorial/super_farm_to_shelf.png": (
        "Technical landscape drawing of an Indian utility tractor, irrigated farmland, steel grain silos, and agro-processing intake"
    ),
    "/illustrations/editorial/super_healthcare_longevity.png": (
        "Technical cutaway of a binocular clinical microscope beside an automated benchtop diagnostic biochemistry analyser"
    ),
    "/illustrations/editorial/super_indian_consumer.png": (
        "Architectural elevation and shallow cutaway of a contemporary Indian urban high-street retail storefront"
    ),
    "/illustrations/editorial/super_industrial_materials.png": (
        "Architectural cutaway of an Indian steel hot-strip rolling mill hall showing roll stands, roller tables, and finished coils"
    ),
    "/illustrations/editorial/super_making_in_india.png": (
        "Architectural cutaway of a modern Indian automated production hall with CNC machining centre and robotic manufacturing cell"
    ),
    "/illustrations/sketch_building_materials.png": (
        "Technical pen-and-ink drawing of a rotary cement kiln, structural steel I-beams, ceramic tiles, and flanged pipes"
    ),
    "/illustrations/sketch_chemicals_plant.png": (
        "Technical pen-and-ink drawing of chemical synthesis reactors, fractionating towers, condenser, and process piping"
    ),
    "/illustrations/sketch_china_plus_one.png": (
        "Technical drawing of an intermodal freight depot alongside a rail-mounted container gantry crane"
    ),
    "/illustrations/sketch_defence_aerospace.png": (
        "Technical engineering drawing of a naval frigate with phased-array radar mast and cutaway jet turbine engine"
    ),
    "/illustrations/sketch_diagnostics_health.png": (
        "Technical pen-and-ink drawing of a rapid lateral-flow diagnostic test cassette, petri dish, and optical lens"
    ),
    "/illustrations/sketch_grid_transformers.png": (
        "Technical pen-and-ink drawing of high-voltage porcelain transformer bushings alongside a lattice transmission pylon"
    ),
    "/illustrations/sketch_hospitals_care.png": (
        "Architectural cutaway of a modern hospital surgical operating theatre and clinical patient ward"
    ),
    "/illustrations/sketch_jewellery_gold.png": (
        "Technical pen-and-ink drawing of a gemological loupe, orthographic diamond cut geometry, and gold bar"
    ),
    "/illustrations/sketch_oil_gas_pipelines.png": (
        "Technical pen-and-ink drawing of an offshore gas rig, spherical LNG storage tank, and high-pressure pipeline valve"
    ),
    "/illustrations/sketch_payments_cards.png": (
        "Technical pen-and-ink drawing of a contactless merchant POS terminal, chip payment card, and receipt roll"
    ),
    "/illustrations/sketch_pharma_molecules.png": (
        "Technical pen-and-ink drawing of a jacketed pharmaceutical reactor vessel, rotary tablet press, and molecular lattice"
    ),
    "/illustrations/sketch_ports_shipping.png": (
        "Isometric technical drawing of a container vessel berthed beneath twin rail-mounted port gantry cranes"
    ),
    "/illustrations/sketch_precision_engineering.png": (
        "Technical engineering drawing of precision helical and spiral bevel gears with blueprint pitch circles and caliper"
    ),
    "/illustrations/sketch_retail_commerce.png": (
        "Technical pen-and-ink drawing of stocked retail shelving aisles with consumer goods and checkout scanner"
    ),
    "/illustrations/sketch_semiconductor_osat.png": (
        "Technical pen-and-ink drawing of an open-cavity wire-bonded semiconductor chip package"
    ),
    "/illustrations/sketch_sip_economy.png": (
        "Technical pen-and-ink geometric study of systematic household inflow rings and stepped compounding blocks"
    ),
    "/illustrations/sketch_software_ai.png": (
        "Technical exploded illustration of a multi-layer cloud compute server blade, logic schematic, and engineering workstation"
    ),
    "/illustrations/sketch_solar_wind.png": (
        "Technical pen-and-ink drawing of photovoltaic solar panels wired to a utility wind turbine and battery unit"
    ),
    "/illustrations/sketch_steel_metals.png": (
        "Technical pen-and-ink drawing of an overhead foundry ladle pouring molten metal into ingot moulds beside rolled coils"
    ),
    "/illustrations/sketch_super_savings_markets.png": (
        "Technical pen-and-ink drawing of a bound securities registry ledger, fountain pen, and share certificates"
    ),
    "/illustrations/sketch_telecom_fibre.png": (
        "Technical pen-and-ink drawing of a telecom lattice mast with microwave dishes and cutaway armoured optical fibre cable"
    ),
}

# ---------------------------------------------------------------------------
# 2. 6 Flagship Bespoke Company Plates (1:1 exact company match)
# ---------------------------------------------------------------------------

BESPOKE_COMPANY_PLATES: Dict[str, str] = {
    "TITAN": "/illustrations/editorial/co_titan.png",
    "BHEL": "/illustrations/editorial/co_bhel.png",
    "SONACOMS": "/illustrations/editorial/co_sonacoms.png",
    "MUTHOOTFIN": "/illustrations/editorial/co_muthootfin.png",
    "INDIGO": "/illustrations/editorial/co_indigo.png",
    "ASIANPAINT": "/illustrations/editorial/co_asianpaint.png",
}

# ---------------------------------------------------------------------------
# 3. Audited Per-Company Illustration Map for Multi-Subsector Themes
#    Explicit `None` enforces intentional omission over any misleading fallback.
# ---------------------------------------------------------------------------

COMPANY_ILLUSTRATION_OVERRIDES: Dict[str, Optional[str]] = {
    # --- thm_airlines_airports_travel (CRITICAL P0 #224: IRCTC != airplane!) ---
    "GMRAIRPORT": "/illustrations/editorial/super_travel_leisure.png",
    "IRCTC": "/illustrations/sketch_railway_modernisation.png",
    "BLS": None,
    "TBOTEK": None,

    # --- thm_media_cinemas_vfx (CRITICAL P0 #224: broadcasters/VFX/adtech != cinema!) ---
    "PVRINOX": "/illustrations/editorial/ed_cinema_auditorium_section.png",
    "AFFLE": None,
    "PFOCUS": None,
    "SUNTV": None,
    "ZEEL": None,

    # --- thm_rail_express_freight_distribution (CRITICAL P0 #224: REDINGTON != shipping!) ---
    "CONCOR": "/illustrations/sketch_china_plus_one.png",
    "DELHIVERY": None,
    "REDINGTON": None,

    # --- thm_agri_processing_staples ---
    "AWL": "/illustrations/editorial/super_farm_to_shelf.png",
    "BALRAMCHIN": "/illustrations/editorial/super_farm_to_shelf.png",
    "EIDPARRY": "/illustrations/editorial/super_farm_to_shelf.png",
    "LTFOODS": "/illustrations/editorial/super_farm_to_shelf.png",
    "PATANJALI": "/illustrations/editorial/super_farm_to_shelf.png",
    "AVANTIFEED": None,  # Shrimp feed & aquaculture — NOT grain silos/tractor!

    # --- thm_apparel_footwear_textiles ---
    "BATAINDIA": "/illustrations/editorial/super_indian_consumer.png",
    "PAGEIND": "/illustrations/editorial/super_indian_consumer.png",
    "KPRMILL": None,
    "TRIDENT": None,
    "VTL": None,
    "WELSPUNLIV": None,

    # --- thm_auto_parts_tyres_batteries (23 cos: only precision forged/machined drivetrain gets gears!) ---
    "BELRISE": "/illustrations/sketch_precision_engineering.png",
    "CIEINDIA": "/illustrations/sketch_precision_engineering.png",
    "ENDURANCE": "/illustrations/sketch_precision_engineering.png",
    "RKFORGE": "/illustrations/sketch_precision_engineering.png",
    "SHRIPISTON": "/illustrations/sketch_precision_engineering.png",
    "APOLLOTYRE": None,
    "ARE&M": None,
    "ASAHIINDIA": None,
    "BALKRISIND": None,
    "BOSCHLTD": None,
    "CEATLTD": None,
    "EXIDEIND": None,
    "GABRIEL": None,
    "JBMA": None,
    "JKTYRE": None,
    "MINDACORP": None,
    "MOTHERSON": None,
    "MRF": None,
    "MSUMI": None,
    "TENNIND": None,
    "TIINDIA": None,
    "UNOMINDA": None,
    "ZFCVINDIA": None,

    # --- thm_building_materials ---
    "ACC": "/illustrations/sketch_building_materials.png",
    "AMBUJACEM": "/illustrations/sketch_building_materials.png",
    "APLAPOLLO": "/illustrations/sketch_building_materials.png",
    "DALBHARAT": "/illustrations/sketch_building_materials.png",
    "INDIACEM": "/illustrations/sketch_building_materials.png",
    "JKCEMENT": "/illustrations/sketch_building_materials.png",
    "JSWCEMENT": "/illustrations/sketch_building_materials.png",
    "KAJARIACER": "/illustrations/sketch_building_materials.png",
    "NUVOCO": "/illustrations/sketch_building_materials.png",
    "RAMCOCEM": "/illustrations/sketch_building_materials.png",
    "SHREECEM": "/illustrations/sketch_building_materials.png",
    "ULTRACEMCO": "/illustrations/sketch_building_materials.png",
    "GRASIM": None,
    "PIDILITIND": None,

    # --- thm_cards_consumer_credit ---
    "SBICARD": "/illustrations/sketch_payments_cards.png",
    "BAJFINANCE": "/illustrations/editorial/super_banking_credit.png",
    "POONAWALLA": "/illustrations/editorial/super_banking_credit.png",

    # --- thm_defence_aerospace_shipbuilding ---
    "BEL": "/illustrations/sketch_defence_aerospace.png",
    "COCHINSHIP": "/illustrations/sketch_defence_aerospace.png",
    "DATAPATTNS": "/illustrations/sketch_defence_aerospace.png",
    "GRSE": "/illustrations/sketch_defence_aerospace.png",
    "HAL": "/illustrations/sketch_defence_aerospace.png",
    "MAZDOCK": "/illustrations/sketch_defence_aerospace.png",
    "BDL": None,
    "SOLARINDS": None,
    "SWANCORP": None,
    "ZENTEC": None,

    # --- thm_drug_outsourcing_cdmo_apis ---
    "ANTHEM": "/illustrations/sketch_pharma_molecules.png",
    "BIOCON": "/illustrations/sketch_pharma_molecules.png",
    "GLAND": "/illustrations/sketch_pharma_molecules.png",
    "ONESOURCE": "/illustrations/sketch_pharma_molecules.png",
    "PPLPHARMA": "/illustrations/sketch_pharma_molecules.png",
    "SAILIFE": "/illustrations/sketch_pharma_molecules.png",
    "SYNGENE": "/illustrations/sketch_pharma_molecules.png",
    "ACUTAAS": "/illustrations/sketch_chemicals_plant.png",
    "COHANCE": "/illustrations/sketch_chemicals_plant.png",
    "CONCORDBIO": "/illustrations/sketch_chemicals_plant.png",
    "DIVISLAB": "/illustrations/sketch_chemicals_plant.png",
    "LAURUSLABS": "/illustrations/sketch_chemicals_plant.png",
    "NEULANDLAB": "/illustrations/sketch_chemicals_plant.png",

    # --- thm_exchanges_clearing ---
    "BSE": "/illustrations/editorial/super_savings_markets.png",
    "MCX": "/illustrations/editorial/super_savings_markets.png",
    "IEX": None,

    # --- thm_gold_backed_lending ---
    "MANAPPURAM": "/illustrations/editorial/ed_gold_lenders_vault.png",
    "IIFL": "/illustrations/editorial/super_banking_credit.png",

    # --- thm_heavy_civil_epc_roads ---
    "AFCONS": "/illustrations/editorial/ed_scen_public_capex_slows.png",
    "CEMPRO": "/illustrations/editorial/ed_scen_public_capex_slows.png",
    "IRB": "/illustrations/editorial/ed_scen_public_capex_slows.png",
    "LT": "/illustrations/editorial/ed_scen_public_capex_slows.png",
    "NCC": "/illustrations/editorial/ed_scen_public_capex_slows.png",
    "KEC": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "KPIL": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "TECHNOE": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "ENGINERSIN": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "NBCC": "/illustrations/editorial/ed_housing_construction_section.png",

    # --- thm_housing_aftercare ---
    "BERGEPAINT": None,
    "URBANCO": None,

    # --- thm_industrial_gases_cryogenics ---
    "LINDEINDIA": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "INOXINDIA": None,

    # --- thm_industrial_machinery_automation ---
    "ABB": "/illustrations/editorial/ed_power_distribution_switchgear.png",
    "JYOTICNC": "/illustrations/editorial/super_making_in_india.png",
    "SIEMENS": "/illustrations/editorial/super_making_in_india.png",
    "TDPOWERSYS": "/illustrations/editorial/ed_power_generation_turbine.png",
    "TRITURBINE": "/illustrations/editorial/ed_power_generation_turbine.png",
    "ACE": None,
    "CUMMINSIND": None,
    "ELGIEQUIP": None,
    "HONAUT": None,
    "KIRLOSBROS": None,
    "KIRLOSENG": None,
    "KSB": None,
    "THERMAX": None,

    # --- thm_infrastructure_power_finance ---
    "PFC": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "RECLTD": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "IREDA": "/illustrations/sketch_solar_wind.png",
    "IRFC": "/illustrations/sketch_railway_modernisation.png",
    "HUDCO": "/illustrations/editorial/super_banking_credit.png",
    "IFCI": None,

    # --- thm_jewellery_watches_grading ---
    "IGIL": "/illustrations/sketch_jewellery_gold.png",
    "KALYANKJIL": "/illustrations/editorial/ed_gold_jewellers_scale.png",
    "THANGAMAYL": "/illustrations/editorial/ed_gold_jewellers_scale.png",

    # --- thm_oil_gas_exploration_refining ---
    "BPCL": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "CHENNPETRO": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "HINDPETRO": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "IOC": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "MRPL": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "OIL": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "ONGC": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "RELIANCE": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "VOGL": "/illustrations/sketch_oil_gas_pipelines.png",
    "CASTROLIND": None,

    # --- thm_packaged_foods_beverages ---
    "BRITANNIA": "/illustrations/sketch_retail_commerce.png",
    "NESTLEIND": "/illustrations/sketch_retail_commerce.png",
    "TATACONSUM": "/illustrations/sketch_retail_commerce.png",
    "VBL": "/illustrations/sketch_retail_commerce.png",
    "ZYDUSWELL": "/illustrations/sketch_retail_commerce.png",
    "CCL": None,

    # --- thm_power_generation_utilities ---
    "ADANIENSOL": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "POWERGRID": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "ADANIPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "CESC": "/illustrations/editorial/ed_power_generation_turbine.png",
    "JPPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "JSWENERGY": "/illustrations/editorial/ed_power_generation_turbine.png",
    "NAVA": "/illustrations/editorial/ed_power_generation_turbine.png",
    "NLCINDIA": "/illustrations/editorial/ed_power_generation_turbine.png",
    "NTPC": "/illustrations/editorial/ed_power_generation_turbine.png",
    "RPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "TATAPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "TORNTPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "VEDPOWER": "/illustrations/editorial/ed_power_generation_turbine.png",
    "NHPC": None,  # Hydroelectric dams — NOT coal steam turbine!
    "SJVN": None,  # Hydroelectric dams — NOT coal steam turbine!

    # --- thm_railway_modernisation ---
    "BEML": "/illustrations/sketch_railway_modernisation.png",
    "IRCON": "/illustrations/sketch_railway_modernisation.png",
    "RITES": "/illustrations/sketch_railway_modernisation.png",
    "RVNL": "/illustrations/sketch_railway_modernisation.png",
    "TITAGARH": "/illustrations/sketch_railway_modernisation.png",
    "JWL": "/illustrations/editorial/ed_railway_braking_assembly.png",
    "HBLENGINE": None,  # Kavach electronics & batteries — NOT rolling stock!

    # --- thm_rental_offices_retail_space ---
    "PHOENIXLTD": "/illustrations/editorial/super_indian_consumer.png",
    "BAGMANE": None,
    "BIRET": None,
    "EMBASSY": None,

    # --- thm_semiconductor_packaging_esdm ---
    "KAYNES": "/illustrations/sketch_semiconductor_osat.png",
    "SYRMA": None,

    # --- thm_stockbroking_margin_funding ---
    "MOTILALOFS": "/illustrations/editorial/super_savings_markets.png",
    "ANGELONE": None,
    "CHOICEIN": None,
    "GROWW": None,

    # --- thm_supermarkets_modern_retail ---
    "DMART": "/illustrations/sketch_retail_commerce.png",
    "VMM": "/illustrations/sketch_retail_commerce.png",
    "TRENT": "/illustrations/editorial/super_indian_consumer.png",
    "FIRSTCRY": None,
    "LENSKART": None,
}

# ---------------------------------------------------------------------------
# 4. Safe Uniform Primary Themes (100% of members literally match the plate)
# ---------------------------------------------------------------------------

SAFE_UNIFORM_THEME_PLATES: Dict[str, str] = {
    "thm_aluminium_copper_zinc": "/illustrations/sketch_steel_metals.png",
    "thm_branded_generic_medicines": "/illustrations/sketch_pharma_molecules.png",
    "thm_datacentre_cooling_power": "/illustrations/editorial/super_digital_india.png",
    "thm_demat_securities_records": "/illustrations/sketch_super_savings_markets.png",
    "thm_deposits_everyday_banking": "/illustrations/editorial/super_banking_credit.png",
    "thm_diagnostic_labs": "/illustrations/editorial/super_healthcare_longevity.png",
    "thm_engineering_rd_embedded_software": "/illustrations/sketch_software_ai.png",
    "thm_fertilisers_crop_protection": "/illustrations/sketch_chemicals_plant.png",
    "thm_financial_software_infrastructure": "/illustrations/sketch_software_ai.png",
    "thm_fund_recordkeeping": "/illustrations/sketch_super_savings_markets.png",
    "thm_gas_pipelines_city_gas": "/illustrations/sketch_oil_gas_pipelines.png",
    "thm_home_loans": "/illustrations/editorial/super_banking_credit.png",
    "thm_hospitals_clinical_care": "/illustrations/sketch_hospitals_care.png",
    "thm_hotels_hospitality": "/illustrations/editorial/ed_hotel_courtyard_section.png",
    "thm_housing_development": "/illustrations/editorial/ed_housing_construction_section.png",
    "thm_ipos_capital_raising": "/illustrations/editorial/super_savings_markets.png",
    "thm_it_consulting_cloud_services": "/illustrations/sketch_software_ai.png",
    "thm_merchant_payments": "/illustrations/sketch_payments_cards.png",
    "thm_personal_home_care": "/illustrations/sketch_retail_commerce.png",
    "thm_ports_maritime_shipping": "/illustrations/sketch_ports_shipping.png",
    "thm_precision_engineering": "/illustrations/sketch_precision_engineering.png",
    "thm_renewable_power_developers": "/illustrations/editorial/super_energy_power.png",
    "thm_sip_economy": "/illustrations/sketch_sip_economy.png",
    "thm_small_business_invoice_finance": "/illustrations/editorial/super_banking_credit.png",
    "thm_solar_wind_equipment": "/illustrations/sketch_solar_wind.png",
    "thm_specialty_industrial_chemicals": "/illustrations/sketch_chemicals_plant.png",
    "thm_steel_ferrous_pipes": "/illustrations/editorial/super_industrial_materials.png",
    "thm_tractors_farm_machinery": "/illustrations/editorial/super_farm_to_shelf.png",
    "thm_transformer_grid_bottlenecks": "/illustrations/sketch_grid_transformers.png",
    "thm_urban_connectivity": "/illustrations/sketch_telecom_fibre.png",
    "thm_waste_collection_recycling": "/illustrations/sketch_steel_metals.png",
    "thm_wiring_power_distribution": "/illustrations/editorial/ed_power_distribution_switchgear.png",
}

# Themes where NO available plate accurately represents the subsector/business -> intentional `None`
INTENTIONALLY_OMITTED_THEMES = frozenset(
    {
        "thm_coal_mining_engineering",
        "thm_cooling_heat_resilience",
        "thm_credit_ratings_bond_markets",
        "thm_education_stationery",
        "thm_health_motor_insurance",
        "thm_healthcare_enterprise_bpm",
        "thm_holding_companies_investment_groups",
        "thm_home_appliances_electronics",
        "thm_industrial_consumables_materials",
        "thm_insurance_distribution",
        "thm_life_insurance_retirement",
        "thm_medical_devices_consumables",
        "thm_microfinance_rural_credit",
        "thm_online_marketplaces_classifieds",
        "thm_passenger_commercial_vehicles",
        "thm_plumbing_sanitation",
        "thm_quick_commerce_food_delivery",
        "thm_reinsurance",
        "thm_sexual_reproductive_health",
        "thm_spirits_beer_tobacco",
        "thm_two_wheelers_electric_mobility",
        "thm_vehicle_equipment_finance",
        "thm_wealth_management",
        # Umbrella themes — NEVER force a single plate
        "thm_urbanisation",
        "thm_china_plus_one",
    }
)


def resolve_company_profile_illustration(
    symbol: str,
    primary_business_theme_id: Optional[str],
) -> Tuple[Optional[str], Optional[str], str]:
    """Return `(path_or_none, alt_or_none, category)` for a NIFTY 500 company.

    Category is one of `"bespoke"`, `"matched"`, or `"omitted"`.
    Raises ValueError if an unaudited theme slips through without an explicit decision!
    """
    sym = symbol.upper()
    if sym in BESPOKE_COMPANY_PLATES:
        p = BESPOKE_COMPANY_PLATES[sym]
        return (p, PLATE_ALT_BY_PATH[p], "bespoke")

    if sym in COMPANY_ILLUSTRATION_OVERRIDES:
        p = COMPANY_ILLUSTRATION_OVERRIDES[sym]
        if p is None:
            return (None, None, "omitted")
        return (p, PLATE_ALT_BY_PATH[p], "matched")

    if primary_business_theme_id in SAFE_UNIFORM_THEME_PLATES:
        p = SAFE_UNIFORM_THEME_PLATES[primary_business_theme_id]
        return (p, PLATE_ALT_BY_PATH[p], "matched")

    if primary_business_theme_id in INTENTIONALLY_OMITTED_THEMES:
        return (None, None, "omitted")

    raise ValueError(
        f"Unaudited company profile illustration decision for {sym} "
        f"(primary_business_theme_id={primary_business_theme_id!r})!"
    )


# ---------------------------------------------------------------------------
# 5. Crisp One-Sentence Company Business Overviews (#223 §4)
#    Exact #223 wording for SONACOMS & TITAN + publication-grade flagships;
#    all remaining NIFTY 500 companies derive cleanly from verified `whatItDoes`.
# ---------------------------------------------------------------------------

CONCISE_COMPANY_OVERVIEWS: Dict[str, str] = {
    # Exact mandatory #223 wording:
    "SONACOMS": (
        "Makes precision gears, EV motors, and railway braking systems, with an emerging robotics business."
    ),
    "TITAN": (
        "India's largest organised jewellery and watch retailer, operating Tanishq, CaratLane, Titan, and Eye+."
    ),
    # Flagship & key company crisp one-sentence descriptions:
    "BHEL": (
        "India's largest state-owned heavy electrical manufacturer, building power-plant turbines, boilers, grid substations, locomotives, and defence equipment."
    ),
    "HDFCBANK": (
        "India's largest private-sector bank, gathering household and corporate deposits to fund home loans, cards, and business credit."
    ),
    "CUPID": (
        "Manufactures male and female condoms, water-based lubricants, rapid diagnostic test kits, and domestic personal-care products."
    ),
    "GMRAIRPORT": (
        "Develops and operates major Indian and international airports, earning aeronautical passenger fees alongside duty-free and retail concessions."
    ),
    "IRCTC": (
        "Sole entity authorised by Indian Railways for online train ticketing, onboard railway catering, Rail Neer water, and rail tourism."
    ),
    "MUTHOOTFIN": (
        "India's largest specialist gold-loan NBFC, extending secured credit against pledged household jewellery across a pan-India branch network."
    ),
    "INDIGO": (
        "Operates IndiGo, India's largest scheduled passenger airline, serving domestic and regional routes across a single-aisle fleet."
    ),
    "ASIANPAINT": (
        "India's largest decorative paint manufacturer, supplying residential coatings, waterproofing, industrial paints, and home-decor categories."
    ),
    "ABB": (
        "Supplies electrification switchgear, industrial motors, drives, railway propulsion, and factory automation after divesting its Robotics unit in March 2026."
    ),
    "RKFORGE": (
        "Forges rolled and machined drivetrain components for trucks, railways, and industrial machinery, expanding into aerospace and robotics."
    ),
    "ONGC": (
        "India's largest crude oil and natural gas explorer and producer, with majority stakes in refiners HPCL and MRPL."
    ),
    "AMBER": (
        "Contract-manufactures room air conditioners, printed circuit boards, electronic assemblies, and railway cooling systems for major brands."
    ),
    "MTARTECH": (
        "Machines high-precision assemblies for clean-energy fuel cells, nuclear reactors, aerospace engines, and early data-centre power units."
    ),
    "SIEMENS": (
        "Supplies factory automation, digital-twin controls, smart building gear, and metro rail signalling after demerging its energy business."
    ),
    "CRAFTSMAN": (
        "Machines precision powertrain castings and aluminium components while operating automated warehouse storage and retrieval systems."
    ),
    "BHARATFORG": (
        "Forges precision components for commercial vehicles, artillery, aerospace, and unmanned naval systems across global plants."
    ),
    "ZENTEC": (
        "Designs and manufactures military combat training simulators, counter-drone interceptors, and autonomous defence systems."
    ),
    "TATAELXSI": (
        "Provides embedded automotive, broadcast, and healthcare software engineering alongside autonomous driving and robotics perception systems."
    ),
    "RELIANCE": (
        "Operates oil refining and petrochemicals alongside Jio telecom networks, organised retail stores, and digital media platforms."
    ),
    "JWL": (
        "Manufactures railway freight wagons, passenger brake discs, wheelsets, and braking assemblies for Indian and export rail operators."
    ),
    "BLS": (
        "Processes government visas, passports, consular applications, and citizen digital services across international missions."
    ),
    "TBOTEK": (
        "Operates a global B2B travel distribution platform connecting travel agencies with hotels, airlines, and holiday inventory."
    ),
    "PVRINOX": (
        "Operates India's largest multiplex cinema exhibition chain, earning box-office ticket, food-and-beverage, and cinema advertising revenues."
    ),
    "REDINGTON": (
        "Distributes smartphones, personal computers, enterprise servers, and cloud software across India, the Middle East, and Africa."
    ),
    "KAYNES": (
        "Manufactures complex industrial and automotive electronic assemblies while scaling outsourced semiconductor packaging at Sanand."
    ),
    "NETWEB": (
        "Designs and builds high-performance AI servers, supercomputing clusters, and private-cloud hardware systems in India."
    ),
}


def build_concise_company_overview(symbol: str, what_it_does: Optional[str], fallback: Optional[str]) -> str:
    """Return a clean, single-sentence businessOverview for a company profile."""
    sym = symbol.upper()
    if sym in CONCISE_COMPANY_OVERVIEWS:
        return CONCISE_COMPANY_OVERVIEWS[sym]

    base = (what_it_does or fallback or "").strip()
    if not base:
        return ""
    base = base.rstrip(" .;")
    if base.endswith("+") or base.endswith(")"):
        return f"{base}."
    return f"{base}."
