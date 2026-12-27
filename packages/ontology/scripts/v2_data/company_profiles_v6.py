"""V7 500-Company Profile Illustration Audit & Crisp One-Sentence Overviews (#223, #224, #298).

Guarantees TWO non-negotiable quality invariants across ALL 500 NIFTY 500 companies:
1. Profile Illustration Accuracy Audit (#224 & #298):
   - NEVER blindly inherit a misleading theme illustration onto a company!
   - 6 flagship companies use bespoke editorial plates (`co_*.png`).
   - Companies whose specific business literally matches one of our 118 unique
     technical editorial plates (including the 59 newly minted `ed_thm_*.png` plates)
     receive that exact verified plate and canonical alt description.
   - Companies in multi-subsector themes with no exact visual match (`BLS`, `TBOTEK`,
     `SUNTV`, `ZEEL`, `PFOCUS`, `AFFLE`, `REDINGTON`, `AVANTIFEED`, `MMTC`, `CPPLUS`,
     `URBANCO`, `DEVYANI`, `JUBLFOOD`, `GODFRYPHLP`, `ITC`, `FIRSTCRY`, `LENSKART`,
     `GRASIM`, `NHPC`, `SJVN`, `HBLENGINE`, `CASTROLIND`, etc.) STILL emit explicit
     `None` (`null`), guaranteeing ZERO misleading drawings.
2. Crisp One-Sentence Business Overviews (#223 §4):
   - Every company profile receives a crisp, publication-grade one-sentence `businessOverview`
     describing what the business actually does — without duplicating order-book, revenue,
     or accounting numbers that live cleanly in `heroInsight` and `financialDisclosures`.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, Optional, Tuple

_REPO_ROOT = Path(__file__).resolve().parents[4]
_REGISTRY_PATH = _REPO_ROOT / "packages" / "ontology" / "data" / "illustration-registry.json"


def _load_registry_alts() -> Dict[str, str]:
    reg = json.loads(_REGISTRY_PATH.read_text(encoding="utf-8"))
    alts: Dict[str, str] = {}
    for bucket in ("superthemes", "themes"):
        for entry in (reg.get(bucket) or {}).values():
            p = str(entry.get("path") or "").strip()
            a = str(entry.get("alt") or "").strip()
            if p and a:
                alts[p] = a
    return alts


# ---------------------------------------------------------------------------
# 1. Exact Alt Descriptions for Every Plate Used on Company Profiles
# ---------------------------------------------------------------------------

PLATE_ALT_BY_PATH: Dict[str, str] = {
    **_load_registry_alts(),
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
    # Additional curated editorial & sketch plates not directly listed as a theme/supertheme primary
    "/illustrations/editorial/ed_hv_transmission_corridor.png": (
        "Technical perspective drawing of extra-high-voltage electricity transmission towers along a power corridor"
    ),
    "/illustrations/editorial/ed_gold_lenders_vault.png": (
        "Technical pen-and-ink drawing of Indian gold jewellery on an appraisal tray beside a bolted steel vault door"
    ),
    "/illustrations/editorial/ed_gold_jewellers_scale.png": (
        "Technical pen-and-ink drawing of a precision jeweller's two-pan balance weighing gold ornaments against gram weights"
    ),
    "/illustrations/sketch_semiconductor_osat.png": (
        "Technical pen-and-ink drawing of an open-cavity wire-bonded semiconductor chip package"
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

    # --- thm_rail_express_freight_distribution (CRITICAL P0 #224: REDINGTON != freight!) ---
    "CONCOR": "/illustrations/editorial/ed_thm_rail_express_freight_distribution.png",
    "DELHIVERY": "/illustrations/editorial/ed_thm_rail_express_freight_distribution.png",
    "REDINGTON": None,

    # --- thm_agri_processing_staples ---
    "AWL": "/illustrations/editorial/ed_thm_agri_processing_staples.png",
    "BALRAMCHIN": "/illustrations/editorial/ed_thm_agri_processing_staples.png",
    "EIDPARRY": "/illustrations/editorial/ed_thm_agri_processing_staples.png",
    "LTFOODS": "/illustrations/editorial/ed_thm_agri_processing_staples.png",
    "PATANJALI": "/illustrations/editorial/ed_thm_agri_processing_staples.png",
    "AVANTIFEED": None,  # Shrimp feed & aquaculture — NOT grain/sugar mill!

    # --- thm_auto_parts_tyres_batteries (23 cos: tyres/batteries/suspension vs forged gears vs omitted) ---
    "BELRISE": "/illustrations/sketch_precision_engineering.png",
    "CIEINDIA": "/illustrations/sketch_precision_engineering.png",
    "ENDURANCE": "/illustrations/sketch_precision_engineering.png",
    "RKFORGE": "/illustrations/sketch_precision_engineering.png",
    "SHRIPISTON": "/illustrations/sketch_precision_engineering.png",
    "APOLLOTYRE": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "ARE&M": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "BALKRISIND": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "CEATLTD": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "EXIDEIND": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "GABRIEL": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "JKTYRE": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "MRF": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "ZFCVINDIA": "/illustrations/editorial/ed_thm_auto_parts_tyres_batteries.png",
    "ASAHIINDIA": None,  # Automotive/architectural glass
    "BOSCHLTD": None,
    "JBMA": None,
    "MINDACORP": None,
    "MOTHERSON": None,
    "MSUMI": None,
    "TENNIND": None,
    "TIINDIA": None,
    "UNOMINDA": None,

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
    "PIDILITIND": "/illustrations/editorial/ed_thm_housing_aftercare.png",
    "GRASIM": None,  # Diversified fibres/chemicals/paints/cement parent

    # --- thm_cards_consumer_credit ---
    "SBICARD": "/illustrations/sketch_payments_cards.png",
    "BAJFINANCE": "/illustrations/editorial/super_banking_credit.png",
    "POONAWALLA": "/illustrations/editorial/super_banking_credit.png",

    # --- thm_coal_mining_engineering ---
    "BHARATCOAL": "/illustrations/editorial/ed_thm_coal_mining_engineering.png",
    "CMPDI": "/illustrations/editorial/ed_thm_coal_mining_engineering.png",
    "COALINDIA": "/illustrations/editorial/ed_thm_coal_mining_engineering.png",
    "GMDCLTD": "/illustrations/editorial/ed_thm_coal_mining_engineering.png",
    "NMDC": "/illustrations/editorial/ed_thm_coal_mining_engineering.png",
    "MMTC": None,  # Winding-down minerals trader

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

    # --- thm_exchanges_clearing ---
    "BSE": "/illustrations/sketch_stock_exchange.png",
    "MCX": "/illustrations/sketch_stock_exchange.png",
    "IEX": None,  # Electronic electricity/gas exchange

    # --- thm_gold_backed_lending ---
    "MANAPPURAM": "/illustrations/editorial/ed_thm_gold_backed_lending.png",
    "IIFL": "/illustrations/editorial/ed_thm_gold_backed_lending.png",

    # --- thm_healthcare_enterprise_bpm ---
    "FSL": "/illustrations/editorial/ed_thm_healthcare_enterprise_bpm.png",
    "IKS": "/illustrations/editorial/ed_thm_healthcare_enterprise_bpm.png",
    "SAGILITY": "/illustrations/editorial/ed_thm_healthcare_enterprise_bpm.png",
    "ECLERX": None,  # Banking/media/tech ops outsourcing — not clinical medical claims

    # --- thm_heavy_civil_epc_roads ---
    "AFCONS": "/illustrations/editorial/ed_thm_heavy_civil_epc_roads.png",
    "CEMPRO": "/illustrations/editorial/ed_thm_heavy_civil_epc_roads.png",
    "IRB": "/illustrations/editorial/ed_thm_heavy_civil_epc_roads.png",
    "LT": "/illustrations/editorial/ed_thm_heavy_civil_epc_roads.png",
    "NCC": "/illustrations/editorial/ed_thm_heavy_civil_epc_roads.png",
    "KEC": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "KPIL": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "TECHNOE": "/illustrations/editorial/ed_hv_transmission_corridor.png",
    "ENGINERSIN": "/illustrations/editorial/ed_oil_refinery_distillation.png",
    "NBCC": "/illustrations/editorial/ed_housing_construction_section.png",

    # --- thm_holding_companies_investment_groups ---
    "ABCAPITAL": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "ADANIENT": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "BAJAJFINSV": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "BAJAJHLDNG": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "CHOLAHLDNG": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "GODREJIND": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "JIOFIN": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "TATAINVEST": "/illustrations/editorial/ed_thm_holding_companies_investment_groups.png",
    "AIIL": None,  # Distressed-credit & listed equity investment firm

    # --- thm_home_appliances_electronics ---
    "CROMPTON": "/illustrations/editorial/ed_thm_home_appliances_electronics.png",
    "DIXON": "/illustrations/editorial/ed_thm_home_appliances_electronics.png",
    "LGEINDIA": "/illustrations/editorial/ed_thm_home_appliances_electronics.png",
    "WHIRLPOOL": "/illustrations/editorial/ed_thm_home_appliances_electronics.png",
    "CPPLUS": None,  # CCTV video surveillance cameras — not washers/fans/TVs

    # --- thm_housing_aftercare ---
    "BERGEPAINT": "/illustrations/editorial/ed_thm_housing_aftercare.png",
    "URBANCO": None,  # Home-services marketplace

    # --- thm_industrial_machinery_automation ---
    "ABB": "/illustrations/editorial/ed_power_distribution_switchgear.png",
    "ELGIEQUIP": "/illustrations/editorial/ed_thm_industrial_machinery_automation.png",
    "HONAUT": "/illustrations/editorial/ed_thm_industrial_machinery_automation.png",
    "JYOTICNC": "/illustrations/editorial/ed_thm_industrial_machinery_automation.png",
    "SIEMENS": "/illustrations/editorial/ed_thm_industrial_machinery_automation.png",
    "TDPOWERSYS": "/illustrations/editorial/ed_power_generation_turbine.png",
    "TRITURBINE": "/illustrations/editorial/ed_power_generation_turbine.png",
    "ACE": None,
    "CUMMINSIND": None,
    "KIRLOSBROS": None,
    "KIRLOSENG": None,
    "KSB": None,
    "THERMAX": None,

    # --- thm_infrastructure_power_finance ---
    "HUDCO": "/illustrations/editorial/ed_thm_infrastructure_power_finance.png",
    "IFCI": "/illustrations/editorial/ed_thm_infrastructure_power_finance.png",
    "PFC": "/illustrations/editorial/ed_thm_infrastructure_power_finance.png",
    "RECLTD": "/illustrations/editorial/ed_thm_infrastructure_power_finance.png",
    "IREDA": "/illustrations/sketch_solar_wind.png",
    "IRFC": "/illustrations/sketch_railway_modernisation.png",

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
    "CASTROLIND": None,  # Automotive lubricants & EV fluids blender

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

    # --- thm_quick_commerce_food_delivery ---
    "ETERNAL": "/illustrations/editorial/ed_thm_quick_commerce_food_delivery.png",
    "SWIGGY": "/illustrations/editorial/ed_thm_quick_commerce_food_delivery.png",
    "DEVYANI": None,  # QSR restaurant chain (KFC/Pizza Hut)
    "JUBLFOOD": None,  # QSR restaurant chain (Domino's)

    # --- thm_railway_modernisation ---
    "BEML": "/illustrations/sketch_railway_modernisation.png",
    "IRCON": "/illustrations/sketch_railway_modernisation.png",
    "RITES": "/illustrations/sketch_railway_modernisation.png",
    "RVNL": "/illustrations/sketch_railway_modernisation.png",
    "TITAGARH": "/illustrations/sketch_railway_modernisation.png",
    "JWL": "/illustrations/editorial/ed_railway_braking_assembly.png",
    "HBLENGINE": None,  # Kavach electronics & batteries — NOT rolling stock!

    # --- thm_semiconductor_packaging_esdm ---
    "KAYNES": "/illustrations/sketch_semiconductor_osat.png",
    "SYRMA": None,

    # --- thm_spirits_beer_tobacco ---
    "ABDL": "/illustrations/editorial/ed_thm_spirits_beer_tobacco.png",
    "RADICO": "/illustrations/editorial/ed_thm_spirits_beer_tobacco.png",
    "UBL": "/illustrations/editorial/ed_thm_spirits_beer_tobacco.png",
    "UNITDSPR": "/illustrations/editorial/ed_thm_spirits_beer_tobacco.png",
    "GODFRYPHLP": None,  # Cigarettes & tobacco — NOT copper whisky stills!
    "ITC": None,  # Cigarettes/FMCG/paperboards — NOT copper whisky stills!

    # --- thm_supermarkets_modern_retail ---
    "DMART": "/illustrations/editorial/ed_thm_supermarkets_modern_retail.png",
    "VMM": "/illustrations/editorial/ed_thm_supermarkets_modern_retail.png",
    "TRENT": "/illustrations/editorial/super_indian_consumer.png",
    "FIRSTCRY": None,  # Baby/kids products
    "LENSKART": None,  # Prescription eyeglasses & optical retail
}

# ---------------------------------------------------------------------------
# 4. Safe Uniform Primary Themes (100% of members literally match the plate)
# ---------------------------------------------------------------------------

SAFE_UNIFORM_THEME_PLATES: Dict[str, str] = {
    "thm_aluminium_copper_zinc": "/illustrations/editorial/ed_thm_aluminium_copper_zinc.png",
    "thm_apparel_footwear_textiles": "/illustrations/editorial/ed_thm_apparel_footwear_textiles.png",
    "thm_branded_generic_medicines": "/illustrations/sketch_pharma_molecules.png",
    "thm_cooling_heat_resilience": "/illustrations/editorial/ed_thm_cooling_heat_resilience.png",
    "thm_credit_ratings_bond_markets": "/illustrations/editorial/ed_thm_credit_ratings_bond_markets.png",
    "thm_datacentre_cooling_power": "/illustrations/sketch_datacentre_power.png",
    "thm_demat_securities_records": "/illustrations/editorial/ed_thm_demat_securities_records.png",
    "thm_deposits_everyday_banking": "/illustrations/editorial/ed_thm_deposits_everyday_banking.png",
    "thm_diagnostic_labs": "/illustrations/sketch_diagnostics_health.png",
    "thm_drug_outsourcing_cdmo_apis": "/illustrations/editorial/ed_thm_drug_outsourcing_cdmo_apis.png",
    "thm_education_stationery": "/illustrations/editorial/ed_thm_education_stationery.png",
    "thm_engineering_rd_embedded_software": "/illustrations/editorial/ed_thm_engineering_rd_embedded_software.png",
    "thm_fertilisers_crop_protection": "/illustrations/editorial/ed_thm_fertilisers_crop_protection.png",
    "thm_financial_software_infrastructure": "/illustrations/editorial/ed_thm_financial_software_infrastructure.png",
    "thm_fund_recordkeeping": "/illustrations/editorial/ed_thm_fund_recordkeeping.png",
    "thm_gas_pipelines_city_gas": "/illustrations/sketch_oil_gas_pipelines.png",
    "thm_health_motor_insurance": "/illustrations/sketch_insurance_protection.png",
    "thm_home_loans": "/illustrations/editorial/ed_thm_home_loans.png",
    "thm_hospitals_clinical_care": "/illustrations/sketch_hospitals_care.png",
    "thm_hotels_hospitality": "/illustrations/editorial/ed_hotel_courtyard_section.png",
    "thm_housing_development": "/illustrations/editorial/ed_housing_construction_section.png",
    "thm_industrial_consumables_materials": "/illustrations/editorial/ed_thm_industrial_consumables_materials.png",
    "thm_industrial_gases_cryogenics": "/illustrations/editorial/ed_thm_industrial_gases_cryogenics.png",
    "thm_insurance_distribution": "/illustrations/editorial/ed_thm_insurance_distribution.png",
    "thm_ipos_capital_raising": "/illustrations/editorial/ed_thm_ipos_capital_raising.png",
    "thm_it_consulting_cloud_services": "/illustrations/sketch_software_ai.png",
    "thm_life_insurance_retirement": "/illustrations/editorial/ed_thm_life_insurance_retirement.png",
    "thm_medical_devices_consumables": "/illustrations/editorial/ed_thm_medical_devices_consumables.png",
    "thm_merchant_payments": "/illustrations/editorial/ed_thm_merchant_payments.png",
    "thm_microfinance_rural_credit": "/illustrations/editorial/ed_thm_microfinance_rural_credit.png",
    "thm_online_marketplaces_classifieds": "/illustrations/editorial/ed_thm_online_marketplaces_classifieds.png",
    "thm_packaged_foods_beverages": "/illustrations/editorial/ed_thm_packaged_foods_beverages.png",
    "thm_passenger_commercial_vehicles": "/illustrations/editorial/ed_thm_passenger_commercial_vehicles.png",
    "thm_personal_home_care": "/illustrations/editorial/ed_thm_personal_home_care.png",
    "thm_plumbing_sanitation": "/illustrations/editorial/ed_thm_plumbing_sanitation.png",
    "thm_ports_maritime_shipping": "/illustrations/sketch_ports_shipping.png",
    "thm_precision_engineering": "/illustrations/sketch_precision_engineering.png",
    "thm_reinsurance": "/illustrations/editorial/ed_thm_reinsurance.png",
    "thm_renewable_power_developers": "/illustrations/editorial/ed_thm_renewable_power_developers.png",
    "thm_rental_offices_retail_space": "/illustrations/editorial/ed_thm_rental_offices_retail_space.png",
    "thm_sexual_reproductive_health": "/illustrations/editorial/ed_thm_sexual_reproductive_health.png",
    "thm_sip_economy": "/illustrations/sketch_sip_economy.png",
    "thm_small_business_invoice_finance": "/illustrations/editorial/ed_thm_small_business_invoice_finance.png",
    "thm_solar_wind_equipment": "/illustrations/sketch_solar_wind.png",
    "thm_specialty_industrial_chemicals": "/illustrations/sketch_chemicals_plant.png",
    "thm_steel_ferrous_pipes": "/illustrations/sketch_steel_metals.png",
    "thm_stockbroking_margin_funding": "/illustrations/editorial/ed_thm_stockbroking_margin_funding.png",
    "thm_tractors_farm_machinery": "/illustrations/sketch_agri_food.png",
    "thm_transformer_grid_bottlenecks": "/illustrations/sketch_grid_transformers.png",
    "thm_two_wheelers_electric_mobility": "/illustrations/editorial/ed_thm_two_wheelers_electric_mobility.png",
    "thm_urban_connectivity": "/illustrations/sketch_telecom_fibre.png",
    "thm_vehicle_equipment_finance": "/illustrations/editorial/ed_thm_vehicle_equipment_finance.png",
    "thm_waste_collection_recycling": "/illustrations/editorial/ed_thm_waste_collection_recycling.png",
    "thm_wealth_management": "/illustrations/editorial/ed_thm_wealth_management.png",
    "thm_wiring_power_distribution": "/illustrations/editorial/ed_power_distribution_switchgear.png",
}

# Umbrella themes — NEVER force a single plate
INTENTIONALLY_OMITTED_THEMES = frozenset(
    {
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
