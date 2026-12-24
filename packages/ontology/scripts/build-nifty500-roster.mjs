#!/usr/bin/env node
/**
 * Builds the immutable dated Official NIFTY 500 Roster Snapshot
 * (`packages/ontology/data/nifty500-roster.json`) from the verbatim NSE Indices CSV
 * (`packages/ontology/data/nifty500-2026-12-23.csv`).
 *
 * Guarantees:
 * - Zero trimming or padding: exact 1-to-1 fidelity with the official NSE CSV.
 * - Stable canonical IDs (`co_<isin>`) + effective dates + identifier history.
 * - Verified common aliases, consumer brands, and historical names/symbols/ISINs
 *   strictly scoped to avoid collapsing distinct listed entities (e.g., HDFCBANK vs
 *   HDFCLIFE/HDFCAMC, M&M vs M&MFIN, RELIANCE vs RPOWER).
 * - Explicit verified `knownOutsideUniverse` registry (companies verified NOT in the
 *   dated NIFTY 500 CSV) so search can say "Outside the current NIFTY 500" honestly
 *   without guessing membership.
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { lintObjectNeutrality } from "../../contracts/src/lexicon-guard.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ONTOLOGY_DIR = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ONTOLOGY_DIR, "data");

const RAW_CSV_PATH = path.join(DATA_DIR, "nifty500-2026-12-23.csv");
const LAUNCH_DATASET_PATH = path.join(DATA_DIR, "launch-dataset.json");
const OUTPUT_JSON_PATH = path.join(DATA_DIR, "nifty500-roster.json");

const ROSTER_META = {
  schemaVersion: "1.0.0",
  indexName: "NIFTY 500",
  sourceUrl: "https://www.niftyindices.com/IndexConstituent/ind_nifty500list.csv",
  rebalancingScheduleUrl: "https://www.niftyindices.com/resources/index-rebalancing-schedule",
  rawCsvPath: "packages/ontology/data/nifty500-2026-12-23.csv",
  sourceLastModified: "2026-12-23T17:50:10Z",
  sourceLastModifiedHttp: "Wed, 23 Dec 2026 17:50:10 GMT",
  retrievedAtIso: "2026-12-24T10:04:48Z",
  effectiveDate: "2026-12-23",
  latestScheduledRebalanceDate: "2026-09-30",
  freshnessStatus: "VERIFIED_SNAPSHOT",
};

/**
 * Manually verified curated display names, common aliases, historical names/symbols/ISINs,
 * and corporate action notes for NIFTY 500 issuers.
 *
 * Editorial rules:
 * - Never assign the same alias to two distinct active issuers unless a demerged historic
 *   symbol/name genuinely split into two listed successors (e.g. TATAMOTORS -> TMCV + TMPV).
 * - Keep HDFCBANK strictly distinct from HDFCLIFE and HDFCAMC.
 * - Keep M&M strictly distinct from M&MFIN.
 * - Keep RELIANCE strictly distinct from RPOWER and JIOFIN.
 */
const ISSUER_ENRICHMENTS = {
  "360ONE": {
    displayName: "360 ONE WAM",
    aliases: ["360 ONE", "360 ONE WAM", "IIFL Wealth"],
    historicalNames: ["IIFL Wealth Management Ltd."],
    historicalSymbols: ["IIFLWAM"],
  },
  ABB: {
    displayName: "ABB India",
    aliases: ["ABB", "ABB India"],
    corporateActionNotes:
      "Divested Robotics division effective 2026-03-01 (slump sale); continues in Electrification, Motion, and Process Automation.",
  },
  ACC: {
    displayName: "ACC",
    aliases: ["ACC", "ACC Cement"],
  },
  ACMESOLAR: {
    displayName: "ACME Solar Holdings",
    aliases: ["ACME Solar", "ACME Solar Holdings"],
  },
  AIAENG: {
    displayName: "AIA Engineering",
    aliases: ["AIA Engineering"],
  },
  APLAPOLLO: {
    displayName: "APL Apollo Tubes",
    aliases: ["APL Apollo", "APL Apollo Tubes"],
  },
  AUBANK: {
    displayName: "AU Small Finance Bank",
    aliases: ["AU Bank", "AU Small Finance Bank"],
  },
  AWL: {
    displayName: "AWL Agri Business",
    aliases: ["AWL Agri", "AWL Agri Business", "Fortune Oil"],
    historicalNames: ["Adani Wilmar Ltd."],
    historicalSymbols: ["ADANIWILMAR"],
  },
  AADHARHFC: {
    displayName: "Aadhar Housing Finance",
    aliases: ["Aadhar Housing", "Aadhar Housing Finance"],
  },
  AARTIIND: {
    displayName: "Aarti Industries",
    aliases: ["Aarti Industries"],
  },
  AAVAS: {
    displayName: "Aavas Financiers",
    aliases: ["Aavas Financiers", "Aavas Home Finance"],
  },
  ABBOTINDIA: {
    displayName: "Abbott India",
    aliases: ["Abbott India"],
  },
  ACE: {
    displayName: "Action Construction Equipment",
    aliases: ["ACE", "Action Construction", "Action Construction Equipment"],
  },
  ACUTAAS: {
    displayName: "Acutaas Chemicals",
    aliases: ["Acutaas", "Acutaas Chemicals"],
    historicalNames: ["Ami Organics Ltd."],
    historicalSymbols: ["AMIORG"],
  },
  ADANIENSOL: {
    displayName: "Adani Energy Solutions",
    aliases: ["Adani Energy Solutions", "AESL"],
    historicalNames: ["Adani Transmission Ltd."],
    historicalSymbols: ["ADANITRANS"],
  },
  ADANIENT: {
    displayName: "Adani Enterprises",
    aliases: ["Adani Enterprises", "AEL"],
  },
  ADANIGREEN: {
    displayName: "Adani Green Energy",
    aliases: ["Adani Green", "Adani Green Energy", "AGEL"],
  },
  ADANIPORTS: {
    displayName: "Adani Ports and SEZ",
    aliases: ["Adani Ports", "Adani Ports and SEZ", "APSEZ"],
  },
  ADANIPOWER: {
    displayName: "Adani Power",
    aliases: ["Adani Power"],
  },
  ATGL: {
    displayName: "Adani Total Gas",
    aliases: ["Adani Total Gas", "ATGL"],
  },
  ABCAPITAL: {
    displayName: "Aditya Birla Capital",
    aliases: ["Aditya Birla Capital", "AB Capital"],
  },
  ABREL: {
    displayName: "Aditya Birla Real Estate",
    aliases: ["Aditya Birla Real Estate", "Birla Estates"],
    historicalNames: ["Century Textiles and Industries Ltd."],
    historicalSymbols: ["CENTURYTEX"],
  },
  ABSLAMC: {
    displayName: "Aditya Birla Sun Life AMC",
    aliases: ["Aditya Birla Sun Life AMC", "ABSL AMC", "Birla Sun Life Mutual Fund"],
  },
  CPPLUS: {
    displayName: "Aditya Infotech (CP Plus)",
    aliases: ["CP Plus", "CP+", "Aditya Infotech"],
  },
  AEGISLOG: {
    displayName: "Aegis Logistics",
    aliases: ["Aegis Logistics"],
  },
  AEGISVOPAK: {
    displayName: "Aegis Vopak Terminals",
    aliases: ["Aegis Vopak", "Aegis Vopak Terminals"],
  },
  AFCONS: {
    displayName: "Afcons Infrastructure",
    aliases: ["Afcons", "Afcons Infrastructure"],
  },
  AFFLE: {
    displayName: "Affle 3i",
    aliases: ["Affle", "Affle 3i"],
    historicalNames: ["Affle (India) Ltd."],
  },
  ABDL: {
    displayName: "Allied Blenders and Distillers",
    aliases: ["Allied Blenders", "Allied Blenders and Distillers", "Officer's Choice"],
  },
  "ARE&M": {
    displayName: "Amara Raja Energy & Mobility",
    aliases: [
      "Amara Raja",
      "Amara Raja Energy & Mobility",
      "Amara Raja Energy and Mobility",
      "Amaron",
    ],
    historicalNames: ["Amara Raja Batteries Ltd."],
    historicalSymbols: ["AMARAJABAT"],
  },
  AMBER: {
    displayName: "Amber Enterprises India",
    aliases: ["Amber Enterprises"],
  },
  AMBUJACEM: {
    displayName: "Ambuja Cements",
    aliases: ["Ambuja Cement", "Ambuja Cements"],
  },
  ANANDRATHI: {
    displayName: "Anand Rathi Wealth",
    aliases: ["Anand Rathi Wealth"],
  },
  ANGELONE: {
    displayName: "Angel One",
    aliases: ["Angel One"],
    historicalNames: ["Angel Broking Ltd."],
    historicalSymbols: ["ANGELBRKG"],
  },
  APARINDS: {
    displayName: "Apar Industries",
    aliases: ["Apar Industries", "Apar"],
  },
  APOLLOHOSP: {
    displayName: "Apollo Hospitals",
    aliases: ["Apollo Hospitals", "Apollo Hospital", "Apollo Hospitals Enterprise"],
  },
  APOLLOTYRE: {
    displayName: "Apollo Tyres",
    aliases: ["Apollo Tyres"],
  },
  APTUS: {
    displayName: "Aptus Value Housing Finance",
    aliases: ["Aptus Value Housing", "Aptus Housing Finance"],
  },
  ASAHIINDIA: {
    displayName: "Asahi India Glass",
    aliases: ["Asahi India Glass", "AIS Glass"],
  },
  ASHOKLEY: {
    displayName: "Ashok Leyland",
    aliases: ["Ashok Leyland"],
  },
  ASIANPAINT: {
    displayName: "Asian Paints",
    aliases: ["Asian Paints"],
  },
  ASTERDM: {
    displayName: "Aster DM Quality Care",
    aliases: ["Aster DM", "Aster DM Healthcare", "Aster DM Quality Care"],
  },
  ASTRAL: {
    displayName: "Astral",
    aliases: ["Astral", "Astral Pipes"],
  },
  ATHERENERG: {
    displayName: "Ather Energy",
    aliases: ["Ather", "Ather Energy"],
  },
  AUROPHARMA: {
    displayName: "Aurobindo Pharma",
    aliases: ["Aurobindo Pharma"],
  },
  AIIL: {
    displayName: "Authum Investment & Infrastructure",
    aliases: ["Authum Investment", "Authum Investment & Infrastructure"],
  },
  DMART: {
    displayName: "Avenue Supermarts (DMart)",
    aliases: ["DMart", "D-Mart", "Avenue Supermarts"],
  },
  AXISBANK: {
    displayName: "Axis Bank",
    aliases: ["Axis Bank"],
  },
  AZAD: {
    displayName: "Azad Engineering",
    aliases: ["Azad Engineering"],
  },
  BEML: {
    displayName: "BEML",
    aliases: ["BEML", "Bharat Earth Movers"],
  },
  BLS: {
    displayName: "BLS International Services",
    aliases: ["BLS International"],
  },
  BSE: {
    displayName: "BSE",
    aliases: ["BSE", "Bombay Stock Exchange"],
  },
  BAGMANE: {
    displayName: "Bagmane Prime Office REIT",
    aliases: ["Bagmane REIT", "Bagmane Prime Office REIT", "Bagmane Office REIT"],
    corporateActionNotes: "Listed office REIT trading under NSE series RR.",
  },
  "BAJAJ-AUTO": {
    displayName: "Bajaj Auto",
    aliases: ["Bajaj Auto", "BajajAuto"],
  },
  BAJFINANCE: {
    displayName: "Bajaj Finance",
    aliases: ["Bajaj Finance"],
  },
  BAJAJFINSV: {
    displayName: "Bajaj Finserv",
    aliases: ["Bajaj Finserv"],
  },
  BAJAJHLDNG: {
    displayName: "Bajaj Holdings & Investment",
    aliases: ["Bajaj Holdings", "Bajaj Holdings & Investment", "Bajaj Holdings and Investment"],
  },
  BAJAJHFL: {
    displayName: "Bajaj Housing Finance",
    aliases: ["Bajaj Housing Finance", "BHFL"],
  },
  BALKRISIND: {
    displayName: "Balkrishna Industries",
    aliases: ["Balkrishna Industries", "BKT Tyres", "BKT"],
  },
  BALRAMCHIN: {
    displayName: "Balrampur Chini Mills",
    aliases: ["Balrampur Chini", "Balrampur Chini Mills"],
  },
  BANDHANBNK: {
    displayName: "Bandhan Bank",
    aliases: ["Bandhan Bank"],
  },
  BANKBARODA: {
    displayName: "Bank of Baroda",
    aliases: ["Bank of Baroda", "BoB"],
  },
  BANKINDIA: {
    displayName: "Bank of India",
    aliases: ["Bank of India", "BoI"],
  },
  MAHABANK: {
    displayName: "Bank of Maharashtra",
    aliases: ["Bank of Maharashtra", "BoM"],
  },
  BATAINDIA: {
    displayName: "Bata India",
    aliases: ["Bata", "Bata India"],
  },
  BERGEPAINT: {
    displayName: "Berger Paints India",
    aliases: ["Berger Paints"],
  },
  BHARATCOAL: {
    displayName: "Bharat Coking Coal",
    aliases: ["Bharat Coking Coal", "BCCL"],
  },
  BDL: {
    displayName: "Bharat Dynamics",
    aliases: ["BDL", "Bharat Dynamics"],
  },
  BEL: {
    displayName: "Bharat Electronics",
    aliases: ["BEL", "Bharat Electronics"],
  },
  BHARATFORG: {
    displayName: "Bharat Forge",
    aliases: ["Bharat Forge"],
  },
  BHEL: {
    displayName: "Bharat Heavy Electricals",
    aliases: ["BHEL", "Bharat Heavy Electricals"],
  },
  BPCL: {
    displayName: "Bharat Petroleum",
    aliases: ["BPCL", "Bharat Petroleum", "Bharat Petroleum Corporation"],
  },
  BHARTIARTL: {
    displayName: "Bharti Airtel",
    aliases: ["Airtel", "Bharti Airtel"],
  },
  BHARTIHEXA: {
    displayName: "Bharti Hexacom",
    aliases: ["Bharti Hexacom"],
  },
  GROWW: {
    displayName: "Billionbrains Garage Ventures (Groww)",
    aliases: ["Groww", "Billionbrains Garage Ventures"],
  },
  BIOCON: {
    displayName: "Biocon",
    aliases: ["Biocon"],
  },
  BSOFT: {
    displayName: "Birlasoft",
    aliases: ["Birlasoft"],
  },
  BBOX: {
    displayName: "Black Box",
    aliases: ["Black Box"],
    historicalNames: ["AGC Networks Ltd."],
    historicalSymbols: ["AGCNET"],
  },
  BLUESTARCO: {
    displayName: "Blue Star",
    aliases: ["Blue Star", "BlueStar"],
  },
  BOSCHLTD: {
    displayName: "Bosch",
    aliases: ["Bosch", "Bosch India", "Bosch Ltd", "Bosch Limited"],
    historicalIsins: ["INE323A01026"],
    corporateActionNotes:
      "ISIN transitioned from INE323A01026 to INE323A01034 effective 2026-12-23 following 1:5 face-value split (Rs 10 to Rs 2) plus 3:1 bonus issue.",
  },
  FIRSTCRY: {
    displayName: "Brainbees Solutions (FirstCry)",
    aliases: ["FirstCry", "First Cry", "Brainbees Solutions"],
  },
  BRIGADE: {
    displayName: "Brigade Enterprises",
    aliases: ["Brigade", "Brigade Enterprises"],
  },
  BRITANNIA: {
    displayName: "Britannia Industries",
    aliases: ["Britannia", "Britannia Industries"],
  },
  BIRET: {
    displayName: "Brookfield India Real Estate Trust",
    aliases: ["Brookfield REIT", "Brookfield India REIT", "Brookfield India Real Estate Trust"],
    corporateActionNotes: "Listed office REIT trading under NSE series RR.",
  },
  CCL: {
    displayName: "CCL Products (India)",
    aliases: ["CCL Products", "Continental Coffee"],
  },
  CESC: {
    displayName: "CESC",
    aliases: ["CESC", "Calcutta Electric Supply"],
  },
  CGPOWER: {
    displayName: "CG Power and Industrial Solutions",
    aliases: ["CG Power", "Crompton Greaves Power"],
  },
  CIEINDIA: {
    displayName: "CIE Automotive India",
    aliases: ["CIE Automotive", "CIE Automotive India"],
    historicalNames: ["Mahindra CIE Automotive Ltd."],
    historicalSymbols: ["MAHINDCIE"],
  },
  CRISIL: {
    displayName: "CRISIL",
    aliases: ["CRISIL"],
  },
  CANFINHOME: {
    displayName: "Can Fin Homes",
    aliases: ["Can Fin Homes", "CanFin Homes"],
  },
  CANBK: {
    displayName: "Canara Bank",
    aliases: ["Canara Bank"],
  },
  CANHLIFE: {
    displayName: "Canara HSBC Life Insurance",
    aliases: ["Canara HSBC Life", "Canara HSBC Life Insurance"],
  },
  CGCL: {
    displayName: "Capri Global Capital",
    aliases: ["Capri Global", "Capri Global Capital"],
  },
  CARBORUNIV: {
    displayName: "Carborundum Universal",
    aliases: ["Carborundum Universal", "CUMI"],
  },
  CARTRADE: {
    displayName: "CarTrade Tech",
    aliases: ["CarTrade", "CarWale", "BikeWale", "OLX India"],
  },
  CASTROLIND: {
    displayName: "Castrol India",
    aliases: ["Castrol", "Castrol India"],
  },
  CEATLTD: {
    displayName: "CEAT",
    aliases: ["CEAT", "CEAT Tyres"],
  },
  CEMPRO: {
    displayName: "Cemindia Projects",
    aliases: ["Cemindia Projects"],
    historicalNames: ["ITD Cementation India Ltd."],
    historicalSymbols: ["ITDCEM"],
  },
  CENTRALBK: {
    displayName: "Central Bank of India",
    aliases: ["Central Bank of India"],
  },
  CDSL: {
    displayName: "Central Depository Services (CDSL)",
    aliases: ["CDSL", "Central Depository Services"],
  },
  CMPDI: {
    displayName: "Central Mine Planning & Design Institute",
    aliases: ["CMPDI", "Central Mine Planning and Design Institute"],
  },
  CHAMBLFERT: {
    displayName: "Chambal Fertilisers & Chemicals",
    aliases: ["Chambal Fertilisers", "Chambal Fertilizers"],
  },
  CHENNPETRO: {
    displayName: "Chennai Petroleum",
    aliases: ["Chennai Petroleum", "CPCL"],
  },
  CHOLAHLDNG: {
    displayName: "Cholamandalam Financial Holdings",
    aliases: ["Cholamandalam Financial Holdings", "Chola Holdings"],
  },
  CHOLAFIN: {
    displayName: "Cholamandalam Investment and Finance",
    aliases: ["Cholamandalam Investment", "Chola Finance", "Cholamandalam Finance"],
  },
  CIPLA: {
    displayName: "Cipla",
    aliases: ["Cipla"],
  },
  CUB: {
    displayName: "City Union Bank",
    aliases: ["City Union Bank", "CUB"],
  },
  CLEANMAX: {
    displayName: "Clean Max Enviro Energy Solutions",
    aliases: ["CleanMax", "Clean Max Enviro Energy"],
  },
  CLEAN: {
    displayName: "Clean Science and Technology",
    aliases: ["Clean Science", "Clean Science and Technology"],
  },
  COALINDIA: {
    displayName: "Coal India",
    aliases: ["Coal India", "CIL"],
  },
  COCHINSHIP: {
    displayName: "Cochin Shipyard",
    aliases: ["Cochin Shipyard", "CSL"],
  },
  COFORGE: {
    displayName: "Coforge",
    aliases: ["Coforge"],
    historicalNames: ["NIIT Technologies Ltd."],
    historicalSymbols: ["NIITTECH"],
  },
  COHANCE: {
    displayName: "Cohance Lifesciences",
    aliases: ["Cohance", "Cohance Lifesciences"],
    historicalNames: ["Suven Pharmaceuticals Ltd."],
    historicalSymbols: ["SUVENPHAR"],
  },
  COLPAL: {
    displayName: "Colgate-Palmolive (India)",
    aliases: ["Colgate", "Colgate-Palmolive", "Colgate Palmolive India"],
  },
  CAMS: {
    displayName: "Computer Age Management Services (CAMS)",
    aliases: ["CAMS", "Computer Age Management Services"],
  },
  CONCOR: {
    displayName: "Container Corporation of India",
    aliases: ["CONCOR", "Container Corporation of India"],
  },
  COROMANDEL: {
    displayName: "Coromandel International",
    aliases: ["Coromandel International"],
  },
  CRAFTSMAN: {
    displayName: "Craftsman Automation",
    aliases: ["Craftsman Automation"],
  },
  CREDITACC: {
    displayName: "CreditAccess Grameen",
    aliases: ["CreditAccess Grameen", "Grameen Koota"],
  },
  CROMPTON: {
    displayName: "Crompton Greaves Consumer Electricals",
    aliases: ["Crompton", "Crompton Greaves Consumer Electricals"],
  },
  CUMMINSIND: {
    displayName: "Cummins India",
    aliases: ["Cummins", "Cummins India"],
  },
  CUPID: {
    displayName: "Cupid Limited",
    aliases: ["Cupid", "Cupid Limited", "Cupid Ltd", "Cupid Ltd."],
    corporateActionNotes:
      "Active NIFTY 500 constituent (ISIN INE509F01029); manufactures male and female contraceptives, personal lubricants, and IVD diagnostic test kits (not a diagnostics laboratory operator).",
  },
  CYIENT: {
    displayName: "Cyient",
    aliases: ["Cyient"],
  },
  DLF: {
    displayName: "DLF",
    aliases: ["DLF"],
  },
  DOMS: {
    displayName: "DOMS Industries",
    aliases: ["DOMS", "DOMS Industries"],
  },
  DABUR: {
    displayName: "Dabur India",
    aliases: ["Dabur", "Dabur India"],
  },
  DALBHARAT: {
    displayName: "Dalmia Bharat",
    aliases: ["Dalmia Bharat", "Dalmia Cement"],
  },
  DATAPATTNS: {
    displayName: "Data Patterns (India)",
    aliases: ["Data Patterns"],
  },
  DEEPAKFERT: {
    displayName: "Deepak Fertilisers & Petrochemicals",
    aliases: ["Deepak Fertilisers", "Deepak Fertilizers"],
  },
  DEEPAKNTR: {
    displayName: "Deepak Nitrite",
    aliases: ["Deepak Nitrite"],
  },
  DELHIVERY: {
    displayName: "Delhivery",
    aliases: ["Delhivery"],
  },
  DEVYANI: {
    displayName: "Devyani International",
    aliases: ["Devyani International"],
  },
  DIVISLAB: {
    displayName: "Divi's Laboratories",
    aliases: ["Divi's Labs", "Divis Laboratories", "Divi's Laboratories"],
  },
  DIXON: {
    displayName: "Dixon Technologies (India)",
    aliases: ["Dixon", "Dixon Technologies"],
  },
  LALPATHLAB: {
    displayName: "Dr. Lal PathLabs",
    aliases: ["Dr Lal PathLabs", "Dr. Lal PathLabs", "Lal Path Labs"],
  },
  DRREDDY: {
    displayName: "Dr. Reddy's Laboratories",
    aliases: ["Dr Reddy's", "Dr. Reddy's", "Dr Reddys Laboratories"],
  },
  EIDPARRY: {
    displayName: "E.I.D. Parry (India)",
    aliases: ["EID Parry", "E.I.D. Parry"],
  },
  EIHOTEL: {
    displayName: "EIH (Oberoi Hotels)",
    aliases: ["EIH", "Oberoi Hotels", "Trident Hotels"],
  },
  EMBASSY: {
    displayName: "Embassy Office Parks REIT",
    aliases: ["Embassy REIT", "Embassy Office Parks", "Embassy Office Parks REIT"],
    corporateActionNotes:
      "Listed office REIT trading under NSE series RR; entered NIFTY 500 during the September 30, 2026 semi-annual reconstitution.",
  },
  EICHERMOT: {
    displayName: "Eicher Motors",
    aliases: ["Eicher Motors", "Royal Enfield"],
  },
  ELECON: {
    displayName: "Elecon Engineering",
    aliases: ["Elecon Engineering"],
  },
  ELGIEQUIP: {
    displayName: "Elgi Equipments",
    aliases: ["ELGi", "Elgi Equipments"],
  },
  EMAMILTD: {
    displayName: "Emami",
    aliases: ["Emami"],
  },
  EMCURE: {
    displayName: "Emcure Pharmaceuticals",
    aliases: ["Emcure", "Emcure Pharma", "Emcure Pharmaceuticals"],
  },
  EMMVEE: {
    displayName: "Emmvee Photovoltaic Power",
    aliases: ["Emmvee", "Emmvee Photovoltaic"],
  },
  ENDURANCE: {
    displayName: "Endurance Technologies",
    aliases: ["Endurance Technologies"],
  },
  ENGINERSIN: {
    displayName: "Engineers India",
    aliases: ["Engineers India", "EIL"],
  },
  ESCORTS: {
    displayName: "Escorts Kubota",
    aliases: ["Escorts", "Escorts Kubota"],
  },
  ETERNAL: {
    displayName: "Eternal (formerly Zomato)",
    aliases: ["Eternal", "Blinkit", "Hyperpure"],
    historicalNames: ["Zomato Ltd.", "Zomato Limited"],
    historicalSymbols: ["ZOMATO"],
    corporateActionNotes: "Renamed from Zomato Ltd. to Eternal Ltd. while retaining ISIN INE758T01015.",
  },
  EXIDEIND: {
    displayName: "Exide Industries",
    aliases: ["Exide", "Exide Industries"],
  },
  NYKAA: {
    displayName: "FSN E-Commerce Ventures (Nykaa)",
    aliases: ["Nykaa", "FSN E-Commerce", "FSN E-Commerce Ventures"],
  },
  FEDERALBNK: {
    displayName: "Federal Bank",
    aliases: ["Federal Bank"],
  },
  FACT: {
    displayName: "Fertilisers and Chemicals Travancore",
    aliases: ["FACT", "Fertilisers and Chemicals Travancore"],
  },
  FINCABLES: {
    displayName: "Finolex Cables",
    aliases: ["Finolex Cables"],
  },
  FSL: {
    displayName: "Firstsource Solutions",
    aliases: ["Firstsource", "Firstsource Solutions"],
  },
  FIVESTAR: {
    displayName: "Five-Star Business Finance",
    aliases: ["Five-Star Business Finance", "Five Star Finance"],
  },
  FORCEMOT: {
    displayName: "Force Motors",
    aliases: ["Force Motors"],
  },
  FORTIS: {
    displayName: "Fortis Healthcare",
    aliases: ["Fortis", "Fortis Healthcare"],
  },
  FRACTAL: {
    displayName: "Fractal Analytics",
    aliases: ["Fractal", "Fractal Analytics"],
  },
  GAIL: {
    displayName: "GAIL (India)",
    aliases: ["GAIL", "GAIL India", "Gas Authority of India"],
  },
  "GVT&D": {
    displayName: "GE Vernova T&D India",
    aliases: [
      "GE Vernova T&D",
      "GE Vernova T&D India",
      "GE Vernova T and D India",
      "GVTD",
    ],
    historicalNames: ["GE T&D India Ltd.", "Alstom T&D India Ltd."],
    historicalSymbols: ["GET&D"],
  },
  GMRAIRPORT: {
    displayName: "GMR Airports",
    aliases: ["GMR Airports"],
  },
  GABRIEL: {
    displayName: "Gabriel India",
    aliases: ["Gabriel", "Gabriel India"],
  },
  GRSE: {
    displayName: "Garden Reach Shipbuilders & Engineers",
    aliases: ["GRSE", "Garden Reach Shipbuilders"],
  },
  GICRE: {
    displayName: "General Insurance Corporation of India (GIC Re)",
    aliases: ["GIC Re", "General Insurance Corporation of India", "GIC"],
  },
  GILLETTE: {
    displayName: "Gillette India",
    aliases: ["Gillette", "Gillette India"],
  },
  GLAND: {
    displayName: "Gland Pharma",
    aliases: ["Gland Pharma"],
  },
  GLAXO: {
    displayName: "GlaxoSmithKline Pharmaceuticals",
    aliases: ["GSK Pharma", "GSK India", "GlaxoSmithKline Pharmaceuticals"],
  },
  GLENMARK: {
    displayName: "Glenmark Pharmaceuticals",
    aliases: ["Glenmark", "Glenmark Pharma"],
  },
  MEDANTA: {
    displayName: "Global Health (Medanta)",
    aliases: ["Medanta", "Global Health"],
  },
  GPIL: {
    displayName: "Godawari Power & Ispat",
    aliases: ["Godawari Power", "Godawari Power & Ispat"],
  },
  GODFRYPHLP: {
    displayName: "Godfrey Phillips India",
    aliases: ["Godfrey Phillips"],
  },
  GODREJCP: {
    displayName: "Godrej Consumer Products",
    aliases: ["Godrej Consumer", "Godrej Consumer Products", "GCPL"],
  },
  GODREJIND: {
    displayName: "Godrej Industries",
    aliases: ["Godrej Industries"],
  },
  GODREJPROP: {
    displayName: "Godrej Properties",
    aliases: ["Godrej Properties"],
  },
  GRANULES: {
    displayName: "Granules India",
    aliases: ["Granules India"],
  },
  GRAPHITE: {
    displayName: "Graphite India",
    aliases: ["Graphite India"],
  },
  GRASIM: {
    displayName: "Grasim Industries",
    aliases: ["Grasim", "Grasim Industries", "Birla Opus"],
  },
  GRAVITA: {
    displayName: "Gravita India",
    aliases: ["Gravita", "Gravita India"],
  },
  GESHIP: {
    displayName: "Great Eastern Shipping",
    aliases: ["GE Shipping", "Great Eastern Shipping"],
  },
  FLUOROCHEM: {
    displayName: "Gujarat Fluorochemicals",
    aliases: ["Gujarat Fluorochemicals", "GFL"],
  },
  GMDCLTD: {
    displayName: "Gujarat Mineral Development Corporation",
    aliases: ["GMDC", "Gujarat Mineral Development Corporation"],
  },
  HBLENGINE: {
    displayName: "HBL Engineering",
    aliases: ["HBL Engineering"],
    historicalNames: ["HBL Power Systems Ltd."],
    historicalSymbols: ["HBLPOWER"],
  },
  HCLTECH: {
    displayName: "HCL Technologies",
    aliases: ["HCL Tech", "HCL Technologies", "HCLTech"],
  },
  HDBFS: {
    displayName: "HDB Financial Services",
    aliases: ["HDB Financial", "HDB Financial Services"],
  },
  HDFCAMC: {
    displayName: "HDFC Asset Management Company",
    aliases: ["HDFC AMC", "HDFC Asset Management", "HDFC Mutual Fund"],
  },
  HDFCBANK: {
    displayName: "HDFC Bank",
    aliases: ["HDFC Bank", "HDFC Bank Limited", "HDFC Bank Ltd", "HDFC Bank Ltd."],
  },
  HDFCLIFE: {
    displayName: "HDFC Life Insurance",
    aliases: ["HDFC Life", "HDFC Life Insurance"],
  },
  HEGAM: {
    displayName: "HEG Advanced Materials",
    aliases: ["HEG Advanced Materials"],
    historicalNames: ["HEG Ltd."],
    historicalSymbols: ["HEG"],
  },
  HFCL: {
    displayName: "HFCL",
    aliases: ["HFCL", "Himachal Futuristic Communications"],
  },
  HAVELLS: {
    displayName: "Havells India",
    aliases: ["Havells", "Havells India"],
  },
  HEROMOTOCO: {
    displayName: "Hero MotoCorp",
    aliases: ["Hero MotoCorp", "Hero Honda"],
  },
  HEXT: {
    displayName: "Hexaware Technologies",
    aliases: ["Hexaware", "Hexaware Technologies"],
  },
  HSCL: {
    displayName: "Himadri Speciality Chemical",
    aliases: ["Himadri", "Himadri Speciality Chemical"],
  },
  HINDALCO: {
    displayName: "Hindalco Industries",
    aliases: ["Hindalco", "Hindalco Industries", "Novelis"],
  },
  HAL: {
    displayName: "Hindustan Aeronautics",
    aliases: ["HAL", "Hindustan Aeronautics"],
  },
  HINDCOPPER: {
    displayName: "Hindustan Copper",
    aliases: ["Hindustan Copper"],
  },
  HINDPETRO: {
    displayName: "Hindustan Petroleum",
    aliases: ["HPCL", "Hindustan Petroleum", "Hindustan Petroleum Corporation"],
  },
  HINDUNILVR: {
    displayName: "Hindustan Unilever",
    aliases: ["HUL", "Hindustan Unilever", "Unilever India"],
  },
  HINDZINC: {
    displayName: "Hindustan Zinc",
    aliases: ["Hindustan Zinc", "HZL"],
  },
  POWERINDIA: {
    displayName: "Hitachi Energy India",
    aliases: ["Hitachi Energy", "Hitachi Energy India"],
    historicalNames: ["ABB Power Products and Systems India Ltd."],
  },
  HOMEFIRST: {
    displayName: "Home First Finance",
    aliases: ["Home First", "Home First Finance", "HomeFirst"],
  },
  HONASA: {
    displayName: "Honasa Consumer (Mamaearth)",
    aliases: ["Mamaearth", "Honasa", "Honasa Consumer", "The Derma Co"],
  },
  HONAUT: {
    displayName: "Honeywell Automation India",
    aliases: ["Honeywell Automation", "Honeywell India"],
  },
  HUDCO: {
    displayName: "HUDCO",
    aliases: [
      "HUDCO",
      "Housing & Urban Development Corporation",
      "Housing and Urban Development Corporation",
    ],
  },
  HYUNDAI: {
    displayName: "Hyundai Motor India",
    aliases: ["Hyundai India", "Hyundai Motor India"],
  },
  ICICIBANK: {
    displayName: "ICICI Bank",
    aliases: ["ICICI Bank"],
  },
  ICICILIFE: {
    displayName: "ICICI Life Insurance",
    aliases: ["ICICI Life", "ICICI Pru Life", "ICICI Prudential Life"],
    historicalNames: ["ICICI Prudential Life Insurance Company Ltd."],
    historicalSymbols: ["ICICIPRULI"],
  },
  ICICIGI: {
    displayName: "ICICI Lombard General Insurance",
    aliases: ["ICICI Lombard", "ICICI Lombard General Insurance"],
  },
  ICICIAMC: {
    displayName: "ICICI Prudential AMC",
    aliases: ["ICICI Pru AMC", "ICICI Prudential AMC", "ICICI Prudential Mutual Fund"],
  },
  IDBI: {
    displayName: "IDBI Bank",
    aliases: ["IDBI", "IDBI Bank"],
  },
  IDFCFIRSTB: {
    displayName: "IDFC First Bank",
    aliases: ["IDFC First", "IDFC First Bank"],
  },
  IFCI: {
    displayName: "IFCI",
    aliases: ["IFCI"],
  },
  IIFL: {
    displayName: "IIFL Finance",
    aliases: ["IIFL Finance"],
  },
  INOXINDIA: {
    displayName: "INOX India",
    aliases: ["INOX India", "INOXCVA"],
  },
  IRB: {
    displayName: "IRB Infrastructure Developers",
    aliases: ["IRB Infra", "IRB Infrastructure"],
  },
  IRCON: {
    displayName: "IRCON International",
    aliases: ["IRCON", "IRCON International"],
  },
  ITCHOTELS: {
    displayName: "ITC Hotels",
    aliases: ["ITC Hotels"],
  },
  ITC: {
    displayName: "ITC",
    aliases: ["ITC", "ITC Limited"],
  },
  ITI: {
    displayName: "ITI",
    aliases: ["ITI", "ITI Limited"],
  },
  INDIACEM: {
    displayName: "India Cements",
    aliases: ["India Cements"],
  },
  INDIAMART: {
    displayName: "IndiaMART InterMESH",
    aliases: ["IndiaMART", "Indiamart Intermesh"],
  },
  INDIANB: {
    displayName: "Indian Bank",
    aliases: ["Indian Bank"],
  },
  IEX: {
    displayName: "Indian Energy Exchange",
    aliases: ["IEX", "Indian Energy Exchange"],
  },
  INDHOTEL: {
    displayName: "Indian Hotels (Taj)",
    aliases: ["Indian Hotels", "Taj Hotels", "IHCL"],
  },
  IOC: {
    displayName: "Indian Oil Corporation",
    aliases: ["IOC", "IOCL", "Indian Oil", "Indian Oil Corporation"],
  },
  IOB: {
    displayName: "Indian Overseas Bank",
    aliases: ["IOB", "Indian Overseas Bank"],
  },
  IRCTC: {
    displayName: "IRCTC",
    aliases: ["IRCTC", "Indian Railway Catering and Tourism"],
  },
  IRFC: {
    displayName: "Indian Railway Finance Corporation",
    aliases: ["IRFC", "Indian Railway Finance Corporation"],
  },
  IREDA: {
    displayName: "IREDA",
    aliases: ["IREDA", "Indian Renewable Energy Development Agency"],
  },
  IGL: {
    displayName: "Indraprastha Gas",
    aliases: ["IGL", "Indraprastha Gas"],
  },
  INDUSTOWER: {
    displayName: "Indus Towers",
    aliases: ["Indus Towers"],
  },
  INDUSINDBK: {
    displayName: "IndusInd Bank",
    aliases: ["IndusInd Bank"],
  },
  NAUKRI: {
    displayName: "Info Edge (India)",
    aliases: ["Naukri", "Naukri.com", "Info Edge", "Info Edge India", "99acres", "Jeevansathi"],
  },
  INFY: {
    displayName: "Infosys",
    aliases: ["Infosys", "Infy"],
  },
  INOXWIND: {
    displayName: "Inox Wind",
    aliases: ["Inox Wind"],
  },
  INTELLECT: {
    displayName: "Intellect Design Arena",
    aliases: ["Intellect Design", "Intellect Design Arena"],
  },
  INDIGO: {
    displayName: "InterGlobe Aviation (IndiGo)",
    aliases: ["IndiGo", "InterGlobe Aviation"],
  },
  IGIL: {
    displayName: "International Gemological Institute",
    aliases: ["IGI", "International Gemological Institute"],
  },
  IKS: {
    displayName: "Inventurus Knowledge Solutions",
    aliases: ["IKS Health", "Inventurus Knowledge Solutions"],
  },
  IPCALAB: {
    displayName: "Ipca Laboratories",
    aliases: ["Ipca Labs", "Ipca Laboratories"],
  },
  JKCEMENT: {
    displayName: "J.K. Cement",
    aliases: ["JK Cement", "J.K. Cement"],
  },
  JBMA: {
    displayName: "JBM Auto",
    aliases: ["JBM Auto"],
  },
  JKTYRE: {
    displayName: "JK Tyre & Industries",
    aliases: ["JK Tyre", "JK Tyres"],
  },
  JMFINANCIL: {
    displayName: "JM Financial",
    aliases: ["JM Financial"],
  },
  JSWCEMENT: {
    displayName: "JSW Cement",
    aliases: ["JSW Cement"],
  },
  JSWENERGY: {
    displayName: "JSW Energy",
    aliases: ["JSW Energy"],
  },
  JSWINFRA: {
    displayName: "JSW Infrastructure",
    aliases: ["JSW Infra", "JSW Infrastructure"],
  },
  JSWSTEEL: {
    displayName: "JSW Steel",
    aliases: ["JSW Steel"],
  },
  JAINREC: {
    displayName: "Jain Resource Recycling",
    aliases: ["Jain Resource Recycling"],
  },
  JPPOWER: {
    displayName: "Jaiprakash Power Ventures",
    aliases: ["JP Power", "Jaiprakash Power Ventures"],
  },
  "J&KBANK": {
    displayName: "Jammu & Kashmir Bank",
    aliases: [
      "J&K Bank",
      "J and K Bank",
      "Jammu & Kashmir Bank",
      "Jammu and Kashmir Bank",
      "JK Bank",
    ],
  },
  JINDALSAW: {
    displayName: "Jindal SAW",
    aliases: ["Jindal SAW"],
  },
  JSL: {
    displayName: "Jindal Stainless",
    aliases: ["Jindal Stainless"],
  },
  JINDALSTEL: {
    displayName: "Jindal Steel",
    aliases: ["JSPL", "Jindal Steel", "Jindal Steel & Power"],
  },
  JIOFIN: {
    displayName: "Jio Financial Services",
    aliases: ["Jio Financial", "Jio Financial Services", "JFSL"],
  },
  JUBLFOOD: {
    displayName: "Jubilant FoodWorks",
    aliases: ["Jubilant FoodWorks", "Domino's India", "Dominos India"],
  },
  JUBLINGREA: {
    displayName: "Jubilant Ingrevia",
    aliases: ["Jubilant Ingrevia"],
  },
  JWL: {
    displayName: "Jupiter Wagons",
    aliases: ["Jupiter Wagons"],
  },
  JYOTICNC: {
    displayName: "Jyoti CNC Automation",
    aliases: ["Jyoti CNC", "Jyoti CNC Automation"],
  },
  KPRMILL: {
    displayName: "K.P.R. Mill",
    aliases: ["KPR Mill", "K.P.R. Mill"],
  },
  KEI: {
    displayName: "KEI Industries",
    aliases: ["KEI", "KEI Industries"],
  },
  KPITTECH: {
    displayName: "KPIT Technologies",
    aliases: ["KPIT", "KPIT Technologies"],
  },
  KSB: {
    displayName: "KSB",
    aliases: ["KSB", "KSB Pumps"],
  },
  KAJARIACER: {
    displayName: "Kajaria Ceramics",
    aliases: ["Kajaria", "Kajaria Ceramics"],
  },
  KPIL: {
    displayName: "Kalpataru Projects International",
    aliases: ["Kalpataru Projects", "KPIL"],
    historicalNames: ["Kalpataru Power Transmission Ltd."],
    historicalSymbols: ["KALPATPOWR"],
  },
  KALYANKJIL: {
    displayName: "Kalyan Jewellers India",
    aliases: ["Kalyan Jewellers"],
  },
  KARURVYSYA: {
    displayName: "Karur Vysya Bank",
    aliases: ["Karur Vysya Bank", "KVB"],
  },
  KAYNES: {
    displayName: "Kaynes Technology India",
    aliases: ["Kaynes", "Kaynes Technology", "Kaynes Semicon"],
  },
  KEC: {
    displayName: "KEC International",
    aliases: ["KEC", "KEC International"],
  },
  KFINTECH: {
    displayName: "KFin Technologies",
    aliases: ["KFin", "KFin Technologies", "KFintech", "Karvy RTA"],
  },
  KIRLOSBROS: {
    displayName: "Kirloskar Brothers",
    aliases: ["Kirloskar Brothers", "KBL"],
  },
  KIRLOSENG: {
    displayName: "Kirloskar Oil Engines",
    aliases: ["Kirloskar Oil Engines", "KOEL"],
  },
  KOTAKBANK: {
    displayName: "Kotak Mahindra Bank",
    aliases: ["Kotak", "Kotak Bank", "Kotak Mahindra Bank"],
  },
  KIMS: {
    displayName: "Krishna Institute of Medical Sciences (KIMS)",
    aliases: ["KIMS Hospitals", "Krishna Institute of Medical Sciences"],
  },
  LTF: {
    displayName: "L&T Finance",
    aliases: ["L&T Finance", "L and T Finance"],
    historicalNames: ["L&T Finance Holdings Ltd."],
    historicalSymbols: ["L&TFH"],
  },
  LTTS: {
    displayName: "L&T Technology Services",
    aliases: ["LTTS", "L&T Technology Services", "L and T Technology Services"],
  },
  LGEINDIA: {
    displayName: "LG Electronics India",
    aliases: ["LG Electronics India", "LG India"],
  },
  LICHSGFIN: {
    displayName: "LIC Housing Finance",
    aliases: ["LIC Housing Finance", "LICHF", "LIC HFL"],
  },
  LTFOODS: {
    displayName: "LT Foods",
    aliases: ["LT Foods", "Daawat"],
  },
  LTM: {
    displayName: "LTM (formerly LTIMindtree)",
    aliases: ["LTM"],
    historicalNames: [
      "LTIMindtree Ltd.",
      "Larsen & Toubro Infotech Ltd.",
      "Mindtree Ltd.",
    ],
    historicalSymbols: ["LTIM", "LTI", "MINDTREE"],
  },
  LT: {
    displayName: "Larsen & Toubro",
    aliases: ["L&T", "L and T", "Larsen & Toubro", "Larsen and Toubro"],
  },
  LAURUSLABS: {
    displayName: "Laurus Labs",
    aliases: ["Laurus Labs"],
  },
  LEMONTREE: {
    displayName: "Lemon Tree Hotels",
    aliases: ["Lemon Tree", "Lemon Tree Hotels"],
  },
  LENSKART: {
    displayName: "Lenskart Solutions",
    aliases: ["Lenskart", "Lenskart Solutions"],
  },
  LICI: {
    displayName: "Life Insurance Corporation of India (LIC)",
    aliases: ["LIC", "LIC India", "Life Insurance Corporation of India"],
  },
  LINDEINDIA: {
    displayName: "Linde India",
    aliases: ["Linde", "Linde India"],
  },
  LLOYDSME: {
    displayName: "Lloyds Metals and Energy",
    aliases: ["Lloyds Metals", "Lloyds Metals and Energy"],
  },
  LODHA: {
    displayName: "Lodha Developers",
    aliases: ["Lodha", "Lodha Developers"],
    historicalNames: ["Macrotech Developers Ltd."],
  },
  LUPIN: {
    displayName: "Lupin",
    aliases: ["Lupin"],
  },
  MMTC: {
    displayName: "MMTC",
    aliases: ["MMTC"],
  },
  MRF: {
    displayName: "MRF",
    aliases: ["MRF", "MRF Tyres"],
  },
  MTARTECH: {
    displayName: "MTAR Technologies",
    aliases: ["MTAR", "MTAR Technologies"],
  },
  MGL: {
    displayName: "Mahanagar Gas",
    aliases: ["MGL", "Mahanagar Gas"],
  },
  "M&MFIN": {
    displayName: "Mahindra & Mahindra Financial Services",
    aliases: [
      "Mahindra Finance",
      "M&M Finance",
      "M and M Finance",
      "Mahindra & Mahindra Financial Services",
      "Mahindra and Mahindra Financial Services",
    ],
  },
  "M&M": {
    displayName: "Mahindra & Mahindra",
    aliases: [
      "M&M",
      "M and M",
      "Mahindra & Mahindra",
      "Mahindra and Mahindra",
      "Mahindra Auto",
    ],
  },
  MANAPPURAM: {
    displayName: "Manappuram Finance",
    aliases: ["Manappuram", "Manappuram Finance"],
  },
  MRPL: {
    displayName: "Mangalore Refinery & Petrochemicals",
    aliases: ["MRPL", "Mangalore Refinery"],
  },
  MANKIND: {
    displayName: "Mankind Pharma",
    aliases: ["Mankind", "Mankind Pharma"],
  },
  MARICO: {
    displayName: "Marico",
    aliases: ["Marico", "Parachute", "Saffola"],
  },
  MARUTI: {
    displayName: "Maruti Suzuki India",
    aliases: ["Maruti", "Maruti Suzuki", "MSIL"],
  },
  MFSL: {
    displayName: "Max Financial Services",
    aliases: ["Max Financial", "Max Financial Services", "Axis Max Life"],
  },
  MAXHEALTH: {
    displayName: "Max Healthcare Institute",
    aliases: ["Max Healthcare", "Max Hospitals"],
  },
  MAZDOCK: {
    displayName: "Mazagon Dock Shipbuilders",
    aliases: ["Mazagon Dock", "Mazagon Dock Shipbuilders", "Mazagoan Dock", "MDL"],
    corporateActionNotes:
      "Official NSE CSV spells registered name as 'Mazagoan Dock Shipbuilders Ltd.'; clean displayName normalizes spelling to 'Mazagon Dock Shipbuilders'.",
  },
  MEESHO: {
    displayName: "Meesho",
    aliases: ["Meesho"],
  },
  MINDACORP: {
    displayName: "Minda Corporation",
    aliases: ["Minda Corp", "Minda Corporation", "Spark Minda"],
  },
  MSUMI: {
    displayName: "Motherson Sumi Wiring India",
    aliases: ["Motherson Sumi Wiring", "MSWIL"],
  },
  MOTILALOFS: {
    displayName: "Motilal Oswal Financial Services",
    aliases: ["Motilal Oswal", "Motilal Oswal Financial Services"],
  },
  MPHASIS: {
    displayName: "Mphasis",
    aliases: ["Mphasis"],
  },
  MCX: {
    displayName: "Multi Commodity Exchange of India (MCX)",
    aliases: ["MCX", "Multi Commodity Exchange"],
  },
  MUTHOOTFIN: {
    displayName: "Muthoot Finance",
    aliases: ["Muthoot", "Muthoot Finance"],
  },
  NATCOPHARM: {
    displayName: "NATCO Pharma",
    aliases: ["Natco", "Natco Pharma"],
  },
  NBCC: {
    displayName: "NBCC (India)",
    aliases: ["NBCC", "NBCC India"],
  },
  NCC: {
    displayName: "NCC",
    aliases: ["NCC", "Nagarjuna Construction"],
  },
  NHPC: {
    displayName: "NHPC",
    aliases: ["NHPC"],
  },
  NLCINDIA: {
    displayName: "NLC India",
    aliases: ["NLC India", "Neyveli Lignite"],
  },
  NMDC: {
    displayName: "NMDC",
    aliases: ["NMDC"],
  },
  NSLNISP: {
    displayName: "NMDC Steel",
    aliases: ["NMDC Steel"],
  },
  NTPCGREEN: {
    displayName: "NTPC Green Energy",
    aliases: ["NTPC Green", "NTPC Green Energy"],
  },
  NTPC: {
    displayName: "NTPC",
    aliases: ["NTPC"],
  },
  NH: {
    displayName: "Narayana Hrudayalaya (Narayana Health)",
    aliases: ["Narayana Health", "Narayana Hrudayalaya"],
  },
  NATIONALUM: {
    displayName: "National Aluminium Company (NALCO)",
    aliases: ["NALCO", "National Aluminium"],
  },
  NAVA: {
    displayName: "Nava",
    aliases: ["Nava"],
    historicalNames: ["Nava Bharat Ventures Ltd."],
  },
  NAVINFLUOR: {
    displayName: "Navin Fluorine International",
    aliases: ["Navin Fluorine"],
  },
  NESTLEIND: {
    displayName: "Nestle India",
    aliases: ["Nestle", "Nestle India", "Nestlé India"],
  },
  NETWEB: {
    displayName: "Netweb Technologies India",
    aliases: ["Netweb", "Netweb Technologies"],
  },
  NEULANDLAB: {
    displayName: "Neuland Laboratories",
    aliases: ["Neuland Labs", "Neuland Laboratories"],
  },
  "NAM-INDIA": {
    displayName: "Nippon Life India Asset Management",
    aliases: ["Nippon AMC", "Nippon India Mutual Fund", "Nippon Life India AMC", "NAM India"],
  },
  NUVAMA: {
    displayName: "Nuvama Wealth Management",
    aliases: ["Nuvama", "Nuvama Wealth"],
    historicalNames: ["Edelweiss Wealth Management"],
  },
  NUVOCO: {
    displayName: "Nuvoco Vistas Corporation",
    aliases: ["Nuvoco", "Nuvoco Vistas"],
  },
  OBEROIRLTY: {
    displayName: "Oberoi Realty",
    aliases: ["Oberoi Realty"],
  },
  ONGC: {
    displayName: "Oil & Natural Gas Corporation (ONGC)",
    aliases: ["ONGC", "Oil and Natural Gas Corporation", "Oil & Natural Gas Corporation"],
  },
  OIL: {
    displayName: "Oil India",
    aliases: ["Oil India", "OIL"],
  },
  OLAELEC: {
    displayName: "Ola Electric Mobility",
    aliases: ["Ola Electric", "Ola Electric Mobility"],
  },
  OLECTRA: {
    displayName: "Olectra Greentech",
    aliases: ["Olectra", "Olectra Greentech"],
  },
  PAYTM: {
    displayName: "One 97 Communications (Paytm)",
    aliases: ["Paytm", "One 97 Communications", "One97 Communications"],
  },
  ONESOURCE: {
    displayName: "OneSource Specialty Pharma",
    aliases: ["OneSource", "OneSource Specialty Pharma"],
  },
  OFSS: {
    displayName: "Oracle Financial Services Software",
    aliases: ["OFSS", "Oracle Financial Services", "Oracle Financial Services Software"],
  },
  POLICYBZR: {
    displayName: "PB Fintech (Policybazaar)",
    aliases: ["Policybazaar", "PolicyBazaar", "Paisabazaar", "PB Fintech"],
  },
  PCBL: {
    displayName: "PCBL Chemical",
    aliases: ["PCBL", "PCBL Chemical"],
    historicalNames: ["Phillips Carbon Black Ltd."],
  },
  PGEL: {
    displayName: "PG Electroplast",
    aliases: ["PG Electroplast", "PGEL"],
  },
  PIIND: {
    displayName: "PI Industries",
    aliases: ["PI Industries"],
  },
  PNBHOUSING: {
    displayName: "PNB Housing Finance",
    aliases: ["PNB Housing", "PNB Housing Finance"],
  },
  PTCIL: {
    displayName: "PTC Industries",
    aliases: ["PTC Industries"],
  },
  PVRINOX: {
    displayName: "PVR INOX",
    aliases: ["PVR", "PVR INOX", "INOX Movies"],
  },
  PAGEIND: {
    displayName: "Page Industries",
    aliases: ["Page Industries", "Jockey India"],
  },
  PARADEEP: {
    displayName: "Paradeep Phosphates",
    aliases: ["Paradeep Phosphates"],
  },
  PATANJALI: {
    displayName: "Patanjali Foods",
    aliases: ["Patanjali Foods"],
    historicalNames: ["Ruchi Soya Industries Ltd."],
  },
  PERSISTENT: {
    displayName: "Persistent Systems",
    aliases: ["Persistent", "Persistent Systems"],
  },
  PETRONET: {
    displayName: "Petronet LNG",
    aliases: ["Petronet", "Petronet LNG"],
  },
  PHOENIXLTD: {
    displayName: "Phoenix Mills",
    aliases: ["Phoenix Mills", "Phoenix Marketcity"],
  },
  PWL: {
    displayName: "PhysicsWallah",
    aliases: ["PhysicsWallah", "Physics Wallah", "PW"],
  },
  PIDILITIND: {
    displayName: "Pidilite Industries",
    aliases: ["Pidilite", "Pidilite Industries", "Fevicol"],
  },
  PINELABS: {
    displayName: "Pine Labs",
    aliases: ["Pine Labs"],
  },
  PIRAMALFIN: {
    displayName: "Piramal Finance",
    aliases: ["Piramal Finance"],
    historicalNames: ["Piramal Enterprises Ltd."],
    historicalSymbols: ["PEL"],
  },
  PPLPHARMA: {
    displayName: "Piramal Pharma",
    aliases: ["Piramal Pharma"],
  },
  POLYMED: {
    displayName: "Poly Medicure",
    aliases: ["Poly Medicure", "Polymed"],
  },
  POLYCAB: {
    displayName: "Polycab India",
    aliases: ["Polycab", "Polycab India"],
  },
  POONAWALLA: {
    displayName: "Poonawalla Fincorp",
    aliases: ["Poonawalla Fincorp"],
    historicalNames: ["Magma Fincorp Ltd."],
  },
  PFC: {
    displayName: "Power Finance Corporation",
    aliases: ["PFC", "Power Finance Corporation"],
  },
  POWERGRID: {
    displayName: "Power Grid Corporation of India",
    aliases: ["Power Grid", "PowerGrid", "PGCIL"],
  },
  PREMIERENE: {
    displayName: "Premier Energies",
    aliases: ["Premier Energies"],
  },
  PRESTIGE: {
    displayName: "Prestige Estates Projects",
    aliases: ["Prestige Estates", "Prestige Group"],
  },
  PFOCUS: {
    displayName: "Prime Focus",
    aliases: ["Prime Focus", "DNEG"],
  },
  PRIVISCL: {
    displayName: "Privi Speciality Chemicals",
    aliases: ["Privi Speciality Chemicals"],
  },
  PNB: {
    displayName: "Punjab National Bank",
    aliases: ["PNB", "Punjab National Bank"],
  },
  RRKABEL: {
    displayName: "RR Kabel",
    aliases: ["RR Kabel", "R R Kabel"],
  },
  RBLBANK: {
    displayName: "RBL Bank",
    aliases: ["RBL Bank", "Ratnakar Bank"],
  },
  RECLTD: {
    displayName: "REC",
    aliases: ["REC", "REC Limited", "Rural Electrification Corporation"],
  },
  RHIM: {
    displayName: "RHI Magnesita India",
    aliases: ["RHI Magnesita", "RHI Magnesita India"],
  },
  RITES: {
    displayName: "RITES",
    aliases: ["RITES"],
  },
  RADICO: {
    displayName: "Radico Khaitan",
    aliases: ["Radico Khaitan"],
  },
  RVNL: {
    displayName: "Rail Vikas Nigam",
    aliases: ["RVNL", "Rail Vikas Nigam"],
  },
  RAILTEL: {
    displayName: "RailTel Corporation of India",
    aliases: ["RailTel", "Railtel Corporation"],
  },
  RAINBOW: {
    displayName: "Rainbow Children's Medicare",
    aliases: ["Rainbow Children's Hospital", "Rainbow Hospitals", "Rainbow Childrens Medicare"],
  },
  RKFORGE: {
    displayName: "Ramkrishna Forgings",
    aliases: ["Ramkrishna Forgings", "RK Forgings"],
  },
  REDINGTON: {
    displayName: "Redington",
    aliases: ["Redington"],
  },
  RELIANCE: {
    displayName: "Reliance Industries",
    aliases: ["RIL", "Reliance Industries", "Reliance Industries Limited"],
  },
  RPOWER: {
    displayName: "Reliance Power",
    aliases: ["Reliance Power", "RPower"],
  },
  RUBICON: {
    displayName: "Rubicon Research",
    aliases: ["Rubicon Research"],
  },
  SBICARD: {
    displayName: "SBI Cards and Payment Services",
    aliases: ["SBI Card", "SBI Cards", "SBI Cards and Payment Services"],
  },
  SBILIFE: {
    displayName: "SBI Life Insurance",
    aliases: ["SBI Life", "SBI Life Insurance"],
  },
  SJVN: {
    displayName: "SJVN",
    aliases: ["SJVN", "Satluj Jal Vidyut Nigam"],
  },
  SHRIPISTON: {
    displayName: "SPR Auto Technologies",
    aliases: ["SPR Auto Technologies", "Shriram Pistons", "Shriram Pistons and Rings"],
    historicalNames: ["Shriram Pistons & Rings Ltd."],
  },
  SRF: {
    displayName: "SRF",
    aliases: ["SRF"],
  },
  SAGILITY: {
    displayName: "Sagility",
    aliases: ["Sagility", "Sagility India"],
  },
  SAILIFE: {
    displayName: "Sai Life Sciences",
    aliases: ["Sai Life Sciences"],
  },
  SAMMAANCAP: {
    displayName: "Sammaan Capital",
    aliases: ["Sammaan Capital"],
    historicalNames: ["Indiabulls Housing Finance Ltd."],
    historicalSymbols: ["IBULHSGFIN"],
  },
  MOTHERSON: {
    displayName: "Samvardhana Motherson International",
    aliases: ["Motherson", "Samvardhana Motherson"],
    historicalNames: ["Motherson Sumi Systems Ltd."],
  },
  SANSERA: {
    displayName: "Sansera Engineering",
    aliases: ["Sansera", "Sansera Engineering"],
  },
  SARDAEN: {
    displayName: "Sarda Energy and Minerals",
    aliases: ["Sarda Energy", "Sarda Energy and Minerals"],
  },
  SCHAEFFLER: {
    displayName: "Schaeffler India",
    aliases: ["Schaeffler", "Schaeffler India"],
    historicalNames: ["FAG Bearings India Ltd."],
  },
  SCHNEIDER: {
    displayName: "Schneider Electric Infrastructure",
    aliases: ["Schneider Electric", "Schneider Electric Infrastructure"],
  },
  SCI: {
    displayName: "Shipping Corporation of India",
    aliases: ["SCI", "Shipping Corporation of India"],
  },
  SHREECEM: {
    displayName: "Shree Cement",
    aliases: ["Shree Cement"],
  },
  SHRIRAMFIN: {
    displayName: "Shriram Finance",
    aliases: ["Shriram Finance", "STFC"],
    historicalNames: ["Shriram Transport Finance Company Ltd."],
    historicalSymbols: ["SRTRANSFIN"],
  },
  SHYAMMETL: {
    displayName: "Shyam Metalics and Energy",
    aliases: ["Shyam Metalics"],
  },
  ENRIN: {
    displayName: "Siemens Energy India",
    aliases: ["Siemens Energy", "Siemens Energy India"],
    corporateActionNotes: "Demerged from Siemens Ltd. (2025); owns high-voltage grid and energy systems.",
  },
  SIEMENS: {
    displayName: "Siemens",
    aliases: ["Siemens", "Siemens India"],
    corporateActionNotes: "Demerged Siemens Energy India (ENRIN); retains Smart Infrastructure, Mobility, and Digital Industries.",
  },
  SIGNATURE: {
    displayName: "Signatureglobal (India)",
    aliases: ["Signature Global", "Signatureglobal"],
  },
  SOBHA: {
    displayName: "Sobha",
    aliases: ["Sobha", "Sobha Developers"],
  },
  SOLARINDS: {
    displayName: "Solar Industries India",
    aliases: ["Solar Industries"],
  },
  SONACOMS: {
    displayName: "Sona Comstar",
    aliases: [
      "Sona Comstar",
      "Sona BLW",
      "Sona BLW Precision Forgings",
      "Sona BLW Precision Forgings Limited",
    ],
  },
  STARHEALTH: {
    displayName: "Star Health and Allied Insurance",
    aliases: ["Star Health", "Star Health Insurance"],
  },
  SBIN: {
    displayName: "State Bank of India",
    aliases: ["SBI", "State Bank of India"],
  },
  SAIL: {
    displayName: "Steel Authority of India (SAIL)",
    aliases: ["SAIL", "Steel Authority of India"],
  },
  STLTECH: {
    displayName: "Sterlite Technologies",
    aliases: ["Sterlite Tech", "Sterlite Technologies", "STL"],
    corporateActionNotes: "Trades under NSE trade-to-trade series BE in the 2026-12-23 snapshot.",
  },
  SUMICHEM: {
    displayName: "Sumitomo Chemical India",
    aliases: ["Sumitomo Chemical India"],
  },
  SUNPHARMA: {
    displayName: "Sun Pharmaceutical Industries",
    aliases: ["Sun Pharma", "Sun Pharmaceutical"],
  },
  SUNTV: {
    displayName: "Sun TV Network",
    aliases: ["Sun TV", "Sun TV Network"],
  },
  SUNDARMFIN: {
    displayName: "Sundaram Finance",
    aliases: ["Sundaram Finance"],
  },
  SUPREMEIND: {
    displayName: "Supreme Industries",
    aliases: ["Supreme Industries", "Supreme Pipes"],
  },
  SUZLON: {
    displayName: "Suzlon Energy",
    aliases: ["Suzlon", "Suzlon Energy"],
  },
  SWANCORP: {
    displayName: "Swan Corp",
    aliases: ["Swan Corp"],
    historicalNames: ["Swan Energy Ltd."],
    historicalSymbols: ["SWANENERGY"],
  },
  SWIGGY: {
    displayName: "Swiggy",
    aliases: ["Swiggy", "Instamart", "Swiggy Instamart"],
  },
  SYNGENE: {
    displayName: "Syngene International",
    aliases: ["Syngene", "Syngene International"],
  },
  SYRMA: {
    displayName: "Syrma SGS Technology",
    aliases: ["Syrma", "Syrma SGS", "Syrma SGS Technology"],
  },
  TBOTEK: {
    displayName: "TBO Tek",
    aliases: ["TBO Tek", "Travel Boutique Online"],
  },
  TDPOWERSYS: {
    displayName: "TD Power Systems",
    aliases: ["TD Power", "TD Power Systems"],
  },
  TVSMOTOR: {
    displayName: "TVS Motor Company",
    aliases: ["TVS Motor", "TVS Motors"],
  },
  TATACAP: {
    displayName: "Tata Capital",
    aliases: ["Tata Capital"],
  },
  TATACHEM: {
    displayName: "Tata Chemicals",
    aliases: ["Tata Chemicals"],
  },
  TATACOMM: {
    displayName: "Tata Communications",
    aliases: ["Tata Communications", "VSNL"],
  },
  TCS: {
    displayName: "Tata Consultancy Services",
    aliases: ["TCS", "Tata Consultancy Services"],
  },
  TATACONSUM: {
    displayName: "Tata Consumer Products",
    aliases: ["Tata Consumer", "Tata Consumer Products", "Tata Tea"],
    historicalNames: ["Tata Global Beverages Ltd."],
  },
  TATAELXSI: {
    displayName: "Tata Elxsi",
    aliases: ["Tata Elxsi"],
  },
  TATAINVEST: {
    displayName: "Tata Investment Corporation",
    aliases: ["Tata Investment", "Tata Investment Corporation"],
  },
  TMCV: {
    displayName: "Tata Motors (Commercial Vehicles)",
    aliases: ["Tata Motors Commercial Vehicles", "Tata Motors CV"],
    historicalSymbols: ["TATAMOTORS"],
    corporateActionNotes:
      "Commercial vehicles entity resulting from the Tata Motors demerger (distinct from Tata Motors Passenger Vehicles, TMPV).",
  },
  TMPV: {
    displayName: "Tata Motors Passenger Vehicles",
    aliases: ["Tata Motors Passenger Vehicles", "Tata Motors PV"],
    historicalNames: ["Tata Motors Ltd. (Pre-Demerger)"],
    historicalSymbols: ["TATAMOTORS"],
    corporateActionNotes:
      "Passenger vehicles and JLR entity retaining ISIN INE155A01022 after the Tata Motors demerger (distinct from Tata Motors Commercial Vehicles, TMCV).",
  },
  TATAPOWER: {
    displayName: "Tata Power",
    aliases: ["Tata Power"],
  },
  TATASTEEL: {
    displayName: "Tata Steel",
    aliases: ["Tata Steel", "TISCO"],
  },
  TATATECH: {
    displayName: "Tata Technologies",
    aliases: ["Tata Technologies", "Tata Tech"],
  },
  TTML: {
    displayName: "Tata Teleservices (Maharashtra)",
    aliases: ["TTML", "Tata Teleservices Maharashtra"],
  },
  TECHM: {
    displayName: "Tech Mahindra",
    aliases: ["Tech Mahindra", "TechM"],
  },
  TECHNOE: {
    displayName: "Techno Electric & Engineering",
    aliases: ["Techno Electric", "Techno Electric & Engineering"],
  },
  TEGA: {
    displayName: "Tega Industries",
    aliases: ["Tega Industries"],
  },
  TEJASNET: {
    displayName: "Tejas Networks",
    aliases: ["Tejas Networks"],
  },
  TENNIND: {
    displayName: "Tenneco Clean Air India",
    aliases: ["Tenneco Clean Air", "Tenneco India"],
  },
  THANGAMAYL: {
    displayName: "Thangamayil Jewellery",
    aliases: ["Thangamayil", "Thangamayil Jewellery"],
  },
  NIACL: {
    displayName: "The New India Assurance",
    aliases: ["New India Assurance", "NIACL"],
  },
  RAMCOCEM: {
    displayName: "The Ramco Cements",
    aliases: ["Ramco Cements", "Ramco Cement"],
  },
  THERMAX: {
    displayName: "Thermax",
    aliases: ["Thermax"],
  },
  TIMKEN: {
    displayName: "Timken India",
    aliases: ["Timken", "Timken India"],
  },
  TITAGARH: {
    displayName: "Titagarh Rail Systems",
    aliases: ["Titagarh", "Titagarh Rail", "Titagarh Rail Systems"],
    historicalNames: ["Titagarh Wagons Ltd."],
  },
  TITAN: {
    displayName: "Titan Company",
    aliases: ["Titan", "Titan Company", "Tanishq"],
  },
  TORNTPHARM: {
    displayName: "Torrent Pharmaceuticals",
    aliases: ["Torrent Pharma", "Torrent Pharmaceuticals"],
  },
  TORNTPOWER: {
    displayName: "Torrent Power",
    aliases: ["Torrent Power"],
  },
  TARIL: {
    displayName: "Transformers and Rectifiers (India)",
    aliases: ["TARIL", "Transformers and Rectifiers", "Transformers & Rectifiers India"],
  },
  TRENT: {
    displayName: "Trent",
    aliases: ["Trent", "Westside", "Zudio"],
  },
  TRIDENT: {
    displayName: "Trident",
    aliases: ["Trident"],
  },
  TRITURBINE: {
    displayName: "Triveni Turbine",
    aliases: ["Triveni Turbine", "Triveni Turbines"],
  },
  TIINDIA: {
    displayName: "Tube Investments of India",
    aliases: ["Tube Investments", "Tube Investments of India", "TII"],
  },
  UCOBANK: {
    displayName: "UCO Bank",
    aliases: ["UCO Bank"],
  },
  UNOMINDA: {
    displayName: "UNO Minda",
    aliases: ["Uno Minda", "UNO Minda"],
    historicalNames: ["Minda Industries Ltd."],
    historicalSymbols: ["MINDAIND"],
  },
  UPL: {
    displayName: "UPL",
    aliases: ["UPL", "United Phosphorus"],
  },
  UTIAMC: {
    displayName: "UTI Asset Management",
    aliases: ["UTI AMC", "UTI Mutual Fund", "UTI Asset Management"],
  },
  ULTRACEMCO: {
    displayName: "UltraTech Cement",
    aliases: ["UltraTech", "UltraTech Cement"],
  },
  UNIONBANK: {
    displayName: "Union Bank of India",
    aliases: ["Union Bank", "Union Bank of India"],
  },
  UBL: {
    displayName: "United Breweries",
    aliases: ["United Breweries"],
  },
  UNITDSPR: {
    displayName: "United Spirits",
    aliases: ["United Spirits", "USL", "Diageo India"],
    historicalSymbols: ["MCDOWELL-N"],
  },
  URBANCO: {
    displayName: "Urban Company",
    aliases: ["Urban Company", "UrbanClap"],
    historicalNames: ["UrbanClap Technologies India Pvt. Ltd."],
  },
  USHAMART: {
    displayName: "Usha Martin",
    aliases: ["Usha Martin"],
  },
  VTL: {
    displayName: "Vardhman Textiles",
    aliases: ["Vardhman Textiles"],
  },
  VBL: {
    displayName: "Varun Beverages",
    aliases: ["Varun Beverages"],
  },
  VAML: {
    displayName: "Vedanta Aluminium Metal",
    aliases: ["Vedanta Aluminium", "Vedanta Aluminium Metal"],
    corporateActionNotes: "Listed entity created from the May 2026 Vedanta demerger.",
  },
  VISL: {
    displayName: "Vedanta Iron and Steel",
    aliases: ["Vedanta Iron & Steel", "Vedanta Iron and Steel"],
    corporateActionNotes: "Listed entity created from the May 2026 Vedanta demerger.",
  },
  VEDL: {
    displayName: "Vedanta",
    aliases: ["Vedanta", "Vedanta Limited"],
    corporateActionNotes: "Parent entity following the May 2026 Vedanta multi-entity demerger.",
  },
  VOGL: {
    displayName: "Vedanta Oil and Gas",
    aliases: ["Vedanta Oil & Gas", "Vedanta Oil and Gas"],
    corporateActionNotes: "Listed entity created from the May 2026 Vedanta demerger.",
  },
  VEDPOWER: {
    displayName: "Vedanta Power",
    aliases: ["Vedanta Power", "Talwandi Sabo Power"],
    corporateActionNotes: "Listed entity created from the May 2026 Vedanta demerger.",
  },
  VIJAYA: {
    displayName: "Vijaya Diagnostic Centre",
    aliases: ["Vijaya Diagnostic", "Vijaya Diagnostic Centre"],
  },
  VMM: {
    displayName: "Vishal Mega Mart",
    aliases: ["Vishal Mega Mart"],
  },
  IDEA: {
    displayName: "Vodafone Idea",
    aliases: ["Vodafone Idea", "Vi"],
  },
  VOLTAS: {
    displayName: "Voltas",
    aliases: ["Voltas"],
  },
  WAAREEENER: {
    displayName: "Waaree Energies",
    aliases: ["Waaree", "Waaree Energies"],
  },
  WELCORP: {
    displayName: "Welspun Corp",
    aliases: ["Welspun Corp"],
  },
  WELSPUNLIV: {
    displayName: "Welspun Living",
    aliases: ["Welspun Living"],
    historicalNames: ["Welspun India Ltd."],
    historicalSymbols: ["WELSPUNIND"],
  },
  WHIRLPOOL: {
    displayName: "Whirlpool of India",
    aliases: ["Whirlpool", "Whirlpool India"],
  },
  WIPRO: {
    displayName: "Wipro",
    aliases: ["Wipro"],
  },
  WOCKPHARMA: {
    displayName: "Wockhardt",
    aliases: ["Wockhardt"],
  },
  YESBANK: {
    displayName: "Yes Bank",
    aliases: ["Yes Bank"],
  },
  ZFCVINDIA: {
    displayName: "ZF Commercial Vehicle Control Systems India",
    aliases: ["ZF Commercial Vehicle", "ZF CV India", "WABCO India"],
    historicalNames: ["WABCO India Ltd."],
    historicalSymbols: ["WABCOINDIA"],
  },
  ZEEL: {
    displayName: "Zee Entertainment Enterprises",
    aliases: ["Zee", "Zee Entertainment", "ZEE"],
  },
  ZENTEC: {
    displayName: "Zen Technologies",
    aliases: ["Zen Technologies", "Zen Tech"],
  },
  ZENSARTECH: {
    displayName: "Zensar Technologies",
    aliases: ["Zensar", "Zensar Technologies"],
    corporateActionNotes:
      "Official NSE CSV spells registered name as 'Zensar Technolgies Ltd.'; clean displayName normalizes spelling to 'Zensar Technologies'.",
  },
  ZYDUSLIFE: {
    displayName: "Zydus Lifesciences",
    aliases: ["Zydus", "Zydus Lifesciences"],
    historicalNames: ["Cadila Healthcare Ltd."],
    historicalSymbols: ["CADILAHC"],
  },
  ZYDUSWELL: {
    displayName: "Zydus Wellness",
    aliases: ["Zydus Wellness"],
  },
  ECLERX: {
    displayName: "eClerx Services",
    aliases: ["eClerx", "eClerx Services"],
  },
};

/**
 * Independently verified NSE-listed Indian companies confirmed OUTSIDE the
 * official 2026-12-23 NIFTY 500 CSV. Every entry is asserted against the CSV at
 * build time so an active NIFTY 500 constituent can NEVER appear here.
 */
const KNOWN_OUTSIDE_UNIVERSE = [
  {
    nseSymbol: "WABAG",
    isin: "INE956G01038",
    registeredName: "VA Tech Wabag Ltd.",
    displayName: "VA Tech Wabag",
    aliases: ["VA Tech Wabag", "Wabag", "VA Tech Wabag Limited"],
    note: "NSE-listed municipal and industrial water treatment specialist; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "ICRA",
    isin: "INE725G01011",
    registeredName: "ICRA Ltd.",
    displayName: "ICRA",
    aliases: ["ICRA", "ICRA Limited"],
    note: "NSE-listed credit rating agency; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "CARERATING",
    isin: "INE752H01013",
    registeredName: "CARE Ratings Ltd.",
    displayName: "CARE Ratings",
    aliases: ["CARE Ratings", "CareEdge"],
    note: "NSE-listed credit rating agency; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "NSDL",
    isin: "INE301O01023",
    registeredName: "National Securities Depository Ltd.",
    displayName: "NSDL",
    aliases: ["NSDL", "National Securities Depository"],
    note: "Securities depository; not in NIFTY 500 as of 2026-12-23 (CDSL is the NIFTY 500 depository).",
  },
  {
    nseSymbol: "TEXRAIL",
    isin: "INE621L01012",
    registeredName: "Texmaco Rail & Engineering Ltd.",
    displayName: "Texmaco Rail & Engineering",
    aliases: ["Texmaco", "Texmaco Rail", "Texmaco Rail and Engineering"],
    note: "NSE-listed railway wagon and infrastructure firm; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "IONEXCHANG",
    isin: "INE570A01022",
    registeredName: "Ion Exchange (India) Ltd.",
    displayName: "Ion Exchange (India)",
    aliases: ["Ion Exchange", "Ion Exchange India"],
    note: "NSE-listed water and wastewater treatment company; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "AWHCL",
    isin: "INE01BK01022",
    registeredName: "Antony Waste Handling Cell Ltd.",
    displayName: "Antony Waste Handling Cell",
    aliases: ["Antony Waste", "Antony Waste Handling"],
    note: "NSE-listed municipal solid waste operator; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "PRAJIND",
    isin: "INE074A01025",
    registeredName: "Praj Industries Ltd.",
    displayName: "Praj Industries",
    aliases: ["Praj", "Praj Industries"],
    note: "NSE-listed bioenergy and process engineering firm; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "MINDSPACE",
    isin: "INE0CCU25019",
    registeredName: "Mindspace Business Parks REIT",
    displayName: "Mindspace Business Parks REIT",
    aliases: ["Mindspace REIT", "Mindspace Business Parks"],
    note: "Listed Indian office REIT; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "NXST",
    isin: "INE0NDH25011",
    registeredName: "Nexus Select Trust",
    displayName: "Nexus Select Trust REIT",
    aliases: ["Nexus Select Trust", "Nexus Malls REIT"],
    note: "Listed Indian retail REIT; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "SKFINDIA",
    isin: "INE640A01023",
    registeredName: "SKF India Ltd.",
    displayName: "SKF India",
    aliases: ["SKF", "SKF India"],
    note: "NSE-listed bearings manufacturer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "METROPOLIS",
    isin: "INE112L01020",
    registeredName: "Metropolis Healthcare Ltd.",
    displayName: "Metropolis Healthcare",
    aliases: ["Metropolis", "Metropolis Healthcare"],
    note: "NSE-listed diagnostics chain; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "THYROCARE",
    isin: "INE594H01019",
    registeredName: "Thyrocare Technologies Ltd.",
    displayName: "Thyrocare Technologies",
    aliases: ["Thyrocare"],
    note: "NSE-listed diagnostic laboratory chain; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "CERA",
    isin: "INE739E01017",
    registeredName: "Cera Sanitaryware Ltd.",
    displayName: "Cera Sanitaryware",
    aliases: ["Cera", "Cera Sanitaryware"],
    note: "NSE-listed sanitaryware manufacturer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "MAPMYINDIA",
    isin: "INE0BV301023",
    registeredName: "C.E. Info Systems Ltd.",
    displayName: "C.E. Info Systems (MapmyIndia)",
    aliases: ["MapmyIndia", "C.E. Info Systems"],
    note: "NSE-listed digital mapping company; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "HAPPSTMNDS",
    isin: "INE419U01012",
    registeredName: "Happiest Minds Technologies Ltd.",
    displayName: "Happiest Minds Technologies",
    aliases: ["Happiest Minds"],
    note: "NSE-listed IT services company; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "TANLA",
    isin: "INE483C01032",
    registeredName: "Tanla Platforms Ltd.",
    displayName: "Tanla Platforms",
    aliases: ["Tanla", "Tanla Platforms"],
    note: "NSE-listed cloud communications platform; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "NAZARA",
    isin: "INE418L01021",
    registeredName: "Nazara Technologies Ltd.",
    displayName: "Nazara Technologies",
    aliases: ["Nazara", "Nazara Technologies"],
    note: "NSE-listed gaming and sports media company; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "RELAXO",
    isin: "INE131B01039",
    registeredName: "Relaxo Footwears Ltd.",
    displayName: "Relaxo Footwears",
    aliases: ["Relaxo", "Relaxo Footwears"],
    note: "NSE-listed footwear manufacturer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "VGUARD",
    isin: "INE951I01027",
    registeredName: "V-Guard Industries Ltd.",
    displayName: "V-Guard Industries",
    aliases: ["V-Guard", "V Guard"],
    note: "NSE-listed consumer electricals maker; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "SYMPHONY",
    isin: "INE225D01027",
    registeredName: "Symphony Ltd.",
    displayName: "Symphony",
    aliases: ["Symphony", "Symphony Air Coolers"],
    note: "NSE-listed air cooler maker; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "SPICEJET",
    isin: "INE285B01017",
    registeredName: "SpiceJet Ltd.",
    displayName: "SpiceJet",
    aliases: ["SpiceJet"],
    note: "Listed Indian airline; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "IDEAFORGE",
    isin: "INE349Y01013",
    registeredName: "ideaForge Technology Ltd.",
    displayName: "ideaForge Technology",
    aliases: ["ideaForge", "Ideaforge"],
    note: "NSE-listed drone manufacturer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "PARAS",
    isin: "INE045601015",
    registeredName: "Paras Defence and Space Technologies Ltd.",
    displayName: "Paras Defence and Space Technologies",
    aliases: ["Paras Defence"],
    note: "NSE-listed defence optics and electronics maker; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "FINEORG",
    isin: "INE686Y01026",
    registeredName: "Fine Organic Industries Ltd.",
    displayName: "Fine Organic Industries",
    aliases: ["Fine Organic", "Fine Organics"],
    note: "NSE-listed oleochemicals manufacturer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "KPIGREEN",
    isin: "INE542W01025",
    registeredName: "KPI Green Energy Ltd.",
    displayName: "KPI Green Energy",
    aliases: ["KPI Green", "KPI Green Energy"],
    note: "NSE-listed solar power producer; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "ZAGGLE",
    isin: "INE07K301024",
    registeredName: "Zaggle Prepaid Ocean Services Ltd.",
    displayName: "Zaggle Prepaid Ocean Services",
    aliases: ["Zaggle"],
    note: "NSE-listed spend management fintech; not in NIFTY 500 as of 2026-12-23.",
  },
  {
    nseSymbol: "KRSNAA",
    isin: "INE08LI01020",
    registeredName: "Krsnaa Diagnostics Ltd.",
    displayName: "Krsnaa Diagnostics",
    aliases: ["Krsnaa", "Krsnaa Diagnostics"],
    note: "NSE-listed diagnostics chain; not in NIFTY 500 as of 2026-12-23.",
  },
];

function parseCsvLine(line) {
  const cols = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cols.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cols.push(cur.trim());
  return cols;
}

function defaultDisplayName(registeredName) {
  let clean = registeredName.trim();
  // Normalize ALL-CAPS registered names conservatively (e.g. "EMBASSY OFFICE PARKS REIT")
  if (clean === clean.toUpperCase() && clean.length > 6) {
    clean = clean
      .toLowerCase()
      .replace(/\b\w/g, (m) => m.toUpperCase())
      .replace(/\bReit\b/g, "REIT")
      .replace(/\bLtd\.?\b/g, "Ltd.");
  }
  // Strip trailing corporate suffix for readable display name
  clean = clean
    .replace(/\s+Limited\.?$/i, "")
    .replace(/\s+Ltd\.?$/i, "")
    .trim();
  return clean;
}

function dedupeStrings(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const clean = String(item || "").trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return out;
}

function main() {
  const rawBuffer = fs.readFileSync(RAW_CSV_PATH);
  const sha256 = crypto.createHash("sha256").update(rawBuffer).digest("hex");
  const lines = rawBuffer.toString("utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/);

  const header = parseCsvLine(lines[0]);
  if (
    header[0] !== "Company Name" ||
    header[1] !== "Industry" ||
    header[2] !== "Symbol" ||
    header[3] !== "Series" ||
    header[4] !== "ISIN Code"
  ) {
    throw new Error(`Unexpected CSV header: ${JSON.stringify(header)}`);
  }

  const rawRows = lines.slice(1).map((line, idx) => {
    const [registeredName, nseIndustry, nseSymbol, series, isin] = parseCsvLine(line);
    if (!registeredName || !nseSymbol || !isin) {
      throw new Error(`Malformed CSV row ${idx + 2}: ${line}`);
    }
    return { registeredName, nseIndustry, nseSymbol, series, isin };
  });

  // Strict uniqueness checks
  const seenSymbols = new Set();
  const seenIsins = new Set();
  const bySeries = {};
  const byIndustry = {};
  const nonEqSecurities = [];

  for (const row of rawRows) {
    if (seenSymbols.has(row.nseSymbol)) {
      throw new Error(`Duplicate symbol in official CSV: ${row.nseSymbol}`);
    }
    if (seenIsins.has(row.isin)) {
      throw new Error(`Duplicate ISIN in official CSV: ${row.isin}`);
    }
    seenSymbols.add(row.nseSymbol);
    seenIsins.add(row.isin);
    bySeries[row.series] = (bySeries[row.series] || 0) + 1;
    byIndustry[row.nseIndustry] = (byIndustry[row.nseIndustry] || 0) + 1;
    if (row.series !== "EQ") {
      nonEqSecurities.push({
        nseSymbol: row.nseSymbol,
        isin: row.isin,
        series: row.series,
        registeredName: row.registeredName,
        reason:
          row.series === "RR"
            ? "Listed Office REIT unit (series RR)"
            : row.series === "BE"
              ? "Trade-to-Trade surveillance equity segment (series BE)"
              : `Non-EQ series (${row.series})`,
      });
    }
  }

  // Reconcile against previous editorial launch-dataset.json
  const launch = JSON.parse(fs.readFileSync(LAUNCH_DATASET_PATH, "utf8"));
  const launchBySym = new Map(launch.companies.map((c) => [c.nseSymbol, c]));
  const isinMismatches = [];
  const removedFromRoster = [];
  let matchedInLaunch = 0;

  for (const comp of launch.companies) {
    const match = rawRows.find((r) => r.nseSymbol === comp.nseSymbol);
    if (!match) {
      removedFromRoster.push({ nseSymbol: comp.nseSymbol, isin: comp.isin });
      continue;
    }
    matchedInLaunch += 1;
    if (match.isin !== comp.isin) {
      isinMismatches.push({
        nseSymbol: comp.nseSymbol,
        previousIsin: comp.isin,
        officialIsin: match.isin,
        reason:
          comp.nseSymbol === "BOSCHLTD"
            ? "1:5 face-value split + 3:1 bonus effective 2026-12-23"
            : "ISIN updated in official roster",
      });
    }
  }

  // Validate knownOutsideUniverse has ZERO overlap with active NIFTY 500
  for (const ext of KNOWN_OUTSIDE_UNIVERSE) {
    if (seenSymbols.has(ext.nseSymbol) || seenIsins.has(ext.isin)) {
      throw new Error(
        `CRITICAL: knownOutsideUniverse contains active NIFTY 500 member ${ext.nseSymbol} (${ext.isin})`
      );
    }
  }

  // Validate every enrichment key exists in CSV
  for (const sym of Object.keys(ISSUER_ENRICHMENTS)) {
    if (!seenSymbols.has(sym)) {
      throw new Error(`Enrichment symbol "${sym}" is not in official CSV!`);
    }
  }

  // Build all 500 canonical issuer records
  const issuers = rawRows.map((row) => {
    const extra = ISSUER_ENRICHMENTS[row.nseSymbol] || {};
    const displayName = extra.displayName || defaultDisplayName(row.registeredName);
    const launchComp = launchBySym.get(row.nseSymbol);

    // Ensure alias list includes clean variations without introducing collisions
    const autoAliases = [];
    if (row.registeredName.endsWith(" Ltd.")) {
      autoAliases.push(row.registeredName.replace(/ Ltd\.$/, " Limited"));
    } else if (row.registeredName.endsWith(" Ltd")) {
      autoAliases.push(row.registeredName.replace(/ Ltd$/, " Limited"));
    }

    const aliases = dedupeStrings([...(extra.aliases || []), ...autoAliases]);
    const historicalNames = dedupeStrings(extra.historicalNames || []);
    const historicalSymbols = dedupeStrings(extra.historicalSymbols || []);
    const historicalIsins = dedupeStrings(extra.historicalIsins || []);

    return {
      companyId: `co_${row.isin}`,
      nseSymbol: row.nseSymbol,
      isin: row.isin,
      series: row.series,
      registeredName: row.registeredName,
      displayName,
      nseIndustry: row.nseIndustry,
      membershipStatus: "ACTIVE",
      effectiveFrom: ROSTER_META.effectiveDate,
      snapshotDate: ROSTER_META.effectiveDate,
      aliases,
      historicalNames,
      historicalSymbols,
      historicalIsins,
      ...(extra.corporateActionNotes ? { corporateActionNotes: extra.corporateActionNotes } : {}),
      editorialBaselineMapped: Boolean(launchComp),
    };
  });

  // Check for accidental alias collisions across distinct active issuers
  const aliasOwners = new Map();
  for (const issuer of issuers) {
    for (const alias of issuer.aliases) {
      const key = alias.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (!key) continue;
      if (aliasOwners.has(key) && aliasOwners.get(key) !== issuer.nseSymbol) {
        throw new Error(
          `Alias collision on "${alias}" between ${aliasOwners.get(key)} and ${issuer.nseSymbol}`
        );
      }
      aliasOwners.set(key, issuer.nseSymbol);
    }
  }

  const rosterPayload = {
    ...ROSTER_META,
    contentSha256: sha256,
    counts: {
      totalRows: rawRows.length,
      uniqueSecurities: seenIsins.size,
      uniqueIssuers: issuers.length,
      uniqueSymbols: seenSymbols.size,
      uniqueIsins: seenIsins.size,
      bySeries,
      byIndustry: Object.fromEntries(
        Object.entries(byIndustry).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      ),
    },
    nonEqSecurities,
    rebalancingNotes: [
      "NIFTY 500 undergoes semi-annual periodic reconstitution effective on the last working day of March and September (latest scheduled reconstitution: 2026-09-30, 27 additions and 27 exclusions), with corporate-action adjustments reflected continuously through 2026-12-23.",
      "Embassy Office Parks REIT (EMBASSY, series RR), Brookfield India Real Estate Trust (BIRET, series RR), and Bagmane Prime Office REIT (BAGMANE, series RR) are active NIFTY 500 constituents alongside Sterlite Technologies Ltd. (STLTECH, series BE).",
      "Cupid Ltd. (CUPID, ISIN INE509F01029) is an active NIFTY 500 constituent in the 2026-12-23 snapshot (scheduled for NSE F&O entry effective 2026-12-30).",
      "Bosch Ltd. (BOSCHLTD) transitioned from pre-split ISIN INE323A01026 to INE323A01034 on 2026-12-23 following its 1:5 face-value split and 3:1 bonus issue.",
      "Recent demergers represented as distinct listed entities in the 2026-12-23 roster: Tata Motors (TMCV + TMPV), Siemens Energy India (ENRIN + SIEMENS), and Vedanta (VEDL + VAML + VISL + VOGL + VEDPOWER).",
    ],
    reconciliationAgainstPreviousDataset: {
      previousDatasetPath: "packages/ontology/data/launch-dataset.json",
      previousCompaniesCount: launch.companies.length,
      matchedInOfficialRoster: matchedInLaunch,
      missingFromPreviousDataset: issuers.length - matchedInLaunch,
      removedFromOfficialRoster: removedFromRoster,
      isinMismatches,
    },
    knownOutsideUniverse: KNOWN_OUTSIDE_UNIVERSE.map((ext) => ({
      ...ext,
      checkedAgainstSnapshotDate: ROSTER_META.effectiveDate,
    })),
    issuers,
  };

  // Enforce neutrality lexicon guard across the entire generated roster JSON
  const lint = lintObjectNeutrality(rosterPayload, "nifty500-roster.json");
  if (!lint.ok) {
    throw new Error(
      `Lexicon neutrality violation in nifty500-roster.json:\n${JSON.stringify(lint.violations, null, 2)}`
    );
  }

  fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(rosterPayload, null, 2)}\n`, "utf8");
  console.log(
    `[build-nifty500-roster] Wrote ${OUTPUT_JSON_PATH}: ${issuers.length} issuers ` +
      `(EQ=${bySeries.EQ || 0}, RR=${bySeries.RR || 0}, BE=${bySeries.BE || 0}), ` +
      `SHA-256=${sha256}, knownOutsideUniverse=${KNOWN_OUTSIDE_UNIVERSE.length}, lexicon=0 violations.`
  );
}

main();
