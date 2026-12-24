import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  THEME_KIND_META,
  type CompanyProfile,
  type CompanyProfileViewProps,
  type CompanyThemeMembership,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatPlainCompanyFacts,
  formatShortDate,
  formatShortSourceLabel,
  formatSubindexLabel,
  getCompanyMonogram,
  isVerbatimVerified,
  useLattice,
} from "../data/store";

type NeighborTab = "upstream" | "peers" | "downstream";

function shortThemeTitle(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 32) return trimmed;
  const first = trimmed.split(/\s*[–—:]\s*/)[0]?.trim() || trimmed;
  return first.length <= 32 ? first : `${first.slice(0, 30).trimEnd()}…`;
}

function isFinancialInstitutionIndustry(industry: string): boolean {
  return /\b(financial\s+services|bank|insurance|nbfc|broking|capital\s+markets)\b/i.test(
    industry
  );
}

export function CompanyProfileView({ symbol, fromThemeId }: CompanyProfileViewProps) {
  const {
    atlas,
    roster,
    getCompany,
    getTheme,
    getQuote,
    getCompanyMemberships,
    navigate,
    goBack,
    openCitation,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const company = getCompany(symbol);
  const { active, exited } = getCompanyMemberships(symbol);
  const fromTheme = fromThemeId ? getTheme(fromThemeId) : undefined;
  const quote = company ? getQuote(company.nseSymbol, company.isin) : getQuote(symbol);

  const [expandedThemeId, setExpandedThemeId] = useState<string | null>(null);
  const [selectedTraitId, setSelectedTraitId] = useState<string | null>(null);
  const [neighborTab, setNeighborTab] = useState<NeighborTab>("peers");

  // Group active memberships cleanly by Theme Kind ("What they sell" vs "How cash moves" vs "What could change")
  const groupedActive = useMemo(() => {
    const business: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];
    const financial: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];
    const macro: { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[] = [];

    for (const item of active) {
      if (item.theme.themeKind === "FINANCIAL_CHARACTERISTIC") {
        financial.push(item);
      } else if (item.theme.themeKind === "MACRO_SCENARIO") {
        macro.push(item);
      } else {
        business.push(item);
      }
    }

    // Put primary business theme first inside What it sells
    business.sort((a, b) => {
      const aPrim = a.member.isPrimaryBusiness ? 0 : 1;
      const bPrim = b.member.isPrimaryBusiness ? 0 : 1;
      return aPrim - bPrim;
    });

    return { business, financial, macro };
  }, [active]);

  useEffect(() => {
    if (fromThemeId && active.some((a) => a.theme.themeId === fromThemeId)) {
      setExpandedThemeId(fromThemeId);
    } else if (groupedActive.business.length > 0) {
      setExpandedThemeId(groupedActive.business[0].theme.themeId);
    } else if (active.length > 0) {
      setExpandedThemeId(active[0].theme.themeId);
    } else {
      setExpandedThemeId(null);
    }
    setSelectedTraitId(null);
  }, [symbol, fromThemeId, active, groupedActive.business]);

  const neighbors = useMemo(() => {
    const empty: Record<NeighborTab, CompanyProfile[]> = {
      upstream: [],
      peers: [],
      downstream: [],
    };
    if (!atlas || !company) return empty;

    const resolveList = (syms?: readonly string[]) =>
      (syms ?? [])
        .filter((s) => s.toUpperCase() !== company.nseSymbol.toUpperCase())
        .map((s) => getCompany(s))
        .filter((c): c is CompanyProfile => Boolean(c));

    const upstream = resolveList(company.supplyChainNeighbors?.upstream);
    const peers = resolveList(company.supplyChainNeighbors?.peers);
    const downstream = resolveList(company.supplyChainNeighbors?.downstream);

    if (peers.length === 0) {
      const seen = new Set<string>([company.nseSymbol]);
      for (const { theme } of groupedActive.business) {
        for (const m of theme.activeMembers) {
          if (seen.has(m.nseSymbol)) continue;
          const profile = getCompany(m.nseSymbol);
          if (profile) {
            seen.add(m.nseSymbol);
            peers.push(profile);
          }
          if (peers.length >= 6) break;
        }
        if (peers.length >= 6) break;
      }
    }

    if (upstream.length === 0 || downstream.length === 0) {
      const upSeen = new Set<string>([company.nseSymbol, ...upstream.map((c) => c.nseSymbol)]);
      const downSeen = new Set<string>([company.nseSymbol, ...downstream.map((c) => c.nseSymbol)]);

      for (const { theme } of groupedActive.business) {
        for (const edge of theme.valueChainEdges) {
          const target = getTheme(edge.targetThemeId);
          if (!target) continue;
          const isUp =
            edge.edgeType === "UPSTREAM_SUPPLIES" ||
            edge.edgeType === "SHARED_CAPABILITY_BRIDGE" ||
            edge.edgeType === "ENABLES_TECH";
          const isDown =
            edge.edgeType === "DOWNSTREAM_BUYS" ||
            edge.edgeType === "CO_BENEFICIARY_MACRO";

          for (const m of target.activeMembers) {
            const profile = getCompany(m.nseSymbol);
            if (!profile) continue;
            if (isUp && upstream.length < 4 && !upSeen.has(profile.nseSymbol)) {
              upSeen.add(profile.nseSymbol);
              upstream.push(profile);
            } else if (isDown && downstream.length < 4 && !downSeen.has(profile.nseSymbol)) {
              downSeen.add(profile.nseSymbol);
              downstream.push(profile);
            }
          }
        }
      }
    }

    return { upstream, peers, downstream };
  }, [atlas, company, getCompany, getTheme, groupedActive.business]);

  useEffect(() => {
    if (neighbors[neighborTab].length > 0) return;
    if (neighbors.peers.length > 0) setNeighborTab("peers");
    else if (neighbors.upstream.length > 0) setNeighborTab("upstream");
    else if (neighbors.downstream.length > 0) setNeighborTab("downstream");
  }, [neighbors, neighborTab]);

  if (!atlas || !company) {
    return (
      <div className="reading-column">
        <section className="editorial-loading-card">
          <h1 className="editorial-h2">Company not found ({symbol})</h1>
          <p className="editorial-prose" style={{ maxWidth: "44ch" }}>
            This ticker is not in the current NIFTY 500 snapshot.
          </p>
          <button type="button" className="btn-primary" onClick={goBack}>
            Back to Atlas
          </button>
        </section>
      </div>
    );
  }

  const isSavedCompany = hasSavedNote(company.nseSymbol, undefined);
  const isPendingResearch =
    company.coverageStatus === "PENDING_RESEARCH" && active.length === 0;
  const rosterDate = formatShortDate(
    roster?.effectiveDate ?? atlas.rosterMeta?.effectiveDate ?? atlas.asOfDate
  );

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  const headlineSummary =
    company.whatItDoes ||
    company.businessOverview ||
    company.businessEssence ||
    (groupedActive.business.length > 0
      ? `Active in ${groupedActive.business
          .slice(0, 3)
          .map((a) => shortThemeTitle(a.theme.name))
          .join(", ")}.`
      : `Listed NIFTY 500 issuer under ${company.legacyNseIndustry}.`);

  const secondaryOverview =
    company.whatItDoes &&
    (company.businessOverview || company.businessEssence) &&
    (company.businessOverview || company.businessEssence) !== company.whatItDoes
      ? company.businessOverview || company.businessEssence
      : null;

  // Never show industrial working-capital traits on banks/insurers/NBFCs/brokers
  const isBankOrFin = isFinancialInstitutionIndustry(company.legacyNseIndustry);
  const traitItems = isBankOrFin
    ? []
    : company.financialCharacteristics
        .filter((id) => id !== "dna_disciplined_wc")
        .map((id) => atlas.financialCharacteristicsCatalog[id])
        .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const selectedTrait = selectedTraitId
    ? atlas.financialCharacteristicsCatalog[selectedTraitId] ?? null
    : null;

  const availableNeighborTabs = (
    [
      { id: "upstream" as const, label: `Upstream (${neighbors.upstream.length})` },
      { id: "peers" as const, label: `Peers (${neighbors.peers.length})` },
      { id: "downstream" as const, label: `Downstream (${neighbors.downstream.length})` },
    ] as const
  ).filter((tab) => neighbors[tab.id].length > 0);

  const renderThemeGroup = (
    kind: ThemeKind,
    heading: string,
    items: readonly { readonly theme: ThemeCard; readonly member: CompanyThemeMembership }[]
  ) => {
    if (items.length === 0) return null;
    const kindMeta = THEME_KIND_META[kind];

    return (
      <section
        key={kind}
        aria-labelledby={`company-group-${kind}`}
        style={{ display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <h2 id={`company-group-${kind}`} className="eyebrow">
            {heading} ({items.length})
          </h2>
          {kind !== "BUSINESS_ACTIVITY" && (
            <span className={kindMeta.badgeClass} style={{ fontSize: "0.75rem", padding: "1px 8px" }}>
              {kindMeta.label}
            </span>
          )}
        </div>

        <div className={`roster-sheet ${kindMeta.cardClass}`}>
          {items.map(({ theme, member }, idx) => {
            const isOpen = expandedThemeId === theme.themeId;
            const stageLabel =
              COMMERCIAL_MATURITY_META[member.classification.commercialMaturity].label;
            const facts = formatPlainCompanyFacts(member);
            const summaryText = member.contextualThesis || member.contextThesis;
            const roleText = member.economicRole || member.roleSummary;
            const isSavedInTheme = hasSavedNote(company.nseSymbol, theme.themeId);

            return (
              <div
                key={theme.themeId}
                style={{
                  borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                }}
              >
                {/* Level 1: Business-First Responsive Row (100% Width Role on Mobile) */}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  className="company-row-layout"
                  onClick={() =>
                    setExpandedThemeId((prev) =>
                      prev === theme.themeId ? null : theme.themeId
                    )
                  }
                  style={{
                    textAlign: "left",
                    padding: "14px 16px",
                    minHeight: 62,
                    backgroundColor: isOpen ? "var(--surface-modal)" : "transparent",
                    transition: "background-color 140ms ease",
                  }}
                >
                  <div className="company-row-layout__identity">
                    <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                      {theme.name}
                    </h3>
                  </div>

                  <div className="company-row-layout__role">{roleText}</div>

                  <div className="company-row-layout__price">
                    <span className="editorial-meta" style={{ whiteSpace: "nowrap" }}>
                      {stageLabel}
                    </span>
                  </div>

                  <span className="company-row-layout__chevron" aria-hidden="true">
                    {isOpen ? (
                      <ChevronUp size={17} strokeWidth={1.85} color="var(--ink-muted)" />
                    ) : (
                      <ChevronDown size={17} strokeWidth={1.85} color="var(--ink-muted)" />
                    )}
                  </span>
                </button>

                {/* Level 2: Plain-English 3-Fact Line + 2-Sentence Summary + Honest Sources */}
                <div className="drawer-collapse" data-open={isOpen ? "true" : "false"}>
                  <div className="drawer-collapse__inner">
                    <div
                      className="inline-drawer-surface"
                      style={{ display: "flex", flexDirection: "column", gap: 12 }}
                    >
                      <div className="three-fact-line">
                        <span>{facts.source}</span>
                        <span className="three-fact-line__sep" aria-hidden="true">·</span>
                        <span>{facts.share}</span>
                        <span className="three-fact-line__sep" aria-hidden="true">·</span>
                        <span>{facts.stage}</span>
                      </div>

                      <p className="editorial-prose">{summaryText}</p>

                      {member.citations.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {member.citations.slice(0, 2).map((cit) => (
                            <button
                              key={cit.citationId}
                              type="button"
                              className="source-link-row"
                              onClick={() =>
                                openCitation({
                                  citation: cit,
                                  companyName: company.companyName,
                                  nseSymbol: company.nseSymbol,
                                  themeName: theme.name,
                                  isin: company.isin,
                                })
                              }
                            >
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 8,
                                  minWidth: 0,
                                  fontSize: "0.84rem",
                                  fontWeight: 500,
                                  color: "var(--ink-primary)",
                                }}
                              >
                                <FileText size={15} color="var(--accent-primary)" aria-hidden="true" />
                                <span
                                  style={{
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    whiteSpace: "nowrap",
                                  }}
                                >
                                  {formatShortSourceLabel(cit)}
                                </span>
                              </span>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  fontSize: "0.8125rem",
                                  color: "var(--accent-primary)",
                                  whiteSpace: "nowrap",
                                  flexShrink: 0,
                                }}
                              >
                                <span>{isVerbatimVerified(cit) ? "Excerpt" : "Summary"}</span>
                                <ArrowUpRight size={14} aria-hidden="true" />
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          flexWrap: "wrap",
                          paddingTop: 4,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        <button
                          type="button"
                          className="text-link-btn text-link-btn--compact"
                          style={{ fontSize: "0.875rem" }}
                          onClick={() =>
                            navigate(
                              {
                                view: "theme",
                                themeId: theme.themeId,
                                expandSymbol: company.nseSymbol,
                              },
                              { recordTrail: true, viaSymbol: company.nseSymbol }
                            )
                          }
                        >
                          <span>Open in {shortThemeTitle(theme.name)}</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          className="btn-ghost"
                          style={{
                            fontSize: "0.84rem",
                            color: isSavedInTheme ? "var(--accent-primary)" : "var(--ink-muted)",
                          }}
                          onClick={() =>
                            saveNote({
                              kind: "company_in_theme",
                              nseSymbol: company.nseSymbol,
                              companyName: company.companyName,
                              themeId: theme.themeId,
                              themeName: theme.name,
                              noteText: "",
                            })
                          }
                        >
                          {isSavedInTheme ? (
                            <BookmarkCheck size={15} aria-hidden="true" />
                          ) : (
                            <Bookmark size={15} aria-hidden="true" />
                          )}
                          <span>{isSavedInTheme ? "Saved" : "Save note"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Quiet Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <button
          type="button"
          className="btn-ghost"
          onClick={goBack}
          style={{ paddingInline: "2px 10px" }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>{fromTheme ? shortThemeTitle(fromTheme.name) : "Back"}</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            saveNote({
              kind: "company",
              nseSymbol: company.nseSymbol,
              companyName: company.companyName,
              noteText: "",
            })
          }
          aria-pressed={isSavedCompany}
          style={{
            color: isSavedCompany ? "var(--accent-primary)" : "var(--ink-secondary)",
          }}
        >
          {isSavedCompany ? (
            <BookmarkCheck size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Bookmark size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
          <span>{isSavedCompany ? "Saved" : "Save note"}</span>
        </button>
      </div>

      {/* Clean Company Header (Zero Candlestick Charts!) */}
      <header
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          paddingBottom: 18,
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
            <span
              className="monogram-badge monogram-badge--lg"
              style={{
                backgroundColor: "var(--accent-wash)",
                borderColor: "var(--accent-border)",
                color: "var(--accent-primary)",
              }}
            >
              {getCompanyMonogram(company.companyName, company.nseSymbol)}
            </span>
            <div style={{ minWidth: 0 }}>
              <h1 className="editorial-h1">{company.companyName}</h1>
              <p className="editorial-meta" style={{ marginTop: 3 }}>
                {company.nseSymbol}
                {company.series && company.series !== "EQ"
                  ? ` · ${company.series === "RR" ? "Office REIT" : company.series}`
                  : ""}
                {" · "}
                {formatSubindexLabel(company.niftySubindex)}
              </p>
            </div>
          </div>

          {quote && (
            <div className="quote-meta" aria-label="Secondary end-of-day price">
              <span className="quote-price" style={{ fontSize: "0.95rem" }}>
                {formatInrPrice(quote.closeInr)}
              </span>
              <span className={`quote-delta ${deltaClass}`}>
                {formatDayDelta(quote.dayChangePct)}
              </span>
              {quote.tradeDate && (
                <span className="editorial-meta" style={{ fontSize: "0.8125rem", marginTop: 1 }}>
                  {formatShortDate(quote.tradeDate)}
                </span>
              )}
            </div>
          )}
        </div>

        <p
          style={{
            margin: 0,
            fontSize: "0.97rem",
            lineHeight: 1.52,
            color: "var(--ink-primary)",
          }}
        >
          {headlineSummary}
        </p>

        {secondaryOverview && <p className="editorial-prose">{secondaryOverview}</p>}

        <p className="editorial-meta">
          Listed sector: {company.legacyNseIndustry}
          {company.geographyCorridor ? ` · ${company.geographyCorridor}` : ""}
        </p>
      </header>

      {/* Honest Pending-Research State (Decoupled from Search!) */}
      {isPendingResearch && (
        <section
          className="inset-well"
          style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: 6 }}
        >
          <p style={{ margin: 0, fontSize: "0.9375rem", fontWeight: 600, color: "var(--ink-primary)" }}>
            Research in progress
          </p>
          <p className="editorial-prose">
            {company.legalName || company.companyName} ({company.nseSymbol}) is an active NIFTY 500
            constituent as of {rosterDate}. Primary-source business themes and verified filings are
            being compiled.
          </p>
        </section>
      )}

      {/* Active Themes Separated Cleanly by Theme Kind */}
      {renderThemeGroup("BUSINESS_ACTIVITY", "What it sells", groupedActive.business)}
      {renderThemeGroup("FINANCIAL_CHARACTERISTIC", "How cash moves", groupedActive.financial)}
      {renderThemeGroup("MACRO_SCENARIO", "What could change", groupedActive.macro)}

      {/* Recently Exited Business Lines */}
      {exited.length > 0 && (
        <section aria-labelledby="exited-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 id="exited-heading" className="eyebrow">
            Recently exited ({exited.length})
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {exited.map(({ theme, member }) => (
              <article
                key={`exit-${theme.themeId}`}
                className="folio-card"
                style={{
                  borderLeft: "3px solid var(--axis-maturity-divested-ink)",
                  padding: "16px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                    {theme.name}
                  </h3>
                  <span className="editorial-meta">
                    {member.exitEffectiveDate
                      ? `Exited ${formatShortDate(member.exitEffectiveDate)}`
                      : "Divested"}
                  </span>
                </div>

                <p className="editorial-prose">
                  {member.contextualThesis || member.contextThesis}
                </p>

                {member.citations.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {member.citations.slice(0, 2).map((cit) => (
                      <button
                        key={cit.citationId}
                        type="button"
                        className="source-link-row"
                        onClick={() =>
                          openCitation({
                            citation: cit,
                            companyName: company.companyName,
                            nseSymbol: company.nseSymbol,
                            themeName: `${theme.name} (Recently exited)`,
                            isin: company.isin,
                          })
                        }
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            minWidth: 0,
                            fontSize: "0.84rem",
                            fontWeight: 500,
                            color: "var(--ink-primary)",
                          }}
                        >
                          <FileText size={15} color="var(--accent-primary)" aria-hidden="true" />
                          <span
                            style={{
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {formatShortSourceLabel(cit)}
                          </span>
                        </span>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontSize: "0.8125rem",
                            color: "var(--accent-primary)",
                            whiteSpace: "nowrap",
                            flexShrink: 0,
                          }}
                        >
                          <span>{isVerbatimVerified(cit) ? "Excerpt" : "Summary"}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {member.retainedThemeIds && member.retainedThemeIds.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "4px 12px",
                      paddingTop: 4,
                      borderTop: "1px solid var(--border-subtle)",
                    }}
                  >
                    <span className="editorial-meta">Continuing in:</span>
                    {member.retainedThemeIds.map((tid) => {
                      const retained = getTheme(tid);
                      if (!retained) return null;
                      return (
                        <button
                          key={tid}
                          type="button"
                          className="text-link-btn text-link-btn--compact"
                          style={{ fontSize: "0.84rem" }}
                          onClick={() =>
                            navigate(
                              {
                                view: "theme",
                                themeId: tid,
                                expandSymbol: company.nseSymbol,
                              },
                              { recordTrail: true, viaSymbol: company.nseSymbol }
                            )
                          }
                        >
                          <span>{shortThemeTitle(retained.name)}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Operating Traits (Industrial / Non-Financial Issuers Only) */}
      {traitItems.length > 0 && (
        <section aria-labelledby="traits-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 id="traits-heading" className="eyebrow">
            Operating traits
          </h2>

          <div className="filter-wrap-row">
            {traitItems.map((trait) => {
              const isSelected = selectedTraitId === trait.id;
              return (
                <button
                  key={trait.id}
                  type="button"
                  className="kind-badge kind-badge--financial"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedTraitId((prev) => (prev === trait.id ? null : trait.id))}
                  style={{
                    minHeight: 38,
                    padding: "5px 13px",
                    outline: isSelected ? "1.5px solid var(--accent-primary)" : undefined,
                  }}
                >
                  {trait.shortLabel}
                </button>
              );
            })}
          </div>

          {selectedTrait && (
            <div className="inset-well" style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: 4 }}>
              <p className="editorial-prose" style={{ fontSize: "0.875rem" }}>
                <strong style={{ color: "var(--ink-primary)" }}>{selectedTrait.label}:</strong>{" "}
                {selectedTrait.description}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Related Companies Across the Supply Chain */}
      {availableNeighborTabs.length > 0 && (
        <section aria-labelledby="related-companies-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <h2 id="related-companies-heading" className="eyebrow">
              Related companies
            </h2>

            {availableNeighborTabs.length > 1 && (
              <div className="segmented-control" role="tablist" aria-label="Related company groups">
                {availableNeighborTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={neighborTab === tab.id}
                    aria-pressed={neighborTab === tab.id}
                    className="segmented-control__btn"
                    onClick={() => setNeighborTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="roster-sheet">
            {neighbors[neighborTab].map((neighbor, idx) => {
              const nQuote = getQuote(neighbor.nseSymbol, neighbor.isin);
              const nDeltaClass =
                nQuote?.dayChangePct == null
                  ? "quote-delta--flat"
                  : nQuote.dayChangePct > 0
                    ? "quote-delta--positive"
                    : nQuote.dayChangePct < 0
                      ? "quote-delta--negative"
                      : "quote-delta--flat";

              return (
                <button
                  key={neighbor.nseSymbol}
                  type="button"
                  className="company-row-layout"
                  onClick={() =>
                    navigate(
                      { view: "company", symbol: neighbor.nseSymbol, fromThemeId },
                      { recordTrail: false }
                    )
                  }
                  style={{
                    textAlign: "left",
                    padding: "13px 16px",
                    minHeight: 58,
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                  }}
                >
                  <div className="company-row-layout__identity">
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                        {neighbor.companyName}
                      </span>
                      <span className="editorial-meta">{neighbor.nseSymbol}</span>
                    </div>
                  </div>

                  <div className="company-row-layout__role">
                    {neighbor.whatItDoes || neighbor.legacyNseIndustry}
                  </div>

                  <div className="company-row-layout__price">
                    {nQuote && (
                      <div className="quote-meta">
                        <span className="quote-price">{formatInrPrice(nQuote.closeInr)}</span>
                        <span className={`quote-delta ${nDeltaClass}`}>
                          {formatDayDelta(nQuote.dayChangePct)}
                        </span>
                      </div>
                    )}
                  </div>

                  <span className="company-row-layout__chevron" aria-hidden="true">
                    <ArrowRight size={15} />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
