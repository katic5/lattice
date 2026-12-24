#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Lattice — Phase A: Idempotent Labels, Milestones & 25 Issues Seeder
# Requires ONLY existing `repo` OAuth scope (never hangs on missing `project`!)
# Verified for: macOS Bash 3.2.57, BSD date, jq 1.7.1, gh 2.108.0
# Usage:
#   START_DATE=2026-12-24 bash scripts/seed-github.sh
# ==============================================================================

FULL_REPO="${LATTICE_REPO:-katic5/lattice}"
START_DATE="${START_DATE:-$(date -u +%Y-%m-%d)}"

add_days() {
  date -u -j -v+"$1"d -f "%Y-%m-%d" "$START_DATE" +"%Y-%m-%d"
}

echo "▶ [1/4] Verifying repository ${FULL_REPO}..."
command -v gh >/dev/null || { echo "ERROR: gh CLI not found"; exit 1; }
command -v jq >/dev/null || { echo "ERROR: jq not found"; exit 1; }
gh repo view "$FULL_REPO" >/dev/null || { echo "ERROR: Repo ${FULL_REPO} does not exist yet"; exit 1; }

# ------------------------------------------------------------------------------
echo "▶ [2/4] Seeding 15 GitHub Labels (idempotent via --force)..."
create_label() {
  gh label create "$1" --repo "$FULL_REPO" --color "$2" --description "$3" --force >/dev/null
}

# Area
create_label "area:ontology"       "7057FF" "6-axis economic ontology, 16 theme archetypes, 30 NIFTY 500 themes & value-chain graph"
create_label "area:data-pipeline"  "0E8A16" "Local BSE/NSE filings, CRISIL/ICRA, pypdfium2/Docling/Arelle, quote anchoring & NSE MCP EOD"
create_label "area:classification" "D93F0B" "3-axis classification engine, epoch divestiture breaks, anti-inversion gates & max-2 citations"
create_label "area:ux-pwa"         "1D76DB" "Stage 1 Light-First Mobile PWA (apps/web), Home, Search, Variable Cards, Citation Drawer & Trails"
create_label "area:assets"         "FBCA04" "Light-first editorial theme artwork, warm-paper palette tokens, WCAG AAA/AA contrast & WebP/AVIF"
create_label "area:infra"          "5319E7" "Native npm workspaces, local SQLite 3.54, GitHub CI, neutrality linter & zero-cost deployment"

# Priority
create_label "priority:P0-critical" "B60205" "Credibility invariant (ABB divestiture gate), SEBI/MCP compliance, or milestone blocker"
create_label "priority:P1-high"     "D93F0B" "Core milestone deliverable on the critical path"
create_label "priority:P2-medium"   "FBCA04" "Important enhancement or secondary deliverable"
create_label "priority:P3-low"      "C5DEF5" "Polish or post-Beta commercial-readiness preparation"

# Type
create_label "type:epic"       "3E4B9E" "Multi-issue milestone umbrella tracking an end-to-end capability"
create_label "type:feature"    "0075CA" "Core engineering implementation or user-facing PWA capability"
create_label "type:research"   "D4C5F9" "Forensic corporate-action audit, NSE MCP protocol check, or editorial design study"
create_label "type:eval"       "006B75" "Human-reviewed disclosure verification, empirical hypothesis testing & forensic regression tests"
create_label "type:compliance" "E99695" "SEBI non-advisory boundary, Neutrality Lexicon Guard, NSE MCP ToS & commercial license swap"

echo "  ✓ 15 labels synced."

# ------------------------------------------------------------------------------
echo "▶ [3/4] Creating Milestones M0–M4 (idempotent)..."
EXISTING_MILESTONES="$(gh api "repos/${FULL_REPO}/milestones?state=all" --jq '.[].title')"

ensure_milestone() {
  local title="$1" desc="$2" due_days="$3"
  if grep -Fxq "$title" <<< "$EXISTING_MILESTONES"; then
    echo "  ✓ Milestone exists: $title"
  else
    local due_iso
    due_iso="$(add_days "$due_days")T23:59:59Z"
    gh api "repos/${FULL_REPO}/milestones" -X POST \
      -f title="$title" \
      -f description="$desc" \
      -f due_on="$due_iso" >/dev/null
    echo "  + Created milestone: $title (due ${due_iso%T*})"
  fi
}

M0="M0: Repo, 3-Axis Core & ABB Test"
M1="M1: Local Filings & Review Set"
M2="M2: Empirical 3-Axis Validation"
M3="M3: Stage 1 Light-First PWA MVP"
M4="M4: NIFTY 500 Scale & Personal Beta"

ensure_milestone "$M0" "Week 1: Private repo, native npm + Python 3.9 foundation, light-first tokens, 3-axis engine, Canonical ABB Mar 2026 test & replaceable NSE MCP adapter." 7
ensure_milestone "$M1" "Weeks 2-3: \$0/mo local BSE/NSE Single Filing + CRISIL/ICRA ingestion, pypdfium2/Docling/Arelle parser, verbatim anchoring & 50-stock human-reviewed set." 21
ensure_milestone "$M2" "Weeks 4-6: Empirical validation of 3-axis hypotheses on real disclosures, non-padding max-2 citations, Transition Watch, Macro/Commodity & Financial DNA." 42
ensure_milestone "$M3" "Weeks 7-10: Stage 1 Light-First Mobile PWA MVP (apps/web) with 15 variable-membership NSE 500 theme cards, quiet secondary INR prices & vertical trails." 70
ensure_milestone "$M4" "Weeks 11-14: Full NIFTY 500 (500 companies x 30 themes, 16 archetypes), automated daily NSE MCP EOD + Reg-30 corporate-action sync & Personal Beta." 98

# ------------------------------------------------------------------------------
echo "▶ [4/4] Seeding 25 Backlog Issues with --parent & --blocked-by links (idempotent)..."
ISSUE_MAP_FILE="$(mktemp)"
trap 'rm -f "$ISSUE_MAP_FILE"' EXIT

get_issue_num() {
  awk -F'\t' -v k="$1" '$1 == k { print $2; exit }' "$ISSUE_MAP_FILE"
}

EXISTING_ISSUES_JSON="$(gh issue list --repo "$FULL_REPO" --state all --limit 200 --json number,title,url)"

seed_issue() {
  local key="$1" title="$2" milestone="$3" labels="$4" parent_key="$5" blocked_keys="$6" raw_body="$7"
  local body url num
  body="$(printf '%b' "$raw_body")"

  url="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .url' <<< "$EXISTING_ISSUES_JSON" | head -n 1)"
  num="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .number' <<< "$EXISTING_ISSUES_JSON" | head -n 1)"

  if [[ -z "$url" ]]; then
    local extra_args=()
    if [[ -n "$parent_key" ]]; then
      local pnum
      pnum="$(get_issue_num "$parent_key")"
      [[ -n "$pnum" ]] && extra_args+=(--parent "$pnum")
    fi
    if [[ -n "$blocked_keys" ]]; then
      local blocked_csv="" bnum bk
      IFS=',' read -ra bkeys <<< "$blocked_keys"
      for bk in "${bkeys[@]}"; do
        bnum="$(get_issue_num "$bk")"
        if [[ -n "$bnum" ]]; then
          blocked_csv="${blocked_csv:+${blocked_csv},}${bnum}"
        fi
      done
      [[ -n "$blocked_csv" ]] && extra_args+=(--blocked-by "$blocked_csv")
    fi

    url="$(gh issue create --repo "$FULL_REPO" \
      --title "$title" \
      --milestone "$milestone" \
      --label "$labels" \
      --body "$body" \
      ${extra_args[@]+"${extra_args[@]}"})"
    num="${url##*/}"
    echo "  + Created #${num} (${key}): ${title}"
  else
    echo "  ✓ Exists  #${num} (${key}): ${title}"
  fi

  printf '%s\t%s\n' "$key" "$num" >> "$ISSUE_MAP_FILE"
}

# --- M0 Issues ---
seed_issue "I01" "[EPIC] M0: Private Repo, 3-Axis Core Packages, Canonical ABB Test #0 & Replaceable NSE MCP" \
  "$M0" "type:epic,area:infra,priority:P0-critical" "" "" \
  "Milestone M0 umbrella tracking private repo init, light-first editorial tokens, 3-axis contracts & ontology, Python classifier + Canonical ABB March 2026 Divestiture Test, and replaceable Official NSE MCP market-data adapter."

seed_issue "I02" "Initialize private repo katic5/lattice, native npm workspaces, CI workflows & M0 documentation" \
  "$M0" "type:feature,area:infra,priority:P0-critical" "I01" "" \
  "- [ ] Initialize git (main) with native npm workspaces (packages/*, services/market-data, apps/web), .gitignore, CONTRIBUTING.md, issue/PR templates & .github/workflows/ci.yml\n- [ ] Keep apps/web/ as a documented Stage-1 PWA workspace stub (NO website build in M0)\n- [ ] Commit final specs under docs/, 5 light-first wireframes under docs/wireframes/ & 4 light-first theme artworks under assets/themes/, then push to private katic5/lattice"

seed_issue "I03" "Enforce SEBI non-advisory guardrails, executable Neutrality Lexicon Guard & NSE MCP licensing terms" \
  "$M0" "type:compliance,area:infra,priority:P0-critical" "I01" "I02" \
  "- [ ] Author DISCLAIMER.md covering SEBI RA educational boundaries (zero directional trade calls, zero broker affiliate links) & Official NSE MCP Terms of Use (personal non-commercial display only; zero AI/ML training)\n- [ ] Implement executable packages/contracts/src/lexicon-guard.mjs & scripts/check-lexicon.mjs (npm run lint:lexicon) rejecting banned advisory/hype phrases in CI\n- [ ] Verify zero AGPL dependencies across workspaces"

seed_issue "I04" "Build packages/tokens with light-first editorial color palette, 16-archetype pastels & WCAG contrast tests" \
  "$M0" "type:feature,area:assets,priority:P0-critical" "I01" "I02" \
  "- [ ] Implement packages/tokens/src/{colors.css,tokens.mjs,tokens.d.ts} with warm whites, deep ink typography, subtle 16-archetype pastels, calm Transition Watch & quiet secondary price ink\n- [ ] Pass packages/tokens/test/contrast.test.mjs proving >=7:1 AAA primary ink & >=4.5:1 AA pastel badges"

seed_issue "I05" "Build packages/contracts & packages/ontology with 3-axis schema, 16 archetypes & ABB-corrected NIFTY 500 seed" \
  "$M0" "type:feature,area:ontology,priority:P0-critical" "I01" "I02,I03" \
  "- [ ] Implement strict 3-axis contracts (evidenceCertainty, financialMateriality, commercialMaturity), hypothesisTag metadata, variable-length ThemeCard, max-2 Citation & MarketDataProvider port\n- [ ] Author packages/ontology/data/{archetypes.json,themes.json,robotics-verified-seed.json} with ABB India marked EXITED_DIVESTED in Robotics & Sona Comstar's honest 3-axis shift across themes\n- [ ] Pass node --test proving referential integrity, zero banned lexicon strings & variable membership"

seed_issue "I06" "Build Python 3-axis classification engine, Canonical ABB March 2026 Divestiture Test & SQLite 3.54 store" \
  "$M0" "type:feature,area:classification,priority:P0-critical" "I01" "I02,I05" \
  "- [ ] Implement Python 3.9+ stdlib services/classifier/src/{models.py,engine.py,sqlite_store.py} with 3-axis dataclasses, HYPOTHESIS_UNVALIDATED tags, epoch divestiture break, anti-inversion/fellow-sub/RPA/boilerplate gates, non-padding max-2 citations & SQLite 3.54 FTS5/CTE exporter\n- [ ] Pass python3 -m unittest discover -s services/classifier/tests -v incl. Canonical Test Case #0 (test_abb_march_2026.py) & invariants"

seed_issue "I07" "Build replaceable services/market-data with Official NSE MCP Bhavcopy adapter, UDiFF CSV fallback & commercial guard" \
  "$M0" "type:feature,area:data-pipeline,priority:P0-critical" "I01" "I02,I03" \
  "- [ ] Implement MarketDataProvider port, registry, NseMcpBhavcopyAdapter (https://mcp.nseindia.in/bhavcopy/cm/mcp, commercialPermitted: false), NsePublicBhavcopyCsvAdapter, FixtureProvider & CommercialStubAdapter\n- [ ] Enforce hard CommercialLicenseRequiredError under LATTICE_DEPLOYMENT_MODE=commercial & local 1/day EOD cache\n- [ ] Pass services/market-data/test/market-data.test.mjs (node --test)"

# --- M1 Issues ---
seed_issue "I08" "[EPIC] M1: Local BSE/NSE Filing Ingestion, Verbatim Anchoring & 50-Stock Human-Reviewed Set" \
  "$M1" "type:epic,area:data-pipeline,priority:P0-critical" "" "I01" \
  "Milestone M1 umbrella: ingest 50 NSE 500 companies locally at \$0/mo, enforce 100% verbatim quote anchoring, and build an independent human-reviewed disclosure dataset."

seed_issue "I09" "Build local BSE/NSE Single Filing System (Reg 30/31/33/34), BRSR XBRL & CRISIL/ICRA fetchers" \
  "$M1" "type:feature,area:data-pipeline,priority:P0-critical" "I08" "I03,I06" \
  "- [ ] Rate-limited local Python fetchers for BSE/NSE ARs, Q-PPTs, SEBI Reg-30 Concalls & Material Events, Ind-AS/BRSR XBRL, Form AOC-1 & CRISIL/ICRA rationales\n- [ ] Store raw filings locally with SHA-256 dedup & explicit fiscal_period_end_date + event_effective_date in SQLite 3.54\n- [ ] Ingest >=2 primary doc types each for 50 NSE 500 companies spanning all 16 archetypes"

seed_issue "I10" "Implement local pypdfium2/Docling/Arelle parser, 15-class section classifier & verbatim quote/crop anchor" \
  "$M1" "type:feature,area:data-pipeline,priority:P0-critical" "I08" "I09" \
  "- [ ] Parse XBRL (Arelle) & PDFs/PPTs/transcripts (Apache-2.0 pypdfium2 + MIT Docling) locally on Apple Silicon (\$0/mo)\n- [ ] Implement 15-class section_type classifier, Speaker Diarizer, macro-boilerplate detector, subject_is_filing_entity lock & Form AOC-1 extractor\n- [ ] Enforce 100% verbatim substring + numeric lock (<=1.05*consolidated_rev, table_scope) & generate local <150KB WebP page crops"

seed_issue "I11" "Assemble 50-stock NSE 500 Independent Human-Reviewed Disclosure Set & Corporate-Action Regression Suite" \
  "$M1" "type:eval,area:classification,priority:P0-critical" "I08" "I05,I10" \
  "- [ ] Independently review real primary disclosures across 50 NSE 500 companies to establish ground-truth 3-axis labels & gold citations in evals/review-set/\n- [ ] Expand corporate-action regression fixtures beyond ABB Mar 2026 (demergers, early MoUs, fellow-sub boundaries, customer inversions, payable stretching)\n- [ ] Build local per-axis evaluation CLI without collapsing into an opaque composite score"

# --- M2 Issues ---
seed_issue "I12" "[EPIC] M2: Empirical 3-Axis Validation, Non-Padding Max-2 Citations & 16-Archetype Coverage" \
  "$M2" "type:epic,area:classification,priority:P0-critical" "" "I08" \
  "Milestone M2 umbrella: empirically test every HYPOTHESIS_UNVALIDATED rule on real disclosures and complete all 16 theme archetype classifiers."

seed_issue "I13" "Empirically validate & refine 3-axis classification rules & variable roster grouping on 50-stock review set" \
  "$M2" "type:eval,area:classification,priority:P0-critical" "I12" "I06,I11" \
  "- [ ] Test every HYPOTHESIS_UNVALIDATED threshold across Evidence Certainty, Financial Materiality & Commercial Maturity against evals/review-set/; publish honest error analysis & promote validated rules\n- [ ] Add local open-source hybrid retrieval (SQLite FTS5 + local embeddings within 16 GB RAM) & Facet-Aware Fact-Identity dedup\n- [ ] Verify variable-size rosters group cleanly by Commercial Maturity & Financial Materiality while isolating exited_or_divested companies"

seed_issue "I14" "Harden non-padding Max-2 Citation Selector & Single-Citation Atomic Faithfulness Verifier" \
  "$M2" "type:feature,area:classification,priority:P0-critical" "I12" "I10,I13" \
  "- [ ] Non-padding selection of 1-2 distinct verified citations maximizing facet & doc-type complementarity\n- [ ] Enforce Single-Citation Atomic Claim Verification (blocking cross-citation synthesis errors) + lexicon-guard check\n- [ ] Empirically audit Sona Comstar & 15+ multi-theme NSE 500 companies across distinct theme cards"

seed_issue "I15" "Implement Archetype #16 Financial Characteristics classifiers (Negative WC Anti-Distress & Pricing Power)" \
  "$M2" "type:feature,area:classification,priority:P1-high" "I12" "I09,I13" \
  "- [ ] Extract 5Y Ind-AS financials from XBRL into local SQLite (payable_normalized_ocf_to_ebitda, CCC/NWC, MCA Schedule III >180d/MSME overdue, CARO 2020, GM stability, Ind-AS 115 recurring rev)\n- [ ] Implement transparent rules for dna_cash_generative_wc (Negative WC w/ payable-stretching distress filter), dna_disciplined_wc (Positive WC alias) & dna_pricing_power\n- [ ] Validate empirically against real NSE 500 cases in evals/review-set/"

seed_issue "I16" "Implement Archetype #13 Transition Watch (Dual-Citation) & Archetype #4/#11 Ind-AS 107 Macro/Commodity classifiers" \
  "$M2" "type:feature,area:classification,priority:P1-high" "I12" "I03,I13,I14" \
  "- [ ] Implement Archetype #13 (Transition Watch / DISRUPTION_HEADWIND) with mandatory balanced dual citations (Legacy Exposure + Management Pivot) & strict lexicon-guard compliance\n- [ ] Implement Archetypes #4 & #11 using audited Ind-AS 107 Para 40 FX/Rate notes, Sec 134(3)(m) Net Forex & commodity cost disclosures\n- [ ] Validate empirically on real NSE 500 examples in evals/review-set/"

# --- M3 Issues ---
seed_issue "I17" "[EPIC] M3: Stage 1 Light-First Mobile PWA MVP (Home, Search, 15 Variable Theme Cards & Rabbit-Holes)" \
  "$M3" "type:epic,area:ux-pwa,priority:P0-critical" "" "I12" \
  "Milestone M3 umbrella: build Stage 1 light-first editorial mobile PWA (apps/web) on \$0/mo static/hobby hosting with 15 variable-membership NSE 500 theme cards."

seed_issue "I18" "Build local SQLite-to-Static-JSON Snapshot Compiler & typed PWA data layer (\$0/mo serving)" \
  "$M3" "type:feature,area:infra,priority:P0-critical" "I17" "I06,I07,I14" \
  "- [ ] Compile SQLite 3.54 classifications, value-chain edges & secondary daily EOD quotes into compact static JSON/SQLite bundles (<15KB gz/card) for \$0/mo hosting\n- [ ] Decouple filing intelligence snapshots from daily INR EOD quote overlays (quotes-eod.json) with NSE MCP personal-use attribution\n- [ ] Contract-test all compiled JSON payloads against packages/contracts"

seed_issue "I19" "Produce & optimize 15 Light-First Editorial Theme Card artworks & local WebP/AVIF pipeline" \
  "$M3" "type:feature,area:assets,priority:P1-high" "I17" "I04,I05" \
  "- [ ] Produce cohesive light-first editorial artwork for initial 15 NSE 500 themes (natural daylight/warm-paper aesthetic, zero cliches, zero baked-in text)\n- [ ] Local Sharp/WebP pipeline generating <60KB responsive AVIF/WebP variants + placeholder manifest & automated WCAG contrast checks"

seed_issue "I20" "Build Stage 1 PWA Home ('Economy Atlas'), 16-Archetype Sheet, 15 Variable Theme Cards & Max-2 Citation Drawer" \
  "$M3" "type:feature,area:ux-pwa,priority:P0-critical" "I17" "I04,I18,I19" \
  "- [ ] Light-first Home ('Economy Atlas') with [ All | Large | Mid | Small ] filter, All 16 Archetype sheet, framed Theme Cards, Continue Your Trail & calm 3-tab dock (Atlas / Search / Trails)\n- [ ] Variable-membership Theme Cards grouped by Commercial Maturity & Financial Materiality (+ calm Transition Watch & collapsed Exited/Divested audit note) with quiet secondary INR price/day% & zero candlestick charts\n- [ ] Full-width Inline Citation Drawer with 3-axis pills, strictly <=2 verified citations (cropped WebP modal + BSE/NSE #page=N link) & Bridge Theme links"

seed_issue "I21" "Build Smart Search (WC Clarity), Vertical Value-Chain Flow Ladder, Reversible Trails & Company Profile" \
  "$M3" "type:feature,area:ux-pwa,priority:P1-high" "I17" "I18,I20" \
  "- [ ] Local Smart Search with 16-archetype curiosity prompts & multi-lens tag intersection (incl. Working Capital Disciplined vs Negative WC explainer)\n- [ ] Vertical Causal Value-Chain Flow Ladder ('Follow the Thread') with physical economic verbs, reversible Breadcrumb Trail, saved trails & Company Economic Profile\n- [ ] Pass 390x844 mobile E2E & Lighthouse Accessibility >=95 checks"

# --- M4 Issues ---
seed_issue "I22" "[EPIC] M4: Full NIFTY 500 Coverage (500 Stocks × 30 Themes), Local Delta Sync & Personal Beta" \
  "$M4" "type:epic,area:infra,priority:P1-high" "" "I17" \
  "Milestone M4 umbrella: cover all 500 NIFTY 500 companies across 30 themes (16 archetypes), automate daily NSE MCP EOD & Reg-30 corporate-action delta sync, and launch Personal Beta at \$0/mo."

seed_issue "I23" "Scale local ingestion, 3-axis classification & remaining 15 light-first artworks to all 500 NIFTY 500 stocks × 30 themes" \
  "$M4" "type:feature,area:data-pipeline,priority:P1-high" "I22" "I13,I16,I19" \
  "- [ ] Run incremental local batch ingestion & 3-axis classification across all 500 NIFTY 500 companies & 30 Launch Themes into SQLite 3.54 + static PWA snapshots (\$0/mo)\n- [ ] Produce remaining 15 light-first theme artworks (16..30) passing WCAG & <60KB gates\n- [ ] Verify variable rosters across all 30 themes have zero broken citations & zero banned vocabulary"

seed_issue "I24" "Automate daily NSE MCP EOD quote sync & BSE/NSE Reg-30 divestiture/demerger delta monitor" \
  "$M4" "type:feature,area:data-pipeline,priority:P1-high" "I22" "I07,I23" \
  "- [ ] Scheduled post-close job (after 18:30 IST) syncing 500 NIFTY 500 secondary EOD quotes in 10 batched get_bulk_quote calls via Official NSE MCP (UDiFF CSV fallback + get_corporate_actions split guard)\n- [ ] Enforce CI boundary ensuring NSE MCP data is never read by services/classifier (no-AI-training compliance)\n- [ ] Daily BSE/NSE Reg-30 corporate-action watcher triggering immediate epoch-aware reclassification on divestitures/demergers"

seed_issue "I25" "Run stratified NIFTY 500 empirical audit, add citation-flag workflow, launch Personal Beta & document Commercial Swap Gate" \
  "$M4" "type:eval,area:infra,priority:P1-high" "I22" "I21,I24" \
  "- [ ] Stratified human disclosure review across all 16 archetypes in 500-stock universe; publish honest per-axis error report & known limitations\n- [ ] Add 'Flag Citation / Report Corporate Action' link creating structured GitHub Issues (forensic-case.yml)\n- [ ] Launch Personal Beta on \$0/mo static hosting & finalize docs/compliance/commercial-launch-checklist.md (NSE commercial data license swap + SEBI RA review)"

echo "▶ Phase A complete! Summary:"
echo "  • Repo:       https://github.com/${FULL_REPO}"
echo "  • Labels:     $(gh label list --repo "$FULL_REPO" --limit 100 --json name --jq 'length')"
echo "  • Milestones: $(gh api "repos/${FULL_REPO}/milestones?state=all" --jq 'length')"
echo "  • Issues:     $(gh issue list --repo "$FULL_REPO" --state all --limit 100 --json number --jq 'length')"
echo "  • Optional Phase B (Project v2): run 'gh auth refresh -h github.com -s project && bash scripts/setup-project-v2.sh'"
