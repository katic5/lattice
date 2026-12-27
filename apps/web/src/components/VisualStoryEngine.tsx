import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowDown, ArrowRight, ChevronDown, Info, Scale, X } from "lucide-react";
import type {
  CompanyProfile,
  MoneyFlowJourney,
  SuperthemeHotspot,
  ThemeCard,
  VisualStoryCounterforce,
  VisualStoryEdge,
  VisualStoryEngineProps,
  VisualStoryNode,
  VisualStoryParadigm,
  VisualStorySpec,
} from "../data/types";
import {
  isBlender3dAsset,
  isEditorialInkAsset,
  normalizeIndianCurrencyDisplay,
  resolveAssetUrl,
  useLattice,
} from "../data/store";
import { CompanyLogo } from "./CompanyLogo";
import { InteractiveEcosystemDiagram } from "./InteractiveEcosystemDiagram";

export type { VisualStoryEngineProps };

interface ResolvedStoryCompany {
  readonly symbol: string;
  readonly name: string;
  readonly role?: string | null;
}

const STYLE_ID = "lattice-visual-story-engine-v5-css";

const COMPONENT_CSS = `
.lvs-root {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  min-width: 0;
}

.lvs-header {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lvs-plate {
  position: relative;
  background-color: var(--surface-card);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: clip;
}

@media (min-width: 640px) {
  .lvs-plate {
    padding: 22px 24px;
  }
}

.lvs-plate--compact {
  padding: 16px 14px;
}

.lvs-cue-line {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--ink-muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Shared visual node surface — clean white-first plate, editorial #F7F4EE active state */
.lvs-node-btn {
  position: relative;
  min-width: 0;
  min-height: 44px;
  padding: 12px 13px;
  border-radius: var(--radius-md);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 150ms ease, box-shadow 150ms ease, transform 150ms ease;
}

.lvs-node-btn:hover {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--border-strong);
}

.lvs-node-btn[aria-pressed="true"] {
  background-color: var(--surface-editorial-highlight);
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 1px var(--accent-primary);
}

.lvs-node-btn--optional {
  border-style: dashed;
  border-color: var(--pastel-transition-border);
  background-color: var(--surface-editorial-highlight);
}

.lvs-node-btn--optional:hover {
  border-color: var(--pastel-transition-accent);
  background-color: var(--pastel-transition-bg);
}

.lvs-node-btn--optional[aria-pressed="true"] {
  border-style: solid;
  border-color: var(--pastel-transition-accent);
  background-color: var(--pastel-transition-bg);
  box-shadow: 0 0 0 1px var(--pastel-transition-accent);
}

.lvs-node-btn--support {
  background-color: var(--surface-card);
  border-style: dashed;
  border-color: var(--border-strong);
}

.lvs-node-btn--support[aria-pressed="true"] {
  border-style: solid;
  border-color: var(--accent-primary);
  background-color: var(--surface-editorial-highlight);
}

.lvs-node-btn--moderated {
  border-style: dashed;
  border-color: var(--pastel-transition-accent);
  background-color: var(--pastel-transition-subtle);
}

@media (prefers-reduced-motion: no-preference) {
  .lvs-node-btn:hover {
    transform: translateY(-1px);
  }
}

.lvs-node-visual {
  width: 52px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.lvs-node-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
  filter: contrast(1.04);
  user-select: none;
  pointer-events: none;
}

.lvs-node-img--3d {
  mix-blend-mode: normal;
  filter: none;
}

.lvs-node-title {
  font-size: 0.90625rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.28;
  text-wrap: balance;
}

.lvs-node-caption {
  font-size: 0.78rem;
  color: var(--ink-muted);
  line-height: 1.35;
}

.lvs-step-num {
  font-size: 0.72rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  color: var(--accent-primary);
}

/* -------------------------------------------------------------------------
   Paradigm A: Physical Supply Chain
   ------------------------------------------------------------------------- */
.lvs-chain-track {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: stretch;
}

.lvs-chain-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-width: 0;
  flex: 1 1 0;
}

.lvs-chain-node {
  width: 100%;
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.lvs-chain-connector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--accent-primary);
  padding: 2px 0;
}

.lvs-chain-connector--h {
  display: none;
}

.lvs-chain-connector--v {
  display: flex;
}

@media (min-width: 900px) {
  .lvs-chain-track {
    flex-direction: row;
    align-items: stretch;
    gap: 0;
  }

  .lvs-chain-item {
    display: contents;
  }

  .lvs-chain-node {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
    flex-direction: column;
    align-items: center;
    text-align: center;
    justify-content: flex-start;
    padding: 14px 12px;
    gap: 8px;
  }

  .lvs-chain-connector--h {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 30px;
    padding: 0 2px;
  }

  .lvs-chain-connector--v {
    display: none;
  }
}

.lvs-chain-support {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 14px;
  border-top: 1px dashed var(--border-strong);
}

.lvs-chain-support-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}

@media (min-width: 600px) {
  .lvs-chain-support-grid {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
}

/* -------------------------------------------------------------------------
   Paradigm B: Product Decomposition
   ------------------------------------------------------------------------- */
.lvs-decomp-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

@media (min-width: 820px) {
  .lvs-decomp-layout {
    grid-template-columns: minmax(250px, 0.82fr) minmax(0, 1.38fr);
    gap: 18px;
    align-items: stretch;
  }
}

.lvs-decomp-hub {
  position: relative;
  background-color: var(--surface-canvas);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
  padding: 12px;
  aspect-ratio: 16 / 10;
  max-height: 230px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: clip;
}

@media (min-width: 820px) {
  .lvs-decomp-hub {
    aspect-ratio: auto;
    height: 100%;
    min-height: 236px;
    max-height: none;
    padding: 12px 14px;
  }

  .lvs-decomp-hub--pinned {
    aspect-ratio: 4 / 3;
    max-height: 310px;
  }
}

.lvs-decomp-hero {
  width: 100%;
  height: 100%;
  max-height: 286px;
  object-fit: contain;
  mix-blend-mode: multiply;
  filter: contrast(1.04);
  user-select: none;
  pointer-events: none;
}

.lvs-decomp-hero--3d {
  mix-blend-mode: normal;
  filter: none;
}

.lvs-decomp-pin {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.lvs-decomp-pin-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.96);
  border: 1.5px solid var(--accent-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 0 3px rgba(30, 68, 102, 0.14);
}

.lvs-decomp-pin-dot::after {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--accent-primary);
}

.lvs-decomp-pin[aria-pressed="true"] .lvs-decomp-pin-dot {
  background-color: var(--accent-primary);
  box-shadow: 0 0 0 5px rgba(30, 68, 102, 0.22);
}

.lvs-decomp-pin[aria-pressed="true"] .lvs-decomp-pin-dot::after {
  background-color: var(--ink-on-accent);
}

.lvs-decomp-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  align-content: stretch;
}

@media (min-width: 520px) {
  .lvs-decomp-grid:not(.lvs-decomp-grid--single) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    gap: 12px;
  }
}

@media (min-width: 820px) {
  .lvs-decomp-grid {
    height: 100%;
    grid-auto-rows: 1fr;
  }
}

.lvs-decomp-btn {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 68px;
  padding: 14px 16px;
  flex-direction: row;
  align-items: center;
  gap: 12px;
}

.lvs-decomp-title {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--ink-primary);
  line-height: 1.28;
  text-wrap: balance;
}

.lvs-subcomp-rail {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.lvs-subcomp-chip {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-card);
  border: 1px solid var(--border-subtle);
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--ink-secondary);
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}

.lvs-subcomp-chip:hover {
  border-color: var(--border-strong);
  color: var(--ink-primary);
}

.lvs-subcomp-chip[aria-pressed="true"] {
  background-color: var(--accent-primary);
  border-color: var(--accent-primary);
  color: var(--ink-on-accent);
}

/* -------------------------------------------------------------------------
   Paradigm C: Financial Flow (Layered Participant Map)
   ------------------------------------------------------------------------- */
.lvs-legend-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.78rem;
  color: var(--ink-muted);
}

.lvs-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.lvs-fin-spine {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lvs-fin-spine-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1 1 0;
  min-width: 0;
}

.lvs-fin-node {
  width: 100%;
  align-items: center;
  text-align: center;
  justify-content: flex-start;
  padding: 14px 12px;
}

.lvs-fin-edge-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  font-size: 0.75rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.lvs-fin-edge-pill--money {
  background-color: var(--accent-wash);
  border: 1px solid var(--accent-border);
  color: var(--accent-primary);
}

.lvs-fin-edge-pill--ownership {
  background-color: var(--pastel-sage-bg);
  border: 1px solid var(--pastel-sage-border);
  color: var(--pastel-sage-ink);
}

.lvs-fin-edge-pill--support {
  background-color: var(--surface-inset);
  border: 1px dashed var(--border-strong);
  color: var(--ink-secondary);
}

.lvs-fin-edge-pill--optional {
  background-color: var(--pastel-transition-bg);
  border: 1px dashed var(--pastel-transition-border);
  color: var(--pastel-transition-ink);
}

.lvs-fin-arrow--h {
  display: none;
}

.lvs-fin-arrow--v {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

@media (min-width: 920px) {
  .lvs-fin-spine {
    flex-direction: row;
    align-items: stretch;
    gap: 0;
  }

  .lvs-fin-spine-step {
    display: contents;
  }

  .lvs-fin-node {
    flex: 1 1 0;
    width: auto;
    min-width: 0;
  }

  .lvs-fin-arrow--h {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 0 8px;
    flex: 0 0 auto;
    min-width: 60px;
    max-width: 112px;
  }

  .lvs-fin-arrow--h .lvs-fin-edge-pill {
    white-space: normal;
    text-align: center;
    line-height: 1.25;
  }

  .lvs-fin-arrow--v {
    display: none;
  }
}

.lvs-fin-tiers-below {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  padding-top: 12px;
  border-top: 1px dashed var(--border-strong);
}

@media (min-width: 760px) {
  .lvs-fin-tiers-below--split {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: 18px;
  }
}

.lvs-fin-subgrid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
}

@media (min-width: 520px) {
  .lvs-fin-subgrid {
    grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  }
}

/* -------------------------------------------------------------------------
   Paradigm D: Cause and Effect (Economic Transmission Tree)
   ------------------------------------------------------------------------- */
.lvs-cause-tree {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
}

.lvs-cause-trigger-wrap {
  display: flex;
  justify-content: center;
}

.lvs-cause-trigger {
  width: 100%;
  max-width: 420px;
  align-items: center;
  text-align: center;
  background-color: var(--pastel-transition-subtle);
  border-color: var(--pastel-transition-border);
}

.lvs-cause-branches {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

@media (min-width: 720px) {
  .lvs-cause-branches {
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  }
}

.lvs-cause-branch-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-radius: var(--radius-md);
  background-color: var(--surface-secondary);
  border: 1px solid var(--border-subtle);
}

.lvs-effect-pill {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  padding: 1px 8px;
  border-radius: var(--radius-pill);
  font-size: 0.72rem;
  font-weight: 500;
  border: 1px solid transparent;
}

.lvs-effect-pill--tailwind {
  background-color: var(--delta-positive-wash);
  border-color: var(--pastel-sage-border);
  color: var(--delta-positive);
}

.lvs-effect-pill--headwind {
  background-color: var(--delta-negative-wash);
  border-color: var(--pastel-clay-border);
  color: var(--delta-negative);
}

.lvs-effect-pill--mixed,
.lvs-effect-pill--conditional {
  background-color: var(--pastel-transition-bg);
  border-color: var(--pastel-transition-border);
  color: var(--pastel-transition-ink);
}

.lvs-counterforces-bar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
}

.lvs-counterforce-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-canvas);
  border: 1px dashed var(--border-strong);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--ink-secondary);
  transition: background-color 140ms ease, border-color 140ms ease, color 140ms ease;
}

.lvs-counterforce-chip:hover {
  border-color: var(--pastel-transition-accent);
  color: var(--ink-primary);
}

.lvs-counterforce-chip[aria-pressed="true"] {
  background-color: var(--pastel-transition-bg);
  border-style: solid;
  border-color: var(--pastel-transition-accent);
  color: var(--pastel-transition-ink);
}

.lvs-counterforce-note {
  padding: 11px 14px;
  border-radius: var(--radius-sm);
  background-color: var(--pastel-transition-subtle);
  border-left: 2.5px solid var(--pastel-transition-accent);
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--pastel-transition-ink);
  display: flex;
  flex-direction: column;
  gap: 3px;
}

/* -------------------------------------------------------------------------
   Paradigm F: Business Lifecycle Arc
   ------------------------------------------------------------------------- */
.lvs-lifecycle-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

@media (min-width: 720px) {
  .lvs-lifecycle-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1020px) {
  .lvs-lifecycle-grid {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 10px;
  }
}

.lvs-lifecycle-stage {
  align-items: center;
  text-align: center;
  padding: 13px 10px;
  justify-content: space-between;
}

.lvs-value-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  background-color: var(--surface-inset);
  border: 1px solid var(--border-subtle);
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--ink-secondary);
  line-height: 1.3;
}

.lvs-lifecycle-return {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 0.78rem;
  color: var(--ink-muted);
  padding-top: 2px;
}

/* -------------------------------------------------------------------------
   Shared Progressive-Disclosure Detail Folio
   ------------------------------------------------------------------------- */
.lvs-detail-folio {
  background-color: var(--surface-editorial-highlight);
  border: 1px solid var(--border-subtle);
  border-left: 3px solid var(--accent-primary);
  border-radius: var(--radius-md);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.lvs-detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px 18px;
}

@media (min-width: 680px) {
  .lvs-detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.lvs-detail-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.lvs-detail-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ink-muted);
  letter-spacing: 0.015em;
}

.lvs-detail-value {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--ink-primary);
}

.lvs-companies-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
}

@media (min-width: 600px) {
  .lvs-companies-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 960px) {
  .lvs-companies-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.lvs-company-btn {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-height: 52px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background-color: var(--surface-card);
  border: 1px solid var(--border-subtle);
  text-align: left;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.lvs-company-role {
  font-size: 0.8125rem;
  color: var(--ink-secondary);
  line-height: 1.4;
  white-space: normal;
  overflow-wrap: break-word;
}

.lvs-company-btn:hover {
  background-color: var(--surface-hover);
  border-color: var(--border-strong);
}

.lvs-caveat-details {
  border-top: 1px solid var(--border-subtle);
  padding-top: 10px;
}

.lvs-caveat-details > summary {
  list-style: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--ink-muted);
  min-height: 36px;
}

.lvs-caveat-details > summary::-webkit-details-marker {
  display: none;
}

.lvs-caveat-details > summary:hover {
  color: var(--ink-primary);
}

@media (prefers-reduced-motion: reduce) {
  .lvs-node-btn,
  .lvs-subcomp-chip,
  .lvs-counterforce-chip,
  .lvs-company-btn {
    transition: none;
  }
}
`;

function ensureStylesInjected(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = COMPONENT_CSS;
  document.head.appendChild(el);
}

function expandProminentJargon(text: string): string {
  if (!text) return text;
  return text
    .replace(/\bwholesale\s+HFCs\b/g, "wholesale housing lenders")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEBLR\s+loan\s+benchmarks?\b/g, "external-benchmark lending rates")
    .replace(/\bEBLR\s+loans?\b/g, "benchmark-linked loans")
    .replace(/\bEBLR\b/g, "external-benchmark")
    .replace(/\bQAAUM\b/g, "quarterly average assets under management")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bEOP\b/g, "period-end")
    .replace(/\bOB\b/g, "order book");
}

function normalizeRupeeText(text?: string | null): string {
  if (!text) return "";
  return expandProminentJargon(
    normalizeIndianCurrencyDisplay(text.replace(/\bRs\.?\s+(?=\d)/g, "₹"))
  );
}

function formatScenarioHeading(rawTitle: string): string {
  const clean = normalizeRupeeText(rawTitle).trim();
  if (!clean || clean.endsWith("?")) return clean;
  if (/^(what|how|why|when)\b/i.test(clean)) return `${clean}?`;
  const lowered = clean.charAt(0).toLowerCase() + clean.slice(1);
  return `What if ${lowered}?`;
}

function inferIconKey(node: VisualStoryNode): string {
  if (node.iconKey) return node.iconKey.toLowerCase();
  const text = `${node.label} ${node.shortCaption ?? ""}`.toLowerCase();
  if (/bank|mandate|deposit|lender|mortgage|loan/.test(text)) return "bank";
  if (/scheme|mutual|pool|fund/.test(text)) return "fund";
  if (/portfolio|equity|stock|shares/.test(text)) return "portfolio";
  if (/investor|household|family|consumer|home|flat|resident/.test(text)) return "investor";
  if (/asset manager|amc|manage/.test(text)) return "amc";
  if (/registrar|rta|record|folio/.test(text)) return "registrar";
  if (/distribut|advis|platform|intermediary|margin/.test(text)) return "distributor";
  if (/broker|order|route|trade/.test(text)) return "broker";
  if (/exchange|clearing|settlement/.test(text)) return "exchange";
  if (/depository|custody|demat|vault/.test(text)) return "depository";
  if (/battery|cell|storage/.test(text)) return "battery";
  if (/motor|traction|rotor|actuator/.test(text)) return "motor";
  if (/chip|semi|electronic|sensor|control|software|compute|server/.test(text)) return "chip";
  if (/drivetrain|gear|bearing|mechanical|component/.test(text)) return "gear";
  if (/generat|plant|turbine|station/.test(text)) return "generation";
  if (/transformer|switchgear|substation|bushing/.test(text)) return "transformer";
  if (/conductor|cable|copper|electrical metal|crgo|wire/.test(text)) return "conductor";
  if (/distribution|end use|feeder|meter/.test(text)) return "distribution";
  if (/power|grid|transmission|high-voltage|electric/.test(text)) return "grid";
  if (/cool|thermal|hvac|chiller|water/.test(text)) return "cooling";
  if (/raw|material|mine|steel|copper|ore|input/.test(text)) return "raw_material";
  if (/manufactur|assembl|factory|build|construct/.test(text)) return "factory";
  if (/deliver|ship|port|rail|freight|distribut|logistics/.test(text)) return "logistics";
  if (/install|commission|handover/.test(text)) return "install";
  if (/maintain|service|aftercare|spare|amc|recurring/.test(text)) return "maintain";
  if (/replace|upgrade|renew|recycle/.test(text)) return "replace";
  if (/rate|interest|inflation|rupee|macro|demand|credit|afford/.test(text)) return "rate";
  if (/crude|oil|fuel|gas|refin|energy/.test(text)) return "oil";
  return "default";
}

/**
 * Vintage engineering-manual fine pen-and-ink SVG vignettes (#1C1F24 ink + #1E4466 mineral accent).
 * Used cleanly whenever a story node does not carry a bespoke PNG sketch.
 */
function TechnicalInkVignette({ iconKey }: { readonly iconKey: string }) {
  const ink = "#1C1F24";
  const accent = "#1E4466";

  switch (iconKey) {
    case "bank":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M5 13L21 5L37 13H5Z" stroke={ink} strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M9 13V28M17 13V28M25 13V28M33 13V28" stroke={ink} strokeWidth="1.3" />
          <path d="M4 31H38" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M7 28H35" stroke={ink} strokeWidth="1.2" />
          <circle cx="21" cy="9.5" r="1.4" fill={accent} />
        </svg>
      );
    case "fund":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <ellipse cx="21" cy="10" rx="13" ry="4.5" stroke={ink} strokeWidth="1.3" />
          <path d="M8 10V27C8 29.5 13.8 31.5 21 31.5C28.2 31.5 34 29.5 34 27V10" stroke={ink} strokeWidth="1.3" />
          <path d="M8 18.5C8 21 13.8 23 21 23C28.2 23 34 21 34 18.5" stroke={accent} strokeWidth="1.25" strokeDasharray="3 2" />
          <path d="M21 5.5V31.5" stroke={ink} strokeWidth="0.85" strokeOpacity="0.4" />
        </svg>
      );
    case "portfolio":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="24" height="21" rx="2" stroke={ink} strokeWidth="1.3" />
          <path d="M12 10V7H35V26H30" stroke={ink} strokeWidth="1.15" strokeOpacity="0.65" />
          <path d="M10 24L15 19L19 22L26 14" stroke={accent} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26" cy="14" r="1.6" fill={accent} />
        </svg>
      );
    case "investor":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M7 18L21 7L35 18" stroke={ink} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 15.5V31H31V15.5" stroke={ink} strokeWidth="1.3" />
          <rect x="18" y="21" width="6" height="10" stroke={accent} strokeWidth="1.3" />
          <path d="M14 19H16M26 19H28" stroke={ink} strokeWidth="1.2" />
        </svg>
      );
    case "amc":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M21 6V31" stroke={ink} strokeWidth="1.3" />
          <path d="M13 31H29" stroke={ink} strokeWidth="1.35" strokeLinecap="round" />
          <path d="M9 12H33" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M9 12L5.5 21H12.5L9 12Z" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M33 12L29.5 21H36.5L33 12Z" stroke={ink} strokeWidth="1.15" strokeLinejoin="round" />
          <circle cx="21" cy="12" r="2" fill={accent} />
        </svg>
      );
    case "registrar":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="9" y="5" width="24" height="28" rx="1.5" stroke={ink} strokeWidth="1.3" />
          <path d="M14 11H28M14 16H28M14 21H23" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="27" cy="26" r="3.5" stroke={accent} strokeWidth="1.35" />
          <path d="M25.5 26L26.7 27.2L29 24.8" stroke={accent} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "distributor":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="10" cy="19" r="4" stroke={ink} strokeWidth="1.3" />
          <circle cx="32" cy="10" r="3.5" stroke={accent} strokeWidth="1.3" />
          <circle cx="32" cy="28" r="3.5" stroke={ink} strokeWidth="1.3" strokeDasharray="2 1.5" />
          <path d="M14 17.5L28.5 11.5M14 20.5L28.5 26.5" stroke={ink} strokeWidth="1.25" />
        </svg>
      );
    case "broker":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="6" y="8" width="30" height="22" rx="2" stroke={ink} strokeWidth="1.3" />
          <path d="M11 15H22M11 20H18" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
          <path d="M24 22L28 16L31 19" stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 12H36" stroke={ink} strokeWidth="0.9" strokeOpacity="0.45" />
        </svg>
      );
    case "exchange":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="21" cy="19" r="12" stroke={ink} strokeWidth="1.3" />
          <circle cx="21" cy="19" r="8.5" stroke={ink} strokeWidth="0.85" strokeDasharray="2 2" />
          <path d="M21 12V19L26 22" stroke={accent} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="21" cy="19" r="1.5" fill={accent} />
        </svg>
      );
    case "depository":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="7" y="7" width="28" height="24" rx="2" stroke={ink} strokeWidth="1.3" />
          <circle cx="21" cy="19" r="6.5" stroke={accent} strokeWidth="1.35" />
          <path d="M21 12.5V25.5M14.5 19H27.5" stroke={ink} strokeWidth="1.15" />
          <circle cx="21" cy="19" r="2" fill={accent} />
        </svg>
      );
    case "battery":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="6" y="11" width="27" height="16" rx="2" stroke={ink} strokeWidth="1.3" />
          <path d="M33 15.5H36V22.5H33" stroke={ink} strokeWidth="1.3" />
          <path d="M12 14V24M17 14V24M22 14V24" stroke={accent} strokeWidth="1.4" />
          <path d="M27 16V22M24 19H30" stroke={ink} strokeWidth="1.15" />
        </svg>
      );
    case "motor":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="21" cy="19" r="12" stroke={ink} strokeWidth="1.3" />
          <circle cx="21" cy="19" r="6" stroke={accent} strokeWidth="1.4" />
          <path d="M21 7V13M21 25V31M9 19H15M27 19H33M12.5 10.5L16.5 14.5M25.5 23.5L29.5 27.5M29.5 10.5L25.5 14.5M16.5 23.5L12.5 27.5" stroke={ink} strokeWidth="1.15" />
        </svg>
      );
    case "chip":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="12" y="10" width="18" height="18" rx="1.5" stroke={ink} strokeWidth="1.3" />
          <rect x="16" y="14" width="10" height="10" stroke={accent} strokeWidth="1.3" />
          <path d="M15 6V10M21 6V10M27 6V10M15 28V32M21 28V32M27 28V32M8 13H12M8 19H12M8 25H12M30 13H34M30 19H34M30 25H34" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case "gear":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="17" cy="21" r="8" stroke={ink} strokeWidth="1.3" />
          <circle cx="17" cy="21" r="3" stroke={accent} strokeWidth="1.3" />
          <circle cx="29" cy="13" r="5" stroke={accent} strokeWidth="1.3" strokeDasharray="2.5 1.8" />
          <path d="M17 10V13M17 29V32M6 21H9M25 21H28" stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "generation":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M9 32L12 10H19L22 32H9Z" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M22 20H34V32H22" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M12 14H19M11 24H20" stroke={accent} strokeWidth="1.15" />
          <circle cx="28" cy="26" r="3" stroke={accent} strokeWidth="1.3" />
          <path d="M13 7C14 5 17 5 18 7" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case "transformer":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="9" y="14" width="24" height="17" rx="1.5" stroke={ink} strokeWidth="1.3" />
          <path d="M14 14V7M21 14V6M28 14V7" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M12 10H16M19 9H23M26 10H30" stroke={ink} strokeWidth="1.15" strokeLinecap="round" />
          <path d="M13 18V27M17 18V27M25 18V27M29 18V27" stroke={accent} strokeWidth="1.15" />
        </svg>
      );
    case "conductor":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="15" cy="19" r="9" stroke={ink} strokeWidth="1.3" />
          <circle cx="15" cy="19" r="2.2" stroke={accent} strokeWidth="1.2" />
          <circle cx="15" cy="14" r="1.8" stroke={ink} strokeWidth="1.1" />
          <circle cx="15" cy="24" r="1.8" stroke={ink} strokeWidth="1.1" />
          <circle cx="10.8" cy="16.5" r="1.8" stroke={ink} strokeWidth="1.1" />
          <circle cx="19.2" cy="16.5" r="1.8" stroke={ink} strokeWidth="1.1" />
          <circle cx="10.8" cy="21.5" r="1.8" stroke={ink} strokeWidth="1.1" />
          <circle cx="19.2" cy="21.5" r="1.8" stroke={ink} strokeWidth="1.1" />
          <path d="M24 14H36M24 19H36M24 24H36" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case "distribution":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="6" y="12" width="12" height="19" rx="1.5" stroke={ink} strokeWidth="1.3" />
          <path d="M10 17H14M10 22H14" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M18 16H27L34 11M18 22H34M18 27H27L34 31" stroke={accent} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="34" cy="11" r="2" fill={accent} />
          <circle cx="34" cy="22" r="2" fill={ink} />
          <circle cx="34" cy="31" r="2" fill={accent} />
        </svg>
      );
    case "grid":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M21 5L14 33M21 5L28 33" stroke={ink} strokeWidth="1.3" />
          <path d="M11 13H31M13 21H29M15 27H27" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M16 13L26 21M26 13L16 21" stroke={ink} strokeWidth="1" strokeOpacity="0.6" />
        </svg>
      );
    case "cooling":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="8" y="8" width="26" height="22" rx="2" stroke={ink} strokeWidth="1.3" />
          <path d="M12 13H30M12 19H30M12 25H30" stroke={accent} strokeWidth="1.3" strokeLinecap="round" />
          <path d="M16 8V30M26 8V30" stroke={ink} strokeWidth="0.9" strokeOpacity="0.45" />
        </svg>
      );
    case "raw_material":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M21 6L33 13V25L21 32L9 25V13L21 6Z" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M9 13L21 20L33 13M21 20V32" stroke={accent} strokeWidth="1.25" />
        </svg>
      );
    case "factory":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M6 31V17L15 22V17L24 22V17L33 22V31H6Z" stroke={ink} strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M30 19V8H34V22" stroke={accent} strokeWidth="1.3" />
          <path d="M11 26H14M19 26H22M27 26H30" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
    case "logistics":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <rect x="6" y="12" width="20" height="14" rx="1.5" stroke={ink} strokeWidth="1.3" />
          <path d="M26 16H33L36 21V26H26V16Z" stroke={accent} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="13" cy="28" r="2.8" stroke={ink} strokeWidth="1.3" />
          <circle cx="31" cy="28" r="2.8" stroke={ink} strokeWidth="1.3" />
        </svg>
      );
    case "install":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M10 29L27 12" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="29" cy="10" r="4" stroke={accent} strokeWidth="1.3" />
          <path d="M11 11L17 17M25 25L31 31" stroke={ink} strokeWidth="1.25" strokeLinecap="round" />
          <rect x="9" y="25" width="7" height="6" rx="1" stroke={accent} strokeWidth="1.2" />
        </svg>
      );
    case "maintain":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M31 19A10 10 0 1 1 26 10.3" stroke={ink} strokeWidth="1.35" strokeLinecap="round" />
          <path d="M26 6.5V11H30.5" stroke={accent} strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="21" cy="19" r="3.5" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
    case "replace":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M11 16A10 10 0 0 1 30 14" stroke={ink} strokeWidth="1.35" strokeLinecap="round" />
          <path d="M31 22A10 10 0 0 1 12 24" stroke={accent} strokeWidth="1.35" strokeLinecap="round" />
          <path d="M27 14H31V10M15 24H11V28" stroke={ink} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "rate":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M8 26A13 13 0 0 1 34 26" stroke={ink} strokeWidth="1.35" strokeLinecap="round" />
          <path d="M21 26L28 15" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="21" cy="26" r="2.2" fill={accent} />
          <path d="M12 18L14 20M21 13V16M30 18L28 20" stroke={ink} strokeWidth="1.15" />
        </svg>
      );
    case "oil":
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <path d="M21 6C21 6 12 17.5 12 23.5A9 9 0 0 0 30 23.5C30 17.5 21 6 21 6Z" stroke={ink} strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M17 24A4 4 0 0 0 21 28" stroke={accent} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg width="42" height="38" viewBox="0 0 42 38" fill="none" aria-hidden="true">
          <circle cx="21" cy="19" r="11" stroke={ink} strokeWidth="1.25" />
          <path d="M21 5V33M7 19H35" stroke={ink} strokeWidth="0.9" strokeOpacity="0.45" />
          <polygon points="21,11 24.5,19 21,27 17.5,19" stroke={accent} strokeWidth="1.35" fill="none" />
        </svg>
      );
  }
}

function NodeIllustration({
  node,
  forceVignette = false,
}: {
  readonly node: VisualStoryNode;
  readonly forceVignette?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [node.illustration]);

  if (node.illustration && !failed && !forceVignette) {
    const resolvedSrc = resolveAssetUrl(node.illustration);
    const useInkMultiply = isEditorialInkAsset(resolvedSrc) || !isBlender3dAsset(resolvedSrc);
    return (
      <span className="lvs-node-visual">
        <img
          src={resolvedSrc}
          alt=""
          className={useInkMultiply ? "lvs-node-img" : "lvs-node-img lvs-node-img--3d illustration-3d"}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }

  return (
    <span className="lvs-node-visual">
      <TechnicalInkVignette iconKey={inferIconKey(node)} />
    </span>
  );
}

/**
 * Converts a legacy MoneyFlowJourney (v1) into a clean VisualStorySpec (v2)
 * with concise 2–5 word labels, accurate flow semantics, and ₹ Indian formatting.
 */
export function convertJourneyToVisualStory(journey: MoneyFlowJourney): VisualStorySpec {
  const title = normalizeRupeeText(journey.title);
  const subtitle = normalizeRupeeText(journey.summary);
  const caveat = journey.caveat ? normalizeRupeeText(journey.caveat) : null;

  if (journey.journeyId === "journey_sip_flow") {
    const s1 = journey.steps[0];
    const s2 = journey.steps[1];
    const s3 = journey.steps[2];
    const s4 = journey.steps[3];
    const s5 = journey.steps[4];

    return {
      storyId: "story_sip_flow_fallback",
      paradigm: "financial_flow",
      title: "Where does your ₹5,000 SIP go?",
      subtitle,
      journeyId: journey.journeyId,
      themeId: "thm_sip_economy",
      caveat,
      nodes: [
        {
          id: "sip_bank",
          label: "Your bank account",
          shortCaption: "₹5,000 monthly",
          order: 1,
          group: "primary",
          iconKey: "bank",
          whatItDoes: "Executes the recurring NACH or UPI AutoPay debit on your chosen SIP date.",
          howTheyEarn: normalizeRupeeText(s1?.feeUnit),
          moneyFlowNote: normalizeRupeeText(s1 ? `${s1.payer ?? ""} → ${s1.recipient ?? ""}` : ""),
          timing: s1?.timing ?? null,
          keyRisk: s1?.risk ?? null,
          linkedThemeId: s1?.linkedThemeId ?? "thm_deposits_everyday_banking",
          companySymbols: s1?.exampleNifty500Symbols ?? ["HDFCBANK", "ICICIBANK", "SBIN"],
        },
        {
          id: "sip_scheme",
          label: "Mutual fund scheme",
          shortCaption: "Pooled trust",
          order: 2,
          group: "primary",
          iconKey: "fund",
          whatItDoes:
            "Pools household inflows inside a SEBI-regulated trust and allocates scheme units at day-end NAV.",
          howTheyEarn: "Scheme itself is a pass-through trust; operating expenses are deducted via TER.",
          timing: "Daily NAV unit allotment",
          linkedThemeId: "thm_sip_economy",
          companySymbols: s3?.exampleNifty500Symbols ?? ["HDFCAMC", "NAM-INDIA", "UTIAMC"],
        },
        {
          id: "sip_portfolio",
          label: "Investment portfolio",
          shortCaption: "Listed securities",
          order: 3,
          group: "primary",
          iconKey: "portfolio",
          whatItDoes:
            "Deploys cash into listed shares or bonds via institutional brokers, exchanges, and depositories.",
          howTheyEarn: normalizeRupeeText(s5?.feeUnit),
          timing: s5?.timing ?? "T+1 settlement",
          keyRisk: s5?.risk ?? null,
          linkedThemeId: s5?.linkedThemeId ?? "thm_exchanges_clearing",
          companySymbols: s5?.exampleNifty500Symbols ?? ["BSE", "CDSL"],
        },
        {
          id: "sip_investor",
          label: "Investor units",
          shortCaption: "Ownership record",
          order: 4,
          group: "primary",
          iconKey: "investor",
          whatItDoes:
            "Receives fractional mutual-fund units reflecting proportional ownership of the underlying portfolio.",
          moneyFlowNote: "Units credited to folio or demat account; redeemable at prevailing NAV.",
        },
        {
          id: "sip_amc",
          label: "Asset manager",
          shortCaption: "Manages portfolio",
          order: 5,
          group: "support",
          iconKey: "amc",
          whatItDoes:
            "Selects securities, manages portfolio risk, and runs the equity, hybrid, or debt scheme.",
          howTheyEarn: normalizeRupeeText(s3?.feeUnit),
          timing: s3?.timing ?? null,
          keyRisk: s3?.risk ?? null,
          linkedThemeId: s3?.linkedThemeId ?? "thm_sip_economy",
          companySymbols: s3?.exampleNifty500Symbols ?? [
            "HDFCAMC",
            "NAM-INDIA",
            "UTIAMC",
            "ABSLAMC",
            "ICICIAMC",
          ],
        },
        {
          id: "sip_rta",
          label: "Registrar (RTA)",
          shortCaption: "Maintains records",
          order: 6,
          group: "support",
          iconKey: "registrar",
          whatItDoes:
            "Maintains investor folios, processes SIP transactions, verifies KYC, and calculates investor units.",
          howTheyEarn: normalizeRupeeText(s4?.feeUnit),
          timing: s4?.timing ?? null,
          keyRisk: s4?.risk ?? null,
          linkedThemeId: s4?.linkedThemeId ?? "thm_fund_recordkeeping",
          companySymbols: s4?.exampleNifty500Symbols ?? ["CAMS", "KFINTECH"],
        },
        {
          id: "sip_distributor",
          label: "Distributor or platform",
          shortCaption: "Optional · Regular plan",
          order: 7,
          group: "optional",
          iconKey: "distributor",
          whatItDoes:
            "Assists investors with scheme selection and onboarding; bypassed on direct-plan investments.",
          howTheyEarn: normalizeRupeeText(s2?.feeUnit),
          timing: s2?.timing ?? null,
          keyRisk: s2?.risk ?? null,
          linkedThemeId: s2?.linkedThemeId ?? "thm_wealth_management",
          companySymbols: s2?.exampleNifty500Symbols ?? ["360ONE", "NUVAMA", "ANANDRATHI", "GROWW"],
        },
      ],
      edges: [
        { from: "sip_bank", to: "sip_scheme", kind: "money_flow", label: "₹5,000" },
        { from: "sip_scheme", to: "sip_portfolio", kind: "money_flow", label: "Invested" },
        { from: "sip_portfolio", to: "sip_investor", kind: "ownership", label: "Units allotted" },
        { from: "sip_amc", to: "sip_scheme", kind: "operational_support", label: "Manages" },
        {
          from: "sip_rta",
          to: "sip_scheme",
          kind: "operational_support",
          label: "Maintains records",
        },
        {
          from: "sip_distributor",
          to: "sip_investor",
          kind: "optional_intermediary",
          label: "Regular plan",
        },
      ],
    };
  }

  if (journey.journeyId === "journey_urbanisation_hyderabad") {
    const anchors: readonly { x: number; y: number; shortLabel: string }[] = [
      { x: 24, y: 32, shortLabel: "Apartments & loans" },
      { x: 68, y: 38, shortLabel: "Shell, wiring & cooling" },
      { x: 38, y: 72, shortLabel: "Water, waste & metro" },
      { x: 74, y: 74, shortLabel: "Connectivity & upkeep" },
    ];
    return {
      storyId: "story_urbanisation_fallback",
      paradigm: "infrastructure_ecosystem",
      title,
      subtitle,
      journeyId: journey.journeyId,
      themeId: "thm_urbanisation",
      heroIllustration: resolveAssetUrl("/illustrations/sketch_urbanisation.png"),
      heroAlt: "Technical ink illustration of growing Indian apartment towers, metro line, and urban utilities",
      caveat,
      nodes: journey.steps.map((step, idx) => ({
        id: `urb_step_${step.stepNumber}`,
        label: anchors[idx]?.shortLabel ?? step.stage.split(":")[0].slice(0, 32),
        x: anchors[idx]?.x ?? 25 + idx * 18,
        y: anchors[idx]?.y ?? 45,
        order: step.stepNumber,
        whatItDoes: normalizeRupeeText(
          step.description || `${step.payer ?? ""} → ${step.recipient ?? ""}`
        ),
        howTheyEarn: normalizeRupeeText(step.feeUnit),
        timing: step.timing ?? null,
        keyRisk: step.risk ?? null,
        linkedThemeId: step.linkedThemeId ?? null,
        companySymbols: step.exampleNifty500Symbols ?? [],
      })),
    };
  }

  const isFinancial = /flow|mortgage|trade|sip|equity/i.test(
    `${journey.journeyId} ${journey.title}`
  );
  const paradigm: VisualStoryParadigm = isFinancial ? "financial_flow" : "physical_supply_chain";

  const nodes: VisualStoryNode[] = journey.steps.map((step) => {
    const rawStage = step.stage.replace(/\s*\([^)]*\)\s*/g, " ").trim();
    const compactLabel =
      rawStage.split(/\s+/).length > 5
        ? rawStage.split(/\s+/).slice(0, 5).join(" ")
        : rawStage;
    return {
      id: `${journey.journeyId}_step_${step.stepNumber}`,
      label: normalizeRupeeText(compactLabel),
      shortCaption: step.isOptionalOrParallel ? "Optional" : undefined,
      order: step.stepNumber,
      group: step.isOptionalOrParallel ? "optional" : "primary",
      whatItDoes: normalizeRupeeText(
        step.description ||
          (step.payer && step.recipient
            ? `${step.payer} pays or routes through ${step.recipient}.`
            : step.stage)
      ),
      howTheyEarn: normalizeRupeeText(step.feeUnit),
      moneyFlowNote:
        step.payer && step.recipient
          ? normalizeRupeeText(`${step.payer} → ${step.recipient}`)
          : null,
      timing: step.timing ?? null,
      keyRisk: step.risk ?? null,
      linkedThemeId: step.linkedThemeId ?? null,
      companySymbols: step.exampleNifty500Symbols ?? [],
    };
  });

  const primaryNodes = nodes.filter((n) => n.group !== "optional");
  const edges: VisualStoryEdge[] = [];
  for (let i = 0; i < primaryNodes.length - 1; i += 1) {
    edges.push({
      from: primaryNodes[i].id,
      to: primaryNodes[i + 1].id,
      kind: isFinancial ? "money_flow" : "physical_flow",
    });
  }

  return {
    storyId: `${journey.journeyId}_visual`,
    paradigm,
    title,
    subtitle,
    journeyId: journey.journeyId,
    caveat,
    nodes,
    edges,
  };
}

function getEffectDirectionLabel(direction?: VisualStoryNode["effectDirection"]): string | null {
  switch (direction) {
    case "tailwind":
      return "Favourable channel";
    case "headwind":
      return "Pressure channel";
    case "mixed":
      return "Two-sided effect";
    case "conditional":
      return "Depends on conditions";
    default:
      return null;
  }
}

function getGroupEyebrow(node: VisualStoryNode, paradigm: VisualStoryParadigm): string {
  if (paradigm === "financial_flow") {
    if (node.group === "optional") return "Optional distribution / intermediary";
    if (node.group === "support") return "Parallel recordkeeping & management";
    return node.order ? `Step ${node.order} · Sequence` : "Primary flow step";
  }
  if (paradigm === "cause_and_effect") {
    if (node.group === "trigger") return "Economic shift";
    if (node.group === "mechanism") return "Transmission channel";
    return "Exposed economic area";
  }
  if (paradigm === "product_decomposition") {
    return node.group === "subcomponent" ? "Sub-component" : "Product component";
  }
  if (paradigm === "business_lifecycle") {
    return node.order ? `Stage ${String(node.order).padStart(2, "0")} · Lifecycle` : "Lifecycle stage";
  }
  return node.order ? `Stage ${String(node.order).padStart(2, "0")}` : "Stage details";
}

function StoryNodeDetailPanel({
  panelId,
  node,
  paradigm,
  childNodes,
  onSelectNode,
  onClose,
  onNavigateTheme,
  onNavigateCompany,
}: {
  readonly panelId: string;
  readonly node: VisualStoryNode;
  readonly paradigm: VisualStoryParadigm;
  readonly childNodes: readonly VisualStoryNode[];
  readonly onSelectNode: (nodeId: string) => void;
  readonly onClose: () => void;
  readonly onNavigateTheme: (themeId: string) => void;
  readonly onNavigateCompany: (symbol: string, fromThemeId?: string) => void;
}) {
  const { getTheme, getCompany } = useLattice();

  const linkedTheme: ThemeCard | undefined = useMemo(
    () => (node.linkedThemeId ? getTheme(node.linkedThemeId) : undefined),
    [node.linkedThemeId, getTheme]
  );

  const companies: readonly ResolvedStoryCompany[] = useMemo(() => {
    const bySym = new Map<string, ResolvedStoryCompany>();

    const symbols = node.companySymbols ?? [];
    if (symbols.length > 0) {
      for (const rawSym of symbols) {
        const sym = rawSym.toUpperCase();
        if (bySym.has(sym)) continue;
        const company: CompanyProfile | undefined = getCompany(sym);
        const member = linkedTheme?.activeMembers.find(
          (m) => m.nseSymbol.toUpperCase() === sym
        );
        bySym.set(sym, {
          symbol: company?.nseSymbol ?? sym,
          name: company?.companyName ?? member?.companyName ?? sym,
          role:
            normalizeRupeeText(
              member?.conciseSummary ||
                member?.economicRole ||
                company?.whatItDoes ||
                ""
            ) || null,
        });
      }
    } else if (linkedTheme && linkedTheme.activeMembers.length > 0) {
      for (const member of linkedTheme.activeMembers.slice(0, 6)) {
        const sym = member.nseSymbol.toUpperCase();
        if (bySym.has(sym)) continue;
        bySym.set(sym, {
          symbol: member.nseSymbol,
          name: member.companyName,
          role:
            normalizeRupeeText(
              member.conciseSummary || member.economicRole || member.roleSummary
            ) || null,
        });
      }
    }

    return Array.from(bySym.values()).slice(0, 6);
  }, [node.companySymbols, linkedTheme, getCompany]);

  const effectLabel = getEffectDirectionLabel(node.effectDirection);

  return (
    <div
      id={panelId}
      role="region"
      aria-live="polite"
      aria-label={node.label}
      className="lvs-detail-folio"
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
            <span className="eyebrow eyebrow--accent">
              {getGroupEyebrow(node, paradigm)}
            </span>
            {effectLabel && node.effectDirection && (
              <span className={`lvs-effect-pill lvs-effect-pill--${node.effectDirection}`}>
                {effectLabel}
              </span>
            )}
          </div>
          <h3 className="editorial-h3" style={{ fontSize: "1.18rem", fontWeight: 600 }}>
            {node.label}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close ${node.label} details`}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--ink-muted)",
            flexShrink: 0,
          }}
        >
          <X size={17} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>

      {node.whatItDoes && (
        <p className="editorial-prose">{normalizeRupeeText(node.whatItDoes)}</p>
      )}

      {(node.howTheyEarn ||
        node.valueGenerated ||
        node.moneyFlowNote ||
        node.timing ||
        node.conditionNote ||
        node.keyRisk) && (
        <div className="lvs-detail-grid">
          {(node.howTheyEarn || node.valueGenerated) && (
            <div className="lvs-detail-field">
              <span className="lvs-detail-label">
                {paradigm === "business_lifecycle"
                  ? "Where value is generated"
                  : "How they earn"}
              </span>
              <p className="lvs-detail-value">
                {normalizeRupeeText(node.howTheyEarn || node.valueGenerated)}
              </p>
            </div>
          )}

          {node.moneyFlowNote && (
            <div className="lvs-detail-field">
              <span className="lvs-detail-label">Flow path</span>
              <p className="lvs-detail-value">{normalizeRupeeText(node.moneyFlowNote)}</p>
            </div>
          )}

          {node.timing && (
            <div className="lvs-detail-field">
              <span className="lvs-detail-label">Timing &amp; cadence</span>
              <p className="lvs-detail-value">{normalizeRupeeText(node.timing)}</p>
            </div>
          )}

          {node.conditionNote && (
            <div className="lvs-detail-field">
              <span className="lvs-detail-label">When this dominates</span>
              <p className="lvs-detail-value">{normalizeRupeeText(node.conditionNote)}</p>
            </div>
          )}

          {node.keyRisk && (
            <div className="lvs-detail-field">
              <span className="lvs-detail-label">Key risk</span>
              <p className="lvs-detail-value">{normalizeRupeeText(node.keyRisk)}</p>
            </div>
          )}
        </div>
      )}

      {/* Nested sub-components for Product Decomposition */}
      {childNodes.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span className="lvs-detail-label">Inside {node.label}</span>
          <div className="lvs-subcomp-rail">
            {childNodes.map((child) => (
              <button
                key={child.id}
                type="button"
                className="lvs-subcomp-chip"
                onClick={() => onSelectNode(child.id)}
              >
                {child.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Listed Indian Companies with CompanyLogo */}
      {companies.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
            <span className="lvs-detail-label">
              {paradigm === "financial_flow" && companies.length > 1
                ? "Alternative listed providers"
                : "Listed Indian companies"}
            </span>
            {paradigm === "financial_flow" && companies.length > 1 && (
              <span className="editorial-meta" style={{ fontSize: "0.75rem" }}>
                One provider handles a given scheme or account — shown as alternatives
              </span>
            )}
          </div>
          <div className="lvs-companies-grid">
            {companies.map((company) => (
              <button
                key={company.symbol}
                type="button"
                className="lvs-company-btn"
                onClick={() => onNavigateCompany(company.symbol, linkedTheme?.themeId)}
              >
                <CompanyLogo symbol={company.symbol} name={company.name} size="sm" />
                  <span
                    style={{
                      minWidth: 0,
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: "var(--ink-primary)",
                        lineHeight: 1.28,
                      }}
                    >
                      {company.name}
                    </span>
                    <span className="lvs-company-role">
                      {company.role || company.symbol}
                    </span>
                  </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Supporting evidence note (compact §13 style) & Theme CTA */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 10,
        }}
      >
        {linkedTheme ? (
          <button
            type="button"
            className="text-link-btn text-link-btn--compact"
            style={{ fontSize: "0.875rem" }}
            onClick={() => onNavigateTheme(linkedTheme.themeId)}
          >
            <span>Explore {linkedTheme.name}</span>
            <ArrowRight size={15} strokeWidth={1.9} aria-hidden="true" />
          </button>
        ) : (
          <span />
        )}

        {node.evidenceNote && (
          <span className="editorial-meta" style={{ fontSize: "0.8125rem" }}>
            {normalizeRupeeText(node.evidenceNote)}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * §8 Reusable Visual Storytelling System supporting ALL 6 economic paradigms:
 * A. physical_supply_chain
 * B. product_decomposition
 * C. financial_flow
 * D. cause_and_effect
 * E. infrastructure_ecosystem
 * F. business_lifecycle
 */
export function VisualStoryEngine({
  story,
  legacyJourney,
  initialStageId = null,
  onSelectStage,
  onNavigateTheme,
  onNavigateCompany,
  compact = false,
  className,
}: VisualStoryEngineProps) {
  ensureStylesInjected();

  const detailPanelId = useId();
  const {
    getTheme,
    navigate,
    rememberStageSelection,
    rememberViewContext,
    getRememberedViewContext,
  } = useLattice();

  const resolvedStory: VisualStorySpec | null = useMemo(() => {
    if (story) return story;
    if (legacyJourney) return convertJourneyToVisualStory(legacyJourney);
    return null;
  }, [story, legacyJourney]);

  const orderedNodes = useMemo(() => {
    if (!resolvedStory) return [];
    return [...resolvedStory.nodes].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  }, [resolvedStory]);

  const contextThemeId = resolvedStory?.themeId ?? undefined;
  const routeKey = contextThemeId ? `theme:${contextThemeId}` : null;
  const rememberedStageId =
    initialStageId ?? (routeKey ? getRememberedViewContext(routeKey)?.storyStageId ?? null : null);

  const initKey = `${resolvedStory?.storyId ?? ""}::${rememberedStageId ?? ""}`;
  const lastInitKeyRef = useRef<string | null>(null);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(() => {
    if (rememberedStageId && orderedNodes.some((n) => n.id === rememberedStageId)) {
      return rememberedStageId;
    }
    return null;
  });
  const [activeCounterforceIds, setActiveCounterforceIds] = useState<readonly string[]>([]);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    if (lastInitKeyRef.current === initKey) return;
    lastInitKeyRef.current = initKey;

    const validInitial =
      rememberedStageId && orderedNodes.some((n) => n.id === rememberedStageId)
        ? rememberedStageId
        : null;
    setSelectedNodeId(validInitial);
    setActiveCounterforceIds([]);
    setHeroImgFailed(false);
  }, [initKey, rememberedStageId, orderedNodes]);

  const setActiveStage = useCallback(
    (nextId: string | null) => {
      setSelectedNodeId(nextId);
      if (routeKey) {
        const scrollY = typeof window !== "undefined" ? Math.round(window.scrollY) : undefined;
        rememberStageSelection(routeKey, nextId, scrollY);
        rememberViewContext(routeKey, { storyStageId: nextId, scrollY });
      }
      onSelectStage?.(nextId);
    },
    [routeKey, rememberStageSelection, rememberViewContext, onSelectStage]
  );

  const toggleNode = useCallback(
    (nodeId: string) => {
      const nextId = selectedNodeId === nodeId ? null : nodeId;
      setActiveStage(nextId);
    },
    [selectedNodeId, setActiveStage]
  );

  const toggleCounterforce = useCallback((cfId: string) => {
    setActiveCounterforceIds((prev) =>
      prev.includes(cfId) ? prev.filter((id) => id !== cfId) : [...prev, cfId]
    );
  }, []);

  const handleOpenTheme = useCallback(
    (themeId: string) => {
      if (onNavigateTheme) {
        onNavigateTheme(themeId);
      } else {
        navigate({ view: "theme", themeId }, { recordTrail: true });
      }
    },
    [onNavigateTheme, navigate]
  );

  const handleOpenCompany = useCallback(
    (symbol: string, linkedThemeId?: string) => {
      const fromThemeId = contextThemeId || linkedThemeId;
      const fromTheme = fromThemeId ? getTheme(fromThemeId) : undefined;
      const fromOrigin = fromThemeId ? ("theme" as const) : undefined;
      const fromLabel = fromTheme?.name;
      const fromStageId = selectedNodeId ?? undefined;
      const fromScrollY =
        typeof window !== "undefined" ? Math.round(window.scrollY) : undefined;

      if (fromThemeId) {
        if (fromStageId) {
          rememberStageSelection(`theme:${fromThemeId}`, fromStageId, fromScrollY);
        }
        rememberViewContext(`theme:${fromThemeId}`, {
          fromOrigin,
          fromLabel,
          selectedCompanySymbol: symbol,
          storyStageId: fromStageId ?? null,
          scrollY: fromScrollY,
        });
      }

      if (onNavigateCompany) {
        onNavigateCompany(symbol, { fromThemeId, fromStageId, fromScrollY });
      } else {
        navigate(
          {
            view: "company",
            symbol,
            fromOrigin,
            fromLabel,
            fromThemeId,
            fromStageId,
            fromScrollY,
          },
          {
            recordTrail: false,
            fromOrigin,
            fromLabel,
            fromStageId,
            fromScrollY,
            returnContext: {
              fromOrigin,
              fromLabel,
              selectedCompanySymbol: symbol,
              storyStageId: fromStageId ?? null,
              scrollY: fromScrollY,
            },
          }
        );
      }
    },
    [
      contextThemeId,
      getTheme,
      selectedNodeId,
      rememberStageSelection,
      rememberViewContext,
      onNavigateCompany,
      navigate,
    ]
  );

  const handleEscapeKey = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "Escape") {
        setActiveStage(null);
      }
    },
    [setActiveStage]
  );

  const selectedNode = useMemo(
    () => orderedNodes.find((n) => n.id === selectedNodeId) ?? null,
    [orderedNodes, selectedNodeId]
  );

  const childNodesOfSelected = useMemo(() => {
    if (!selectedNode) return [];
    const out: VisualStoryNode[] = [];
    const seen = new Set<string>();
    for (const n of orderedNodes) {
      if (n.parentNodeId === selectedNode.id && !seen.has(n.id)) {
        seen.add(n.id);
        out.push(n);
      }
    }
    for (const e of resolvedStory?.edges ?? []) {
      if (e.from === selectedNode.id && e.kind === "decomposition") {
        const target = orderedNodes.find((n) => n.id === e.to);
        if (target && !seen.has(target.id)) {
          seen.add(target.id);
          out.push(target);
        }
      }
    }
    return out;
  }, [orderedNodes, selectedNode, resolvedStory?.edges]);

  const moderatedNodeIds = useMemo(() => {
    const ids = new Set<string>();
    if (!resolvedStory?.counterforces) return ids;
    for (const cf of resolvedStory.counterforces) {
      if (!activeCounterforceIds.includes(cf.id)) continue;
      for (const nid of cf.affectsNodeIds ?? []) {
        ids.add(nid);
      }
    }
    return ids;
  }, [resolvedStory?.counterforces, activeCounterforceIds]);

  const activeCounterforces: readonly VisualStoryCounterforce[] = useMemo(() => {
    if (!resolvedStory?.counterforces) return [];
    return resolvedStory.counterforces.filter((cf) => activeCounterforceIds.includes(cf.id));
  }, [resolvedStory?.counterforces, activeCounterforceIds]);

  const nodeById = useMemo(() => {
    const map = new Map<string, VisualStoryNode>();
    for (const n of orderedNodes) map.set(n.id, n);
    return map;
  }, [orderedNodes]);

  if (!resolvedStory || orderedNodes.length === 0) {
    return null;
  }

  const edges = resolvedStory.edges ?? [];
  const findEdge = (fromId: string, toId: string): VisualStoryEdge | undefined =>
    edges.find((e) => e.from === fromId && e.to === toId);

  const getChildNodes = (parentId: string): VisualStoryNode[] => {
    const out: VisualStoryNode[] = [];
    const seen = new Set<string>();
    for (const n of orderedNodes) {
      if (n.parentNodeId === parentId && !seen.has(n.id)) {
        seen.add(n.id);
        out.push(n);
      }
    }
    for (const e of edges) {
      if (e.from === parentId && (e.kind === "decomposition" || e.kind === "causal")) {
        const target = nodeById.get(e.to);
        if (target && !seen.has(target.id)) {
          seen.add(target.id);
          out.push(target);
        }
      }
    }
    return out;
  };

  // Paradigm E delegates directly to InteractiveEcosystemDiagram for cohesive cutaway polish!
  if (resolvedStory.paradigm === "infrastructure_ecosystem") {
    const fallbackCoords: readonly { x: number; y: number }[] = [
      { x: 24, y: 28 },
      { x: 72, y: 28 },
      { x: 50, y: 50 },
      { x: 24, y: 72 },
      { x: 74, y: 72 },
      { x: 50, y: 24 },
      { x: 50, y: 78 },
    ];
    const hotspots: SuperthemeHotspot[] = orderedNodes.map((n, idx) => ({
      id: n.id,
      label: n.label,
      x: n.x ?? fallbackCoords[idx % fallbackCoords.length].x,
      y: n.y ?? fallbackCoords[idx % fallbackCoords.length].y,
      description: n.whatItDoes ?? undefined,
      targetThemeId: n.linkedThemeId ?? undefined,
      companySymbols: n.companySymbols,
    }));

    return (
      <section
        className={className ? `lvs-root ${className}` : "lvs-root"}
        aria-labelledby={`story-title-${resolvedStory.storyId}`}
      >
        <div className="lvs-header">
          <h2 id={`story-title-${resolvedStory.storyId}`} className="editorial-h2">
            {normalizeRupeeText(resolvedStory.title)}
          </h2>
          {resolvedStory.subtitle && (
            <p className="editorial-prose">{normalizeRupeeText(resolvedStory.subtitle)}</p>
          )}
        </div>

        <InteractiveEcosystemDiagram
          title={normalizeRupeeText(resolvedStory.title)}
          illustrationSrc={resolveAssetUrl(
            resolvedStory.heroIllustration || "/illustrations/sketch_urbanisation.png"
          )}
          illustrationAlt={resolvedStory.heroAlt || undefined}
          hotspots={hotspots}
          onNavigateTheme={onNavigateTheme}
          onNavigateCompany={onNavigateCompany}
        />

        {resolvedStory.caveat && (
          <details className="lvs-caveat-details">
            <summary>
              <Info size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>Scope note</span>
              <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />
            </summary>
            <p className="editorial-meta" style={{ marginTop: 6 }}>
              {normalizeRupeeText(resolvedStory.caveat)}
            </p>
          </details>
        )}
      </section>
    );
  }

  // Helper slices for Physical Supply Chain (Paradigm A — separates Electricity flow from Equipment & inputs per #124)
  const chainPrimary = orderedNodes.filter(
    (n) => n.group !== "support" && n.group !== "optional"
  );
  const chainSupport = orderedNodes.filter(
    (n) => n.group === "support" || n.group === "optional"
  );

  // Deduplicate repeated node.illustration paths across stages so consecutive stages never share identical art
  const duplicateIllustrationNodeIds = new Set<string>();
  const seenIllustrations = new Set<string>();
  for (const n of orderedNodes) {
    if (!n.illustration) continue;
    if (seenIllustrations.has(n.illustration)) {
      duplicateIllustrationNodeIds.add(n.id);
    } else {
      seenIllustrations.add(n.illustration);
    }
  }

  // Helper slices for Financial Flow (Paradigm C)
  const financialPrimary = orderedNodes.filter(
    (n) => !n.group || n.group === "primary" || n.group === "outcome"
  );
  const financialSupport = orderedNodes.filter((n) => n.group === "support");
  const financialOptional = orderedNodes.filter((n) => n.group === "optional");

  // Helper slices for Product Decomposition (Paradigm B)
  // Supports flat component lists AND explicit root hub -> component -> subcomponent trees
  // (resilient whether the root hub uses group="primary" or group="component" parenting component children)
  const hasExplicitComponents = orderedNodes.some((n) => n.group === "component");
  const rootHubIds = new Set<string>();
  if (hasExplicitComponents) {
    for (const n of orderedNodes) {
      if (n.parentNodeId) continue;
      const isPrimaryHub = n.group === "primary";
      const parentsComponentChildren =
        orderedNodes.some(
          (child) =>
            child.id !== n.id &&
            child.group === "component" &&
            child.parentNodeId === n.id
        ) ||
        edges.some((e) => {
          if (e.kind !== "decomposition" || e.from !== n.id) return false;
          const target = nodeById.get(e.to);
          return Boolean(target && target.group === "component");
        });
      if (isPrimaryHub || parentsComponentChildren) {
        rootHubIds.add(n.id);
      }
    }
  }

  const resolvedHeroSrc = resolvedStory.heroIllustration
    ? resolveAssetUrl(resolvedStory.heroIllustration)
    : null;

  const parentOfDecompNode = new Map<string, string>();
  for (const n of orderedNodes) {
    if (n.parentNodeId && !rootHubIds.has(n.parentNodeId)) {
      parentOfDecompNode.set(n.id, n.parentNodeId);
    }
  }
  for (const e of edges) {
    if (e.kind !== "decomposition") continue;
    if (rootHubIds.has(e.from)) continue;
    if (!parentOfDecompNode.has(e.to)) {
      parentOfDecompNode.set(e.to, e.from);
    }
  }

  const topComponents = orderedNodes.filter(
    (n) =>
      !rootHubIds.has(n.id) &&
      !parentOfDecompNode.has(n.id) &&
      n.group !== "subcomponent"
  );
  const subComponentsByParent = new Map<string, VisualStoryNode[]>();
  for (const n of orderedNodes) {
    const pid = parentOfDecompNode.get(n.id);
    if (!pid) continue;
    const list = subComponentsByParent.get(pid) ?? [];
    list.push(n);
    subComponentsByParent.set(pid, list);
  }
  const uniformDecompNodes: VisualStoryNode[] = [];
  const seenDecompIds = new Set<string>();
  for (const comp of topComponents) {
    if (!seenDecompIds.has(comp.id)) {
      seenDecompIds.add(comp.id);
      uniformDecompNodes.push(comp);
    }
    for (const sub of subComponentsByParent.get(comp.id) ?? []) {
      if (!seenDecompIds.has(sub.id)) {
        seenDecompIds.add(sub.id);
        uniformDecompNodes.push(sub);
      }
    }
  }
  for (const n of orderedNodes) {
    if (rootHubIds.has(n.id) || seenDecompIds.has(n.id)) continue;
    seenDecompIds.add(n.id);
    uniformDecompNodes.push(n);
  }
  const pinnedComponents = uniformDecompNodes.filter(
    (n) => typeof n.x === "number" && typeof n.y === "number"
  );

  // Helper slices for Cause & Effect (Paradigm D — supports 2, 3, or 4+ level causal cascades)
  const triggerNode =
    orderedNodes.find((n) => n.group === "trigger") ?? orderedNodes[0];

  const directTriggerChildren = orderedNodes.filter(
    (n) =>
      n.id !== triggerNode.id &&
      (n.parentNodeId === triggerNode.id ||
        edges.some((e) => e.from === triggerNode.id && e.to === n.id))
  );
  const mechanismNodes =
    directTriggerChildren.length > 0
      ? directTriggerChildren
      : orderedNodes.filter((n) => n.id !== triggerNode.id && n.group === "mechanism");

  const collectBranchChain = (branchRoot: VisualStoryNode): VisualStoryNode[] => {
    const chain: VisualStoryNode[] = [];
    const visited = new Set<string>([triggerNode.id, branchRoot.id]);
    const queue: VisualStoryNode[] = [branchRoot];
    while (queue.length > 0) {
      const curr = queue.shift();
      if (!curr) break;
      for (const child of getChildNodes(curr.id)) {
        if (visited.has(child.id)) continue;
        visited.add(child.id);
        chain.push(child);
        queue.push(child);
      }
    }
    return chain;
  };

  const assignedCauseIds = new Set<string>([triggerNode.id]);
  const causeBranchRows = mechanismNodes.map((branch) => {
    assignedCauseIds.add(branch.id);
    const descendants = collectBranchChain(branch);
    for (const d of descendants) assignedCauseIds.add(d.id);
    return { branch, descendants };
  });
  const orphanCauseNodes = orderedNodes.filter((n) => !assignedCauseIds.has(n.id));
  for (const orphan of orphanCauseNodes) {
    causeBranchRows.push({ branch: orphan, descendants: [] });
  }

  return (
    <section
      className={className ? `lvs-root ${className}` : "lvs-root"}
      aria-labelledby={`story-title-${resolvedStory.storyId}`}
      onKeyDown={handleEscapeKey}
    >
      <div className="lvs-header">
        <h2 id={`story-title-${resolvedStory.storyId}`} className="editorial-h2">
          {resolvedStory.paradigm === "cause_and_effect"
            ? formatScenarioHeading(resolvedStory.title)
            : normalizeRupeeText(resolvedStory.title)}
        </h2>
        {resolvedStory.subtitle && (
          <p className="editorial-prose">{normalizeRupeeText(resolvedStory.subtitle)}</p>
        )}
      </div>

      <div className={compact ? "lvs-plate lvs-plate--compact" : "lvs-plate"}>
        {/* ===============================================================
            A. PHYSICAL SUPPLY CHAIN (Primary Flow + Separate Equipment & Inputs)
            =============================================================== */}
        {resolvedStory.paradigm === "physical_supply_chain" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              className="lvs-chain-track"
              role="group"
              aria-label={`${resolvedStory.title} stages`}
            >
              {chainPrimary.map((node, idx) => {
                const nextNode = chainPrimary[idx + 1];
                const edge = nextNode ? findEdge(node.id, nextNode.id) : undefined;
                const isSelected = selectedNodeId === node.id;

                return (
                  <div key={node.id} className="lvs-chain-item">
                    <button
                      type="button"
                      className="lvs-node-btn lvs-chain-node"
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? detailPanelId : undefined}
                      onClick={() => toggleNode(node.id)}
                    >
                      <NodeIllustration
                        node={node}
                        forceVignette={duplicateIllustrationNodeIds.has(node.id)}
                      />
                      <span
                        style={{
                          minWidth: 0,
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                        }}
                      >
                        <span className="lvs-step-num">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="lvs-node-title">
                          {normalizeRupeeText(node.label)}
                        </span>
                        {node.shortCaption && (
                          <span className="lvs-node-caption">
                            {normalizeRupeeText(node.shortCaption)}
                          </span>
                        )}
                      </span>
                    </button>

                    {nextNode && (
                      <>
                        {/* Pure graphic arrow on desktop: zero overhanging text behind neighbouring cards */}
                        <span className="lvs-chain-connector lvs-chain-connector--h" aria-hidden="true">
                          <svg width="26" height="14" viewBox="0 0 26 14" fill="none">
                            <path
                              d="M2 7H21"
                              stroke="#1E4466"
                              strokeWidth="1.4"
                              strokeOpacity="0.65"
                            />
                            <polygon points="19,3.5 25,7 19,10.5" fill="#1E4466" fillOpacity="0.72" />
                          </svg>
                        </span>

                        <span className="lvs-chain-connector lvs-chain-connector--v" aria-hidden="true">
                          <ArrowDown size={15} strokeWidth={1.8} />
                          {edge?.label && (
                            <span style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                              {normalizeRupeeText(edge.label)}
                            </span>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {chainSupport.length > 0 && (
              <div className="lvs-chain-support" role="group" aria-label="Equipment and inputs">
                <span className="eyebrow">Equipment &amp; inputs</span>
                <div className="lvs-chain-support-grid">
                  {chainSupport.map((node) => {
                    const isSelected = selectedNodeId === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        className="lvs-node-btn lvs-node-btn--support"
                        aria-pressed={isSelected}
                        aria-controls={isSelected ? detailPanelId : undefined}
                        onClick={() => toggleNode(node.id)}
                        style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
                      >
                        <NodeIllustration
                          node={node}
                          forceVignette={duplicateIllustrationNodeIds.has(node.id)}
                        />
                        <span
                          style={{
                            minWidth: 0,
                            flex: 1,
                            display: "flex",
                            flexDirection: "column",
                            gap: 2,
                          }}
                        >
                          <span className="lvs-node-title">
                            {normalizeRupeeText(node.label)}
                          </span>
                          {node.shortCaption && (
                            <span className="lvs-node-caption">
                              {normalizeRupeeText(node.shortCaption)}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===============================================================
            B. PRODUCT DECOMPOSITION
            =============================================================== */}
        {resolvedStory.paradigm === "product_decomposition" && (
          <div className="lvs-decomp-layout">
            {resolvedHeroSrc && !heroImgFailed && (
              <div
                className={
                  pinnedComponents.length > 0
                    ? "lvs-decomp-hub lvs-decomp-hub--pinned"
                    : "lvs-decomp-hub"
                }
              >
                <img
                  src={resolvedHeroSrc}
                  alt={resolvedStory.heroAlt || resolvedStory.title}
                  className={
                    isEditorialInkAsset(resolvedHeroSrc) ||
                    !isBlender3dAsset(resolvedHeroSrc)
                      ? "lvs-decomp-hero"
                      : "lvs-decomp-hero lvs-decomp-hero--3d illustration-3d"
                  }
                  onError={() => setHeroImgFailed(true)}
                />
                {pinnedComponents.map((comp) => {
                  const isSelected = selectedNodeId === comp.id;
                  return (
                    <button
                      key={`pin-${comp.id}`}
                      type="button"
                      className="lvs-decomp-pin"
                      style={{
                        left: `${Math.max(8, Math.min(92, comp.x ?? 50))}%`,
                        top: `${Math.max(10, Math.min(90, comp.y ?? 50))}%`,
                      }}
                      aria-pressed={isSelected}
                      aria-label={comp.label}
                      onClick={() => toggleNode(comp.id)}
                    >
                      <span className="lvs-decomp-pin-dot" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className={
                uniformDecompNodes.length <= 1
                  ? "lvs-decomp-grid lvs-decomp-grid--single"
                  : "lvs-decomp-grid"
              }
              role="group"
              aria-label={`Components of ${resolvedStory.title}`}
            >
              {uniformDecompNodes.map((comp) => {
                const isSelected = selectedNodeId === comp.id;
                const matchesHeroArtwork = Boolean(
                  resolvedHeroSrc &&
                    comp.illustration &&
                    resolveAssetUrl(comp.illustration) === resolvedHeroSrc
                );

                return (
                  <button
                    key={comp.id}
                    type="button"
                    className="lvs-node-btn lvs-decomp-btn"
                    aria-pressed={isSelected}
                    aria-controls={isSelected ? detailPanelId : undefined}
                    onClick={() => toggleNode(comp.id)}
                  >
                    <NodeIllustration
                      node={comp}
                      forceVignette={
                        matchesHeroArtwork || duplicateIllustrationNodeIds.has(comp.id)
                      }
                    />
                    <span
                      style={{
                        minWidth: 0,
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 3,
                      }}
                    >
                      <span className="lvs-decomp-title">
                        {normalizeRupeeText(comp.label)}
                      </span>
                      {comp.shortCaption && (
                        <span className="lvs-node-caption">
                          {normalizeRupeeText(comp.shortCaption)}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===============================================================
            C. FINANCIAL FLOW (Layered Illustrated Participant Map)
            =============================================================== */}
        {resolvedStory.paradigm === "financial_flow" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Clean Semantic Line Legend */}
            <div className="lvs-legend-row" aria-label="Flow line legend">
              <span className="lvs-legend-item">
                <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
                  <line x1="1" y1="5" x2="18" y2="5" stroke="#1E4466" strokeWidth="1.6" />
                  <polygon points="17,2 23,5 17,8" fill="#1E4466" />
                </svg>
                <span>Money movement</span>
              </span>
              <span className="lvs-legend-item">
                <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
                  <line x1="1" y1="5" x2="18" y2="5" stroke="#245940" strokeWidth="1.6" />
                  <polygon points="17,2 23,5 17,8" fill="#245940" />
                </svg>
                <span>Ownership / units</span>
              </span>
              <span className="lvs-legend-item">
                <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
                  <line
                    x1="1"
                    y1="5"
                    x2="18"
                    y2="5"
                    stroke="#5A606A"
                    strokeWidth="1.4"
                    strokeDasharray="3.5 2.5"
                  />
                  <polygon points="17,2 23,5 17,8" fill="#5A606A" />
                </svg>
                <span>Parallel recordkeeping</span>
              </span>
              <span className="lvs-legend-item">
                <svg width="24" height="10" viewBox="0 0 24 10" aria-hidden="true">
                  <line
                    x1="1"
                    y1="5"
                    x2="18"
                    y2="5"
                    stroke="#8A5412"
                    strokeWidth="1.5"
                    strokeDasharray="2 2.5"
                  />
                  <polygon points="17,2 23,5 17,8" fill="#8A5412" />
                </svg>
                <span>Optional distribution</span>
              </span>
            </div>

            {/* Tier 1: Ordered Sequential Steps ONLY (1 -> 2 -> 3...) */}
            <div
              className="lvs-fin-spine"
              role="group"
              aria-label="Ordered money and ownership sequence"
            >
              {financialPrimary.map((node, idx) => {
                const nextNode = financialPrimary[idx + 1];
                const edge = nextNode
                  ? findEdge(node.id, nextNode.id) ??
                    edges.find(
                      (e) =>
                        e.to === nextNode.id &&
                        (e.kind === "money_flow" || e.kind === "ownership")
                    )
                  : undefined;
                const isOwnership = edge?.kind === "ownership";
                const strokeColor = isOwnership ? "#245940" : "#1E4466";
                const isSelected = selectedNodeId === node.id;

                return (
                  <div key={node.id} className="lvs-fin-spine-step">
                    <button
                      type="button"
                      className="lvs-node-btn lvs-fin-node"
                      aria-pressed={isSelected}
                      aria-controls={isSelected ? detailPanelId : undefined}
                      onClick={() => toggleNode(node.id)}
                    >
                      <span className="lvs-step-num">{idx + 1}.</span>
                      <NodeIllustration node={node} />
                      <span className="lvs-node-title">
                        {normalizeRupeeText(node.label)}
                      </span>
                      {node.shortCaption && (
                        <span className="lvs-node-caption">
                          {normalizeRupeeText(node.shortCaption)}
                        </span>
                      )}
                    </button>

                    {nextNode && (
                      <>
                        {/* Horizontal desktop connector */}
                        <span className="lvs-fin-arrow--h" aria-hidden="true">
                          {edge?.label && (
                            <span
                              className={`lvs-fin-edge-pill ${
                                isOwnership
                                  ? "lvs-fin-edge-pill--ownership"
                                  : "lvs-fin-edge-pill--money"
                              }`}
                            >
                              {normalizeRupeeText(edge.label)}
                            </span>
                          )}
                          <svg width="32" height="12" viewBox="0 0 32 12" fill="none">
                            <line
                              x1="1"
                              y1="6"
                              x2="26"
                              y2="6"
                              stroke={strokeColor}
                              strokeWidth="1.6"
                            />
                            <polygon points="24,2.5 31,6 24,9.5" fill={strokeColor} />
                          </svg>
                        </span>

                        {/* Vertical mobile connector */}
                        <span className="lvs-fin-arrow--v" aria-hidden="true">
                          <svg width="14" height="22" viewBox="0 0 14 22" fill="none">
                            <line
                              x1="7"
                              y1="1"
                              x2="7"
                              y2="16"
                              stroke={strokeColor}
                              strokeWidth="1.5"
                            />
                            <polygon points="3.5,14 7,21 10.5,14" fill={strokeColor} />
                          </svg>
                          {edge?.label && (
                            <span
                              className={`lvs-fin-edge-pill ${
                                isOwnership
                                  ? "lvs-fin-edge-pill--ownership"
                                  : "lvs-fin-edge-pill--money"
                              }`}
                            >
                              {normalizeRupeeText(edge.label)}
                            </span>
                          )}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Tier 2 & 3: Operational Support (dashed) + Optional Intermediaries (dotted amber) */}
            {(financialSupport.length > 0 || financialOptional.length > 0) && (
              <div
                className={
                  financialSupport.length > 0 && financialOptional.length > 0
                    ? "lvs-fin-tiers-below lvs-fin-tiers-below--split"
                    : "lvs-fin-tiers-below"
                }
              >
                {financialSupport.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span className="eyebrow">Parallel recordkeeping &amp; management</span>
                    <div className="lvs-fin-subgrid">
                      {financialSupport.map((node) => {
                        const supportEdge = edges.find(
                          (e) => e.from === node.id || e.to === node.id
                        );
                        const targetId =
                          supportEdge && supportEdge.from === node.id
                            ? supportEdge.to
                            : supportEdge?.from;
                        const targetNode = targetId ? nodeById.get(targetId) : undefined;
                        const isSelected = selectedNodeId === node.id;
                        const badgeText = [
                          supportEdge?.label || node.shortCaption || "Supports",
                          targetNode ? targetNode.label : null,
                        ]
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <button
                            key={node.id}
                            type="button"
                            className="lvs-node-btn lvs-node-btn--support"
                            aria-pressed={isSelected}
                            aria-controls={isSelected ? detailPanelId : undefined}
                            onClick={() => toggleNode(node.id)}
                            style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
                          >
                            <NodeIllustration node={node} />
                            <span
                              style={{
                                minWidth: 0,
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                gap: 3,
                              }}
                            >
                              <span className="lvs-node-title">
                                {normalizeRupeeText(node.label)}
                              </span>
                              {badgeText && (
                                <span className="lvs-node-caption">
                                  {normalizeRupeeText(badgeText)}
                                </span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {financialOptional.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span className="eyebrow" style={{ color: "var(--pastel-transition-ink)" }}>
                      {resolvedStory.storyId.includes("sip") ||
                      resolvedStory.journeyId === "journey_sip_flow"
                        ? "Optional distribution (bypassed on direct plans)"
                        : "Optional intermediary"}
                    </span>
                    <div className="lvs-fin-subgrid">
                      {financialOptional.map((node) => {
                        const optEdge = edges.find(
                          (e) => e.from === node.id || e.to === node.id
                        );
                        const targetId =
                          optEdge && optEdge.from === node.id ? optEdge.to : optEdge?.from;
                        const targetNode = targetId ? nodeById.get(targetId) : undefined;
                        const isSelected = selectedNodeId === node.id;
                        const badgeText = [
                          optEdge?.label || node.shortCaption || "Optional",
                          targetNode ? targetNode.label : null,
                        ]
                          .filter(Boolean)
                          .join(" · ");
                        return (
                          <button
                            key={node.id}
                            type="button"
                            className="lvs-node-btn lvs-node-btn--optional"
                            aria-pressed={isSelected}
                            aria-controls={isSelected ? detailPanelId : undefined}
                            onClick={() => toggleNode(node.id)}
                            style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
                          >
                            <NodeIllustration node={node} />
                            <span
                              style={{
                                minWidth: 0,
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                gap: 3,
                              }}
                            >
                              <span className="lvs-node-title">
                                {normalizeRupeeText(node.label)}
                              </span>
                              <span className="lvs-node-caption">
                                {normalizeRupeeText(badgeText)}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===============================================================
            D. ECONOMIC CAUSE AND EFFECT (Transmission Tree + Counterforces)
            =============================================================== */}
        {resolvedStory.paradigm === "cause_and_effect" && (
          <div className="lvs-cause-tree">
            {/* Root Economic Shift */}
            <div className="lvs-cause-trigger-wrap">
              <button
                type="button"
                className="lvs-node-btn lvs-cause-trigger"
                aria-pressed={selectedNodeId === triggerNode.id}
                aria-controls={selectedNodeId === triggerNode.id ? detailPanelId : undefined}
                onClick={() => toggleNode(triggerNode.id)}
              >
                <NodeIllustration node={triggerNode} />
                <span className="lvs-node-title" style={{ fontSize: "1.02rem" }}>
                  {normalizeRupeeText(triggerNode.label)}
                </span>
                {triggerNode.shortCaption && (
                  <span className="lvs-node-caption">
                    {normalizeRupeeText(triggerNode.shortCaption)}
                  </span>
                )}
              </button>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                color: "var(--accent-primary)",
                opacity: 0.72,
              }}
              aria-hidden="true"
            >
              <ArrowDown size={16} strokeWidth={1.8} />
            </div>

            {/* Transmission Channels & Downstream Exposure Branches */}
            <div className="lvs-cause-branches">
              {causeBranchRows.map(({ branch, descendants }) => {
                const branchSelected = selectedNodeId === branch.id;
                const branchModerated = moderatedNodeIds.has(branch.id);
                const branchEffect = getEffectDirectionLabel(branch.effectDirection);

                return (
                  <div key={branch.id} className="lvs-cause-branch-col">
                    <button
                      type="button"
                      className={`lvs-node-btn${
                        branchModerated ? " lvs-node-btn--moderated" : ""
                      }`}
                      aria-pressed={branchSelected}
                      aria-controls={branchSelected ? detailPanelId : undefined}
                      onClick={() => toggleNode(branch.id)}
                      style={{ backgroundColor: "var(--surface-card)" }}
                    >
                      {branchEffect && branch.effectDirection && (
                        <span
                          className={`lvs-effect-pill lvs-effect-pill--${branch.effectDirection}`}
                        >
                          {branchEffect}
                        </span>
                      )}
                      <span className="lvs-node-title">
                        {normalizeRupeeText(branch.label)}
                      </span>
                      {branch.shortCaption && (
                        <span className="lvs-node-caption">
                          {normalizeRupeeText(branch.shortCaption)}
                        </span>
                      )}
                    </button>

                    {descendants.length > 0 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        {descendants.map((leaf) => {
                          const leafSelected = selectedNodeId === leaf.id;
                          const leafModerated = moderatedNodeIds.has(leaf.id);
                          const leafEffect = getEffectDirectionLabel(leaf.effectDirection);

                          return (
                            <div
                              key={leaf.id}
                              style={{ display: "flex", flexDirection: "column", gap: 6 }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "center",
                                  color: "var(--ink-muted)",
                                  opacity: 0.7,
                                }}
                                aria-hidden="true"
                              >
                                <ArrowDown size={13} strokeWidth={1.8} />
                              </div>

                              <button
                                type="button"
                                className={`lvs-node-btn${
                                  leafModerated ? " lvs-node-btn--moderated" : ""
                                }`}
                                aria-pressed={leafSelected}
                                aria-controls={leafSelected ? detailPanelId : undefined}
                                onClick={() => toggleNode(leaf.id)}
                                style={{ backgroundColor: "var(--surface-card)" }}
                              >
                                {leafEffect && leaf.effectDirection && (
                                  <span
                                    className={`lvs-effect-pill lvs-effect-pill--${leaf.effectDirection}`}
                                  >
                                    {leafEffect}
                                  </span>
                                )}
                                <span className="lvs-node-title">
                                  {normalizeRupeeText(leaf.label)}
                                </span>
                                {leaf.shortCaption && (
                                  <span className="lvs-node-caption">
                                    {normalizeRupeeText(leaf.shortCaption)}
                                  </span>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Toggleable Counteracting Forces & Conditions */}
            {resolvedStory.counterforces && resolvedStory.counterforces.length > 0 && (
              <div className="lvs-counterforces-bar">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                    color: "var(--ink-secondary)",
                  }}
                >
                  <Scale size={14} strokeWidth={1.8} aria-hidden="true" />
                  <span>What can offset this</span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {resolvedStory.counterforces.map((cf) => {
                    const isOn = activeCounterforceIds.includes(cf.id);
                    return (
                      <button
                        key={cf.id}
                        type="button"
                        className="lvs-counterforce-chip"
                        aria-pressed={isOn}
                        onClick={() => toggleCounterforce(cf.id)}
                      >
                        <span>{normalizeRupeeText(cf.label)}</span>
                      </button>
                    );
                  })}
                </div>

                {activeCounterforces.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {activeCounterforces.map((cf) => (
                      <div key={`cf-note-${cf.id}`} className="lvs-counterforce-note">
                        <strong>{normalizeRupeeText(cf.label)}</strong>
                        <span>{normalizeRupeeText(cf.explanation)}</span>
                        {cf.condition && (
                          <span style={{ opacity: 0.9 }}>
                            Dominates when:{" "}
                            {normalizeRupeeText(cf.condition).replace(/^dominates\s+when:?\s*/i, "")}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ===============================================================
            F. BUSINESS LIFECYCLE ARC
            =============================================================== */}
        {resolvedStory.paradigm === "business_lifecycle" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div
              className="lvs-lifecycle-grid"
              role="group"
              aria-label={`${resolvedStory.title} lifecycle stages`}
            >
              {orderedNodes.map((stage, idx) => {
                const isSelected = selectedNodeId === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className="lvs-node-btn lvs-lifecycle-stage"
                    aria-pressed={isSelected}
                    aria-controls={isSelected ? detailPanelId : undefined}
                    onClick={() => toggleNode(stage.id)}
                  >
                    <span className="lvs-step-num">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <NodeIllustration node={stage} />
                    <span className="lvs-node-title">
                      {normalizeRupeeText(stage.label)}
                    </span>
                    {stage.shortCaption && (
                      <span className="lvs-value-pill">
                        {normalizeRupeeText(stage.shortCaption)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="lvs-lifecycle-return" aria-hidden="true">
              <svg width="160" height="18" viewBox="0 0 160 18" fill="none">
                <path
                  d="M148 3C124 15 36 15 12 3"
                  stroke="#1E4466"
                  strokeWidth="1.25"
                  strokeOpacity="0.55"
                  strokeDasharray="3.5 2.5"
                />
                <polygon points="15,1 8,3 14,7.5" fill="#1E4466" fillOpacity="0.65" />
              </svg>
              <span>Installed base feeds recurring servicing &amp; replacement</span>
            </div>
          </div>
        )}

        {/* Progressive-Disclosure Inspection Folio (Revealed on tap) */}
        {selectedNode && (
          <StoryNodeDetailPanel
            panelId={detailPanelId}
            node={selectedNode}
            paradigm={resolvedStory.paradigm}
            childNodes={childNodesOfSelected}
            onSelectNode={(id) => setActiveStage(id)}
            onClose={() => setActiveStage(null)}
            onNavigateTheme={handleOpenTheme}
            onNavigateCompany={handleOpenCompany}
          />
        )}

        {/* Subtle collapsible scope note / caveat */}
        {resolvedStory.caveat && (
          <details className="lvs-caveat-details">
            <summary>
              <Info size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>How to read this diagram</span>
              <ChevronDown size={14} strokeWidth={1.8} aria-hidden="true" />
            </summary>
            <p className="editorial-meta" style={{ marginTop: 6 }}>
              {normalizeRupeeText(resolvedStory.caveat)}
            </p>
          </details>
        )}
      </div>
    </section>
  );
}
