# Contributing to Lattice

Lattice is built as a calm, citation-first, personal research atlas for understanding corporate relationships across NSE 500 businesses. Every contribution—code, taxonomy, pipeline, or UX—must preserve editorial neutrality, primary-source verifiability, and `$0/mo` local simplicity.

## Core Engineering & Editorial Principles

1. **Zero Paid Infrastructure (Stage 1 Personal Stack):**
   - Target native `npm` workspaces, Node.js (`>=22`), Python 3 (`>=3.9` compatible), and local SQLite 3 (FTS5, JSON, recursive CTEs).
   - Do not introduce mandatory paid databases, hosted SaaS queues, paid GPU clusters, or paid data feeds into Stage 1.
   - Keep external market-data access behind the replaceable `MarketDataProvider` port.
2. **Three-Axis Transparency (No Single Composite Score):**
   - Maintain strict separation between **Evidence Certainty**, **Financial Materiality**, and **Commercial Maturity**.
   - Never collapse the three dimensions into a single composite score or display unsubstantiated decimal precision.
   - Document any rubric rule or threshold explicitly as an unvalidated working hypothesis until empirically tested against real disclosures.
3. **Neutral Editorial Lexicon:**
   - Keep all copy, labels, documentation, and identifiers free of advisory, promotional, or recommendation-implied language.
   - Run `npm run lint:lexicon` to verify lexicon compliance before committing.
4. **Evidence-Driven Variable Membership:**
   - Themes contain only the companies supported by verifiable disclosures—whether 3 businesses or 20+. Never impose arbitrary fixed-count list caps.
5. **Corporate-Action & Divestiture Hygiene:**
   - Any divestiture, spin-off, demerger, or discontinued operation affecting thematic participation must be modeled with dated primary citations and explicit lifecycle transitions so exited businesses never remain listed as active leaders.
6. **Curiosity & Comprehension First:**
   - Lead with business relationships, value-chain context, and verifiable primary citations. Keep market prices and daily percentage changes visually secondary.
7. **Stage 1 Scope Discipline:**
   - Stage 1 focuses exclusively on the light-first, mobile-first PWA (`apps/web`) and local data/classification foundations.

## Local Verification

Run the full workspace verification suite from the repository root before opening a pull request:

```bash
npm test
```

Individual checks:

```bash
npm run test:js        # Node workspace tests
npm run test:py        # Python classifier unit tests
npm run lint:lexicon   # Neutral editorial lexicon verification
```

## Reporting Disclosure or Classification Corrections

If you spot a stale corporate action, a divested business still tagged as active, or a misattributed citation, please open a **Disclosure / Classification Correction** issue with the primary filing reference and date.
