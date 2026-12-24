# Lattice Web — Stage 1 Light-First Mobile-First Editorial PWA

A calm, offline-capable Progressive Web App for exploring India's **NSE 500** economy through primary corporate disclosures, **3 orthogonal classification dimensions** (*Evidence Certainty*, *Financial Materiality*, and *Commercial Maturity*), variable evidence-driven theme membership, and physical value-chain connections.

## Visual & Editorial System

- **Palette:** `@lattice/tokens` (*Alabaster & Mineral Atelier* — Warm Alabaster `#F7F4EE`, Soft Ivory `#FDFCF9`, Soft Linen `#F0EBE1`, Deep Sumi `#1C1F24`, Deep Prussian Indigo `#1E4466`, and 6 mineral/botanical pastel families across all 16 Theme Archetypes).
- **Typography:** `Newsreader` (optical editorial serif) + `Inter` (`tabular-nums`, `13px` readable body floor).
- **Secondary Market Quotes:** End-of-day INR closing prices and muted botanical sage / terracotta moves sourced from a replaceable local `MarketDataProvider` snapshot (`/data/quotes-latest.json`), plus a 1-tap **Quiet Prices** monochrome switch. Zero price charts or intraday alerts anywhere.
- **Responsive Shell:** Native thumb-ergonomic `Atlas · Search · Trails` frosted bottom capsule dock on mobile (`< 1080px`) and an airy two-column Editorial Reading Desk with sticky live Exploration Trail rail on desktop (`>= 1080px`).

## Local Development (`$0/mo`, Zero Paid Infrastructure)

Run from the repository root (`/Users/katic/Documents/Projects/Lattice`):

```bash
# 1. Start the local dev server (http://localhost:5173)
npm run dev --workspace=apps/web

# 2. Typecheck & build production static PWA bundle
npm run build --workspace=apps/web

# 3. Preview production build locally (http://localhost:4173)
npm run preview --workspace=apps/web
```

## Static Data Inputs (`apps/web/public/data/`)

- `atlas-snapshot.json` — Generated locally by `services/classifier/scripts/build_pwa_snapshot.py` from verified NSE 500 primary disclosure datasets.
- `quotes-latest.json` — Synced locally by `services/market-data/scripts/sync-eod.mjs` via the replaceable Official NSE Bhavcopy MCP adapter in personal non-commercial mode (`LATTICE_DEPLOYMENT_MODE=personal`).

## Non-Advisory Notice

Lattice is an independent, non-commercial personal research atlas compiled from public BSE/NSE corporate filings. It is not SEBI-registered investment advice or a research recommendation.
