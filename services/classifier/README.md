# Lattice 3-Axis Classification Engine (`services/classifier`)

Local-first, zero-paid-infrastructure Python 3.9+ stdlib classification engine and SQLite 3.54 snapshot exporter for Lattice's NIFTY 500 thematic research atlas.

## Core Design Principles

1. **Strictly 3 Separate Transparent Axes (Zero Single Opaque Score):**
   - `EvidenceCertainty`: `AUDITED_STATUTORY` | `FILING_DISCLOSED` | `EARLY_DISCLOSURE` | `EXITED_DIVESTED` | `INSUFFICIENT_OR_EXCLUDED`
   - `FinancialMateriality`: `PRIMARY` (`>25%`) | `MEANINGFUL` (`5-25%`) | `MINOR` (`<5%`) | `UNDISCLOSED_BELOW_THRESHOLD` (`<10% Ind-AS`) | `NONE_OR_EXITED`
   - `CommercialMaturity`: `AT_SCALE` | `SCALING_ORDER_BOOK` | `PILOT_MOU_RD` | `DIVESTED_WINDING_DOWN`
2. **Epistemic Humility (`HypothesisMetadata`):** Every Layer-1 working threshold (`>25%`, `5-25%`, `<1%`, `1.05x` unit cap, `IDF >= 0.30`, working-capital ratios) carries `status="HYPOTHESIS_UNVALIDATED"` and `needs_empirical_validation=True` until validated against independently reviewed real NSE 500 disclosures.
3. **Variable Evidence-Driven Membership:** `VariableThemeRoster` enforces zero fixed-count quotas — narrow themes retain their true small membership without padding, broad themes keep all genuine companies without truncation, and `exited_or_divested` records are separated into an auditable archival trail.
4. **Canonical Forensic Credibility Gate (ABB India March 2026 Divestiture):** Periodic filings anchor to `fiscal_period_end_date` (never `publish_date`), so ABB India's April 9, 2026 CY25 Integrated Annual Report (`fiscal_period_end_date = 2025-12-31`) cannot resurrect its Robotics division divested on March 1, 2026 (`₹1,568.20 Cr` BTA slump sale + Q1 CY26 Ind-AS 105 `₹1,658.48 Cr` profit), while ABB India's retained continuing segments remain active in Electrification, Motion, Process Automation, and MV/LV Grid themes.
5. **NSE MCP Legal Air-Gap:** Per NSE's December 15, 2026 MCP Terms of Use, this package has **zero** dependency on `services/market-data` and stores zero equity price tables in its SQLite schema.

## Module Layout

- `src/models.py`: Frozen dataclasses and canonical enums for the 3 axes, 15-value filing sections, Form AOC-1 entity boundaries, `HypothesisMetadata`, `PrimaryEvidenceSpan`, `ThemeMembership`, and `VariableThemeRoster`.
- `src/lexicon.py`: Neutral editorial lexicon validator rejecting advisory, recommendation, or forced-cap wording.
- `src/engine.py`: Deterministic 3-axis engine (epoch divestiture break, partial sub-unit disposal, entity-boundary & role anti-inversion gates, RPA disambiguator exclusion, Payable-Normalized Core OCF & MCA Schedule III working-capital guard, signed commodity/macro sensitivity, Transition Watch dual citations, non-padding Max-2 citation selector, and atomic single-citation provenance check).
- `src/sqlite_store.py`: Local SQLite 3.54 exporter with FTS5 full-text search and cycle-safe Recursive CTE value-chain traversal.
- `src/fixtures.py`: Verified 2025-2026 NIFTY 500 corporate-action and filing fixtures.
- `tests/test_abb_march_2026.py`: Canonical Test Case #0 regression suite (`abb_march_2026_divestiture` + `SIEMENS`/`ENRIN`/`Innomotics`).
- `tests/test_invariants.py`: System-wide invariant tests across all core axes, gates, archetypes, lexicon checks, and SQLite FTS5/CTE round-trips.

## Running Tests (Zero Pip Installs Required)

From the repository root:

```bash
python3 -m unittest discover -s services/classifier/tests -v
```
