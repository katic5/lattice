#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Lattice — Phase B: Idempotent GitHub Projects v2 Board, Fields & Issue Sync
# Prerequisite (one-time interactive grant):
#   gh auth refresh -h github.com -s project
# Usage:
#   START_DATE=2026-12-24 bash scripts/setup-project-v2.sh
# ==============================================================================

FULL_REPO="${LATTICE_REPO:-katic5/lattice}"
PROJECT_TITLE="Lattice — Personal NSE 500 Roadmap"
START_DATE="${START_DATE:-$(date -u +%Y-%m-%d)}"

add_days() {
  date -u -j -v+"$1"d -f "%Y-%m-%d" "$START_DATE" +"%Y-%m-%d"
}

AUTH_OUT="$(gh auth status 2>&1 || true)"
if ! grep -q "project" <<< "$AUTH_OUT"; then
  echo "ERROR: gh token lacks 'project' scope. Run once interactively:"
  echo "  gh auth refresh -h github.com -s project"
  exit 1
fi

echo "▶ [1/3] Creating or locating Project v2 '${PROJECT_TITLE}'..."
PROJECT_NUM="$(gh project list --owner "@me" --format json --jq ".projects[] | select(.title == \"${PROJECT_TITLE}\") | .number" | head -n 1 || true)"
if [[ -z "$PROJECT_NUM" ]]; then
  PROJECT_NUM="$(gh project create --owner "@me" --title "$PROJECT_TITLE" --format json --jq '.number')"
  echo "  + Created Project v2 #${PROJECT_NUM}"
else
  echo "  ✓ Project v2 #${PROJECT_NUM} already exists"
fi

gh project link "$PROJECT_NUM" --owner "@me" --repo "$FULL_REPO" >/dev/null 2>&1 || true

echo "▶ [2/3] Ensuring 6 custom Project v2 fields (preserving built-in Status & Milestone)..."
EXISTING_FIELDS="$(gh project field-list "$PROJECT_NUM" --owner "@me" --format json --jq '.fields[].name')"

ensure_field() {
  local name="$1" dtype="$2" opts="${3:-}"
  if grep -Fxq "$name" <<< "$EXISTING_FIELDS"; then
    echo "  ✓ Field exists: $name"
  else
    if [[ "$dtype" == "SINGLE_SELECT" ]]; then
      gh project field-create "$PROJECT_NUM" --owner "@me" \
        --name "$name" --data-type "SINGLE_SELECT" --single-select-options "$opts" >/dev/null
    else
      gh project field-create "$PROJECT_NUM" --owner "@me" \
        --name "$name" --data-type "$dtype" >/dev/null
    fi
    echo "  + Created field: $name ($dtype)"
  fi
}

ensure_field "Workstream"        "SINGLE_SELECT" "Ontology & Research,Data & Filings,3-Axis Classifier,Market Data (MCP),Light-First PWA,Visual Assets,Infra & Compliance"
ensure_field "Validation Status" "SINGLE_SELECT" "Hypothesis,Empirically Tested,Forensic Verified,N/A"
ensure_field "Effort"            "SINGLE_SELECT" "XS (<=0.5d),S (1-2d),M (3-5d),L (1-2w),XL (2w+)"
ensure_field "Priority"          "SINGLE_SELECT" "P0-Critical,P1-High,P2-Medium,P3-Low"
ensure_field "Start Date"        "DATE"
ensure_field "Target Date"       "DATE"

echo "▶ [3/3] Attaching & populating all seeded issues from ${FULL_REPO}..."
ISSUES_JSON="$(gh issue list --repo "$FULL_REPO" --state all --limit 200 --json url,title)"

sync_item() {
  local title="$1" workstream="$2" validation="$3" effort="$4" priority="$5" start_off="$6" end_off="$7"
  local url
  url="$(jq -r --arg t "$title" '.[] | select(.title == $t) | .url' <<< "$ISSUES_JSON" | head -n 1)"
  [[ -z "$url" ]] && { echo "  ! Skipped (issue not found): $title"; return 0; }

  gh project item-add "$PROJECT_NUM" --owner "@me" --url "$url" >/dev/null 2>&1 || true
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Workstream"        --value "$workstream" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Validation Status" --value "$validation" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Effort"            --value "$effort" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Priority"          --value "$priority" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Start Date"        --date "$(add_days "$start_off")" >/dev/null
  gh project item-edit "$PROJECT_NUM" --owner "@me" --url "$url" --field "Target Date"       --date "$(add_days "$end_off")" >/dev/null
  echo "  ✓ Synced: $title"
}

sync_item "[EPIC] M0: Private Repo, 3-Axis Core Packages, Canonical ABB Test #0 & Replaceable NSE MCP" "Infra & Compliance" "Forensic Verified" "M (3-5d)" "P0-Critical" 0 7
sync_item "Initialize private repo katic5/lattice, native npm workspaces, CI workflows & M0 documentation" "Infra & Compliance" "N/A" "S (1-2d)" "P0-Critical" 0 2
sync_item "Enforce SEBI non-advisory guardrails, executable Neutrality Lexicon Guard & NSE MCP licensing terms" "Infra & Compliance" "Forensic Verified" "S (1-2d)" "P0-Critical" 1 3
sync_item "Build packages/tokens with light-first editorial color palette, 16-archetype pastels & WCAG contrast tests" "Visual Assets" "Forensic Verified" "S (1-2d)" "P0-Critical" 1 4
sync_item "Build packages/contracts & packages/ontology with 3-axis schema, 16 archetypes & ABB-corrected NIFTY 500 seed" "Ontology & Research" "Forensic Verified" "M (3-5d)" "P0-Critical" 1 6
sync_item "Build Python 3-axis classification engine, Canonical ABB March 2026 Divestiture Test & SQLite 3.54 store" "3-Axis Classifier" "Forensic Verified" "M (3-5d)" "P0-Critical" 2 7
sync_item "Build replaceable services/market-data with Official NSE MCP Bhavcopy adapter, UDiFF CSV fallback & commercial guard" "Market Data (MCP)" "Forensic Verified" "M (3-5d)" "P0-Critical" 2 7
sync_item "[EPIC] M1: Local BSE/NSE Filing Ingestion, Verbatim Anchoring & 50-Stock Human-Reviewed Set" "Data & Filings" "Hypothesis" "L (1-2w)" "P0-Critical" 8 21
sync_item "Build local BSE/NSE Single Filing System (Reg 30/31/33/34), BRSR XBRL & CRISIL/ICRA fetchers" "Data & Filings" "N/A" "L (1-2w)" "P0-Critical" 8 15
sync_item "Implement local pypdfium2/Docling/Arelle parser, 15-class section classifier & verbatim quote/crop anchor" "Data & Filings" "Hypothesis" "L (1-2w)" "P0-Critical" 10 19
sync_item "Assemble 50-stock NSE 500 Independent Human-Reviewed Disclosure Set & Corporate-Action Regression Suite" "3-Axis Classifier" "Forensic Verified" "L (1-2w)" "P0-Critical" 12 21
sync_item "[EPIC] M2: Empirical 3-Axis Validation, Non-Padding Max-2 Citations & 16-Archetype Coverage" "3-Axis Classifier" "Hypothesis" "XL (2w+)" "P0-Critical" 22 42
sync_item "Empirically validate & refine 3-axis classification rules & variable roster grouping on 50-stock review set" "3-Axis Classifier" "Hypothesis" "L (1-2w)" "P0-Critical" 22 33
sync_item "Harden non-padding Max-2 Citation Selector & Single-Citation Atomic Faithfulness Verifier" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P0-Critical" 32 42
sync_item "Implement Archetype #16 Financial Characteristics classifiers (Negative WC Anti-Distress & Pricing Power)" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P1-High" 26 37
sync_item "Implement Archetype #13 Transition Watch (Dual-Citation) & Archetype #4/#11 Ind-AS 107 Macro/Commodity classifiers" "3-Axis Classifier" "Hypothesis" "M (3-5d)" "P1-High" 29 40
sync_item "[EPIC] M3: Stage 1 Light-First Mobile PWA MVP (Home, Search, 15 Variable Theme Cards & Rabbit-Holes)" "Light-First PWA" "N/A" "XL (2w+)" "P0-Critical" 43 70
sync_item "Build local SQLite-to-Static-JSON Snapshot Compiler & typed PWA data layer (\$0/mo serving)" "Infra & Compliance" "N/A" "M (3-5d)" "P0-Critical" 43 51
sync_item "Produce & optimize 15 Light-First Editorial Theme Card artworks & local WebP/AVIF pipeline" "Visual Assets" "N/A" "M (3-5d)" "P1-High" 43 51
sync_item "Build Stage 1 PWA Home ('Economy Atlas'), 16-Archetype Sheet, 15 Variable Theme Cards & Max-2 Citation Drawer" "Light-First PWA" "N/A" "L (1-2w)" "P0-Critical" 50 63
sync_item "Build Smart Search (WC Clarity), Vertical Value-Chain Flow Ladder, Reversible Trails & Company Profile" "Light-First PWA" "N/A" "L (1-2w)" "P1-High" 58 70
sync_item "[EPIC] M4: Full NIFTY 500 Coverage (500 Stocks × 30 Themes), Local Delta Sync & Personal Beta" "Infra & Compliance" "Hypothesis" "XL (2w+)" "P1-High" 71 98
sync_item "Scale local ingestion, 3-axis classification & remaining 15 light-first artworks to all 500 NIFTY 500 stocks × 30 themes" "Data & Filings" "Hypothesis" "XL (2w+)" "P1-High" 71 86
sync_item "Automate daily NSE MCP EOD quote sync & BSE/NSE Reg-30 divestiture/demerger delta monitor" "Market Data (MCP)" "N/A" "M (3-5d)" "P1-High" 80 91
sync_item "Run stratified NIFTY 500 empirical audit, add citation-flag workflow, launch Personal Beta & document Commercial Swap Gate" "Infra & Compliance" "Forensic Verified" "M (3-5d)" "P1-High" 88 98

echo "▶ Phase B complete! Open board: $(gh project view "$PROJECT_NUM" --owner "@me" --format json --jq '.url')"
