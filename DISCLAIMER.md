# Disclaimer & Usage Notice

## 1. Educational & Personal Research Purpose Only (Non-Advisory Notice)

**Lattice** is an independent, personal-first software project designed to organize publicly available corporate disclosures (annual reports, investor presentations, exchange announcements, corporate-action notices, and XBRL filings) into an inspectable thematic research atlas for NSE 500 companies.

- **Not SEBI Registered:** Neither Lattice nor its author is registered with the Securities and Exchange Board of India (SEBI) as an Investment Adviser (IA) or Research Analyst (RA) under the SEBI (Investment Advisers) Regulations, 2013 or the SEBI (Research Analysts) Regulations, 2014.
- **No Investment Advice:** Nothing displayed, computed, or documented in Lattice constitutes investment advice, a research report, a security recommendation, a valuation opinion, a price target, an offer to transact, or a suitability assessment.
- **Independent Verification Required:** All theme memberships, relationship graphs, and disclosure summaries exist solely to support curiosity, comprehension, and primary-source reading. Users must verify cited primary filings directly and consult a SEBI-registered adviser before making any financial decision.

## 2. Methodological Transparency & Working-Hypothesis Status

Lattice intentionally avoids collapsing heterogeneous company attributes into a single opaque composite score. Instead, disclosures are surfaced across three distinct, inspectable dimensions:

1. **Evidence Certainty** — how clearly primary disclosures confirm participation in a theme.
2. **Financial Materiality** — how significant the thematic activity is relative to the business, where disclosed.
3. **Commercial Maturity** — where the company's thematic capability sits along the operational lifecycle (from early R&D or announced initiatives to scaled commercial revenue or divested/discontinued status).

All initial rubrics, classification rules, and thresholds in this repository are **unvalidated working hypotheses** until empirically evaluated against primary corporate filings and independent human review.

## 3. Corporate-Action & Disclosure Lag

Corporate boundaries change continually through divestitures, demergers, spin-offs, acquisitions, and segment restructurings. Theme memberships reflect point-in-time primary filings and corporate-action records and may lag live corporate events. Always inspect the citation date and lifecycle status attached to each company-theme record.

## 4. Market Data & NSE India MCP Non-Commercial Notice

Stage 1 personal development prioritizes free, locally runnable tooling and free End-of-Day (EOD) market data via a replaceable `MarketDataProvider` port, including an adapter for the official NSE India MCP server (`https://mcp.nseindia.in/bhavcopy/cm/mcp`) where available for personal, non-commercial use.

- **Non-Commercial Scope (NSE Terms of Use, updated 15 Dec 2026):** NSE India restricts NSE MCP data strictly to informational, educational, and personal non-commercial use. It must not be used for real-time trading, investment advice, commercial products, external proxy caching, or redistribution.
- **No AI/ML Training on NSE MCP Data:** Under NSE's Terms of Use, NSE MCP market data must **never** be used to train or fine-tune any AI/ML models or algorithms. Within Lattice, NSE MCP quotes serve strictly as replaceable, secondary display metadata in local personal mode (`LATTICE_DEPLOYMENT_MODE=personal`).
- **Replaceable Data Port:** The market-data integration is isolated behind a clean `MarketDataProvider` interface so that any future public or commercial deployment can replace the adapter with an appropriately licensed commercial market-data feed without modifying core domain or UI logic.
