import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Building2,
  ChevronDown,
  FileText,
  GitBranch,
  Globe2,
  History,
  Info,
  Layers,
} from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  EVIDENCE_CERTAINTY_META,
  FINANCIAL_MATERIALITY_META,
  type CompanyProfile,
  type CompanyProfileViewProps,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatMonthYear,
  formatShortDate,
  formatSourceTypeLabel,
  formatSubindexLabel,
  getCompanyMonogram,
  useLattice,
} from "../data/store";

type NeighborTab = "upstream" | "peers" | "downstream";

export function CompanyProfileView({ symbol, fromThemeId }: CompanyProfileViewProps) {
  const {
    atlas,
    getCompany,
    getTheme,
    getArchetype,
    getQuote,
    getCompanyMemberships,
    navigate,
    goBack,
    openCitation,
    openMethodology,
    saveNote,
    hasSavedNote,
  } = useLattice();

  const company = getCompany(symbol);
  const { active, exited } = getCompanyMemberships(symbol);
  const fromTheme = fromThemeId ? getTheme(fromThemeId) : undefined;
  const quote = company ? getQuote(company.nseSymbol, company.isin) : getQuote(symbol);

  const [expandedThemeId, setExpandedThemeId] = useState<string | null>(null);
  const [selectedDnaId, setSelectedDnaId] = useState<string | null>(null);
  const [neighborTab, setNeighborTab] = useState<NeighborTab>("peers");

  // Auto-expand the originating theme (or highest-maturity active theme) on mount/symbol change
  useEffect(() => {
    if (fromThemeId && active.some((a) => a.theme.themeId === fromThemeId)) {
      setExpandedThemeId(fromThemeId);
    } else if (active.length > 0) {
      setExpandedThemeId(active[0].theme.themeId);
    } else {
      setExpandedThemeId(null);
    }
    setSelectedDnaId(null);
  }, [symbol, fromThemeId, active]);

  // Build supply-chain neighbors from explicit profile links OR real co-members across themes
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

    // Gracefully backfill Peers from co-members of the company's active themes
    if (peers.length === 0) {
      const seen = new Set<string>([company.nseSymbol]);
      for (const { theme } of active) {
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

    // Backfill Upstream / Downstream from connected value-chain themes when not explicitly enumerated
    if (upstream.length === 0 || downstream.length === 0) {
      const upSeen = new Set<string>([company.nseSymbol, ...upstream.map((c) => c.nseSymbol)]);
      const downSeen = new Set<string>([company.nseSymbol, ...downstream.map((c) => c.nseSymbol)]);

      for (const { theme } of active) {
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
  }, [active, atlas, company, getCompany, getTheme]);

  // Ensure active neighbor tab always has content if one bucket is populated
  useEffect(() => {
    if (neighbors[neighborTab].length > 0) return;
    if (neighbors.peers.length > 0) setNeighborTab("peers");
    else if (neighbors.upstream.length > 0) setNeighborTab("upstream");
    else if (neighbors.downstream.length > 0) setNeighborTab("downstream");
  }, [neighbors, neighborTab]);

  if (!atlas || !company) {
    return (
      <section className="editorial-loading-card">
        <Building2 size={24} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Business profile not found ({symbol})</h1>
        <p className="editorial-prose" style={{ maxWidth: "42ch" }}>
          This NSE symbol is not yet indexed in the Stage-1 verified snapshot.
        </p>
        <button type="button" className="btn-primary" onClick={goBack}>
          Return to Atlas
        </button>
      </section>
    );
  }

  const isSavedCompany = hasSavedNote(company.nseSymbol, undefined);
  const distinctArchetypes = Array.from(
    new Set(active.map((item) => getArchetype(item.theme.archetypeId)?.name).filter(Boolean))
  );

  const deltaClass =
    quote?.dayChangePct == null
      ? "quote-delta--flat"
      : quote.dayChangePct > 0
        ? "quote-delta--positive"
        : quote.dayChangePct < 0
          ? "quote-delta--negative"
          : "quote-delta--flat";

  const essenceText =
    company.businessEssence ||
    (active.length > 0
      ? `Active across ${active.length} real-economy ${active.length === 1 ? "theme" : "themes"} in Lattice, spanning ${active
          .slice(0, 3)
          .map((a) => a.theme.name)
          .join(", ")}.`
      : `Listed NSE 500 business classified under ${company.legacyNseIndustry}.`);

  const dnaItems = company.financialCharacteristics
    .map((id) => atlas.financialCharacteristicsCatalog[id])
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const selectedDnaDef = selectedDnaId
    ? atlas.financialCharacteristicsCatalog[selectedDnaId] ?? null
    : null;

  const totalNeighbors =
    neighbors.upstream.length + neighbors.peers.length + neighbors.downstream.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Clean Top Navigation Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="btn-ghost"
          onClick={goBack}
          style={{ paddingInline: "4px 10px", minHeight: 40 }}
        >
          <ArrowLeft size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>
            {fromTheme ? `Back to ${fromTheme.name.split("&")[0].trim()}` : "Back"}
          </span>
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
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
              minHeight: 38,
              padding: "0 13px",
              fontSize: "0.81rem",
              borderColor: isSavedCompany ? "var(--accent-border)" : "var(--border-strong)",
              backgroundColor: isSavedCompany ? "var(--accent-wash)" : "var(--surface-card)",
              color: isSavedCompany ? "var(--accent-primary)" : "var(--ink-primary)",
            }}
          >
            {isSavedCompany ? (
              <BookmarkCheck size={14} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Bookmark size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
            <span>{isSavedCompany ? "Saved in Trails" : "Save Note"}</span>
          </button>
        </div>
      </div>

      {/* Editorial Monograph Business Header (ZERO Candlestick Charts!) */}
      <section
        className="folio-card"
        aria-label={`Business overview for ${company.companyName}`}
        style={{ padding: "20px 18px 18px", display: "flex", flexDirection: "column", gap: 15 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 13, minWidth: 0, flex: 1 }}>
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
              <p className="eyebrow eyebrow--accent">Full Business Map</p>
              <h1 className="editorial-h1" style={{ marginTop: 2 }}>
                {company.companyName}
              </h1>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: "0.82rem",
                  color: "var(--ink-secondary)",
                  lineHeight: 1.4,
                }}
              >
                {company.legalName}
              </p>
            </div>
          </div>

          {quote && (
            <div className="quote-meta" aria-label="Secondary end-of-day price">
              <span className="quote-price" style={{ fontSize: "0.92rem" }}>
                {formatInrPrice(quote.closeInr)}
              </span>
              <span className={`quote-delta ${deltaClass}`}>
                {formatDayDelta(quote.dayChangePct)}
              </span>
              {quote.tradeDate && (
                <span
                  style={{
                    fontSize: "0.68rem",
                    color: "var(--ink-tertiary)",
                    marginTop: 2,
                  }}
                >
                  EOD {formatShortDate(quote.tradeDate)}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Full-Width Horizontal Metadata Strip (Clean Side-by-Side on 390px) */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <span className="universe-pill">NSE: {company.nseSymbol}</span>
          <span className="universe-pill">{formatSubindexLabel(company.niftySubindex)}</span>
          {company.isin && <span className="universe-pill">{company.isin}</span>}
        </div>

        {/* Legacy NSE Industry vs Real-World Lattice Map Contrast */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 10,
            padding: "12px 14px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--surface-inset)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          <div>
            <p className="eyebrow" style={{ fontSize: "0.67rem", marginBottom: 3 }}>
              Legacy NSE Basic Industry
            </p>
            <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--ink-primary)" }}>
              {company.legacyNseIndustry}
            </div>
          </div>
          <div>
            <p className="eyebrow eyebrow--accent" style={{ fontSize: "0.67rem", marginBottom: 3 }}>
              What It Actually Powers in Lattice
            </p>
            <div style={{ fontSize: "0.86rem", fontWeight: 600, color: "var(--ink-primary)" }}>
              {active.length} active {active.length === 1 ? "theme" : "themes"}
              {exited.length > 0 ? ` · ${exited.length} archived exit` : ""}
            </div>
            {distinctArchetypes.length > 0 && (
              <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)", marginTop: 2 }}>
                {distinctArchetypes.join(" · ")}
              </div>
            )}
          </div>
        </div>

        {/* Business Essence */}
        <p className="editorial-prose" style={{ fontSize: "0.89rem", lineHeight: 1.62 }}>
          {essenceText}
        </p>

        {/* Value-Chain Position & Geography Corridor Metadata */}
        {((company.valueChainLayers && company.valueChainLayers.length > 0) ||
          company.geographyCorridor) && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              paddingTop: 10,
              borderTop: "1px solid var(--border-subtle)",
              fontSize: "0.79rem",
              color: "var(--ink-secondary)",
            }}
          >
            {company.valueChainLayers && company.valueChainLayers.length > 0 && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                <Layers size={14} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
                <span style={{ color: "var(--ink-muted)" }}>Value-chain layer:</span>
                <span style={{ fontWeight: 500 }}>{company.valueChainLayers.join(" · ")}</span>
              </div>
            )}
            {company.geographyCorridor && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Globe2 size={14} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
                <span style={{ color: "var(--ink-muted)" }}>Corridor:</span>
                <span style={{ fontWeight: 500 }}>{company.geographyCorridor}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* SECTION 1: Every Active Theme Card This Business Participates In */}
      <section
        aria-labelledby="active-themes-heading"
        style={{ display: "flex", flexDirection: "column", gap: 10 }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 id="active-themes-heading" className="eyebrow eyebrow--accent">
              Active Theme Participation ({active.length})
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: "0.8rem", color: "var(--ink-muted)" }}>
              Notice how the 3-axis classification and citations shift with each economic lens.
            </p>
          </div>
          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.78rem", minHeight: 28 }}
            onClick={openMethodology}
          >
            <Info size={13} aria-hidden="true" />
            <span>3-Axis Guide</span>
          </button>
        </div>

        <div className="roster-sheet">
          {active.map(({ theme, member }, idx) => {
            const isOpen = expandedThemeId === theme.themeId;
            const arch = getArchetype(theme.archetypeId);
            const certainty = EVIDENCE_CERTAINTY_META[member.classification.evidenceCertainty];
            const materiality =
              FINANCIAL_MATERIALITY_META[member.classification.financialMateriality];
            const maturity = COMMERCIAL_MATURITY_META[member.classification.commercialMaturity];
            const isSavedInTheme = hasSavedNote(company.nseSymbol, theme.themeId);

            return (
              <div
                key={theme.themeId}
                style={{
                  borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setExpandedThemeId((prev) =>
                      prev === theme.themeId ? null : theme.themeId
                    )
                  }
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 12,
                    backgroundColor: isOpen ? "var(--surface-modal)" : "transparent",
                    transition: "background-color 140ms ease",
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
                      <span
                        className={`pastel-pill pastel-${theme.pastelFamilyId}`}
                        style={{ fontSize: "0.7rem", padding: "2px 8px" }}
                      >
                        {arch?.name ?? "Theme"}
                      </span>
                      <span
                        className={`axis-pill axis-pill--compact ${maturity.pillClass}`}
                      >
                        {maturity.shortLabel}
                      </span>
                      <span
                        className={`axis-pill axis-pill--compact ${materiality.pillClass}`}
                      >
                        {materiality.shortLabel}
                      </span>
                    </div>

                    <h3 className="editorial-h3" style={{ fontSize: "1.08rem", fontWeight: 600 }}>
                      {theme.name}
                    </h3>

                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.82rem",
                        lineHeight: 1.45,
                        color: "var(--ink-secondary)",
                      }}
                    >
                      {member.roleSummary}
                    </p>
                  </div>

                  <ChevronDown
                    size={18}
                    strokeWidth={1.9}
                    color="var(--ink-muted)"
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      marginTop: 4,
                      transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 200ms ease",
                    }}
                  />
                </button>

                {/* Smooth Inline Contextual Filing Drawer */}
                <div className="drawer-collapse" data-open={isOpen ? "true" : "false"}>
                  <div className="drawer-collapse__inner">
                    <div
                      className="inline-drawer-surface"
                      style={{ display: "flex", flexDirection: "column", gap: 12 }}
                    >
                      {/* Full 3 Separate Classification Pills */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          <span className={`axis-pill axis-pill--compact ${certainty.pillClass}`}>
                            {certainty.label}
                          </span>
                          <span className={`axis-pill axis-pill--compact ${materiality.pillClass}`}>
                            {materiality.label}
                          </span>
                          <span className={`axis-pill axis-pill--compact ${maturity.pillClass}`}>
                            {maturity.label}
                          </span>
                        </div>
                        {member.classification.materialityScopeNote && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: "0.76rem",
                              lineHeight: 1.45,
                              color: "var(--ink-muted)",
                            }}
                          >
                            {member.classification.materialityScopeNote}
                          </p>
                        )}
                      </div>

                      {/* Contextual Thesis */}
                      <p className="editorial-prose" style={{ fontSize: "0.86rem" }}>
                        {member.contextThesis}
                      </p>

                      {/* Strictly Max 2 Primary Citations */}
                      {member.citations.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                          <p className="eyebrow" style={{ fontSize: "0.67rem" }}>
                            Primary Sources ({Math.min(member.citations.length, 2)})
                          </p>
                          {member.citations.slice(0, 2).map((cit) => (
                            <button
                              key={cit.citationId}
                              type="button"
                              className="citation-card"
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
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                  width: "100%",
                                }}
                              >
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 6,
                                    fontSize: "0.79rem",
                                    fontWeight: 600,
                                    color: "var(--ink-primary)",
                                    minWidth: 0,
                                  }}
                                >
                                  <FileText
                                    size={13}
                                    color="var(--accent-primary)"
                                    style={{ flexShrink: 0 }}
                                    aria-hidden="true"
                                  />
                                  <span
                                    style={{
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                      whiteSpace: "nowrap",
                                    }}
                                  >
                                    {formatSourceTypeLabel(cit.sourceType)} · {cit.documentTitle}
                                  </span>
                                </span>
                                <span
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 4,
                                    fontSize: "0.72rem",
                                    color: "var(--accent-primary)",
                                    flexShrink: 0,
                                  }}
                                >
                                  <span>{formatMonthYear(cit.filingDate)}</span>
                                  <ArrowUpRight size={13} aria-hidden="true" />
                                </span>
                              </div>
                              <p
                                style={{
                                  margin: 0,
                                  fontSize: "0.78rem",
                                  color: "var(--ink-secondary)",
                                  lineHeight: 1.45,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                }}
                              >
                                &ldquo;{cit.verbatimQuote}&rdquo;
                              </p>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Drawer Footer Actions */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                          flexWrap: "wrap",
                          paddingTop: 6,
                          borderTop: "1px solid var(--border-subtle)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="text-link-btn"
                            style={{ fontSize: "0.8rem" }}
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
                            <span>Explore in {theme.name.split("&")[0].trim()}</span>
                            <ArrowRight size={13} aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            className="text-link-btn"
                            style={{ fontSize: "0.79rem", color: "var(--ink-secondary)" }}
                            onClick={() =>
                              navigate(
                                { view: "value-chain", themeId: theme.themeId },
                                { recordTrail: true }
                              )
                            }
                          >
                            <GitBranch size={13} aria-hidden="true" />
                            <span>Value Chain</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn-ghost"
                          style={{
                            fontSize: "0.78rem",
                            color: isSavedInTheme ? "var(--accent-primary)" : "var(--ink-secondary)",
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
                            <BookmarkCheck size={14} aria-hidden="true" />
                          ) : (
                            <Bookmark size={14} aria-hidden="true" />
                          )}
                          <span>{isSavedInTheme ? "Saved Note" : "Save Note"}</span>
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

      {/* SECTION 2: Archived Corporate Changes / Divestitures / Demergers */}
      {exited.length > 0 && (
        <section
          aria-labelledby="archived-exits-heading"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <History size={14} strokeWidth={1.9} color="var(--axis-maturity-divested-ink)" aria-hidden="true" />
            <h2 id="archived-exits-heading" className="eyebrow">
              Archived Corporate Changes &amp; Exits ({exited.length})
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {exited.map(({ theme, member }) => (
              <article
                key={`exit-${theme.themeId}`}
                style={{
                  backgroundColor: "var(--surface-card)",
                  border: "1px solid var(--axis-maturity-divested-border)",
                  borderLeft: "3px solid var(--axis-maturity-divested-ink)",
                  borderRadius: "var(--radius-md)",
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                      {theme.name}
                    </h3>
                    <span
                      className="axis-pill axis-pill--compact axis-maturity-divested"
                      style={{ whiteSpace: "nowrap", flexShrink: 0 }}
                    >
                      {member.exitEffectiveDate
                        ? `Exited · ${formatShortDate(member.exitEffectiveDate)}`
                        : "Exited / Divested"}
                    </span>
                  </div>

                  {member.archiveBadge && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: "0.78rem",
                        lineHeight: 1.45,
                        color: "var(--axis-maturity-divested-ink)",
                        backgroundColor: "var(--axis-maturity-divested-bg)",
                        border: "1px solid var(--axis-maturity-divested-border)",
                        borderRadius: "var(--radius-sm)",
                        padding: "6px 10px",
                      }}
                    >
                      {member.archiveBadge}
                    </p>
                  )}
                </div>

                <p className="editorial-prose" style={{ fontSize: "0.84rem" }}>
                  {member.contextThesis}
                </p>

                {member.citations.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                    {member.citations.slice(0, 2).map((cit) => (
                      <button
                        key={cit.citationId}
                        type="button"
                        className="citation-card"
                        onClick={() =>
                          openCitation({
                            citation: cit,
                            companyName: company.companyName,
                            nseSymbol: company.nseSymbol,
                            themeName: `${theme.name} (Archived Exit)`,
                            isin: company.isin,
                          })
                        }
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            width: "100%",
                          }}
                        >
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "flex-start",
                              gap: 7,
                              fontSize: "0.78rem",
                              fontWeight: 600,
                              color: "var(--ink-primary)",
                              minWidth: 0,
                              flex: 1,
                              lineHeight: 1.4,
                            }}
                          >
                            <FileText
                              size={14}
                              color="var(--accent-primary)"
                              style={{ flexShrink: 0, marginTop: 2 }}
                              aria-hidden="true"
                            />
                            <span style={{ minWidth: 0 }}>{cit.documentTitle}</span>
                          </span>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: "0.72rem",
                              color: "var(--accent-primary)",
                              flexShrink: 0,
                            }}
                          >
                            <span>{formatMonthYear(cit.filingDate)}</span>
                            <ArrowUpRight size={13} aria-hidden="true" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {member.retainedThemeIds && member.retainedThemeIds.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                      Continuing operations:
                    </span>
                    {member.retainedThemeIds.map((tid) => {
                      const retained = getTheme(tid);
                      if (!retained) return null;
                      return (
                        <button
                          key={tid}
                          type="button"
                          className={`pastel-pill pastel-${retained.pastelFamilyId}`}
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
                          style={{ minHeight: 28, fontSize: "0.74rem" }}
                        >
                          <span>{retained.name.split(/\s*[,&–—:]\s*/)[0].trim()}</span>
                          <ArrowRight size={11} aria-hidden="true" />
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

      {/* SECTION 3: Financial Characteristics & Macro Sensitivities */}
      {(dnaItems.length > 0 ||
        (company.macroSensitivities && company.macroSensitivities.length > 0)) && (
        <section
          aria-labelledby="financial-dna-heading"
          className="folio-card"
          style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div>
            <h2 id="financial-dna-heading" className="eyebrow">
              Financial Characteristics &amp; Operating Traits
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: "0.78rem", color: "var(--ink-muted)" }}>
              Tap any badge for its filing-grounded definition (audited historical traits, never advisory ratings).
            </p>
          </div>

          {dnaItems.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {dnaItems.map((dna) => {
                const isSelected = selectedDnaId === dna.id;
                return (
                  <button
                    key={dna.id}
                    type="button"
                    className="pastel-pill pastel-lavender"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDnaId((prev) => (prev === dna.id ? null : dna.id))}
                    style={{
                      minHeight: 32,
                      padding: "4px 11px",
                      fontSize: "0.78rem",
                      outline: isSelected ? "1.5px solid var(--accent-primary)" : undefined,
                      fontWeight: isSelected ? 600 : 500,
                    }}
                  >
                    {dna.shortLabel}
                  </button>
                );
              })}
            </div>
          )}

          {selectedDnaDef && (
            <div
              className="inset-well"
              style={{ padding: "11px 13px", display: "flex", flexDirection: "column", gap: 4 }}
            >
              <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--ink-primary)" }}>
                {selectedDnaDef.label}
              </div>
              <p className="editorial-prose" style={{ fontSize: "0.8rem" }}>
                {selectedDnaDef.description}
              </p>
              <button
                type="button"
                className="text-link-btn"
                style={{ fontSize: "0.77rem", alignSelf: "flex-start", minHeight: 26 }}
                onClick={() =>
                  navigate({ view: "search", lenses: [selectedDnaDef.id] }, { recordTrail: false })
                }
              >
                <span>Explore other NSE 500 businesses with {selectedDnaDef.shortLabel}</span>
                <ArrowRight size={12} aria-hidden="true" />
              </button>
            </div>
          )}

          {company.macroSensitivities && company.macroSensitivities.length > 0 && (
            <div
              style={{
                paddingTop: 10,
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <span className="eyebrow" style={{ fontSize: "0.68rem" }}>
                Disclosed Macro &amp; Cycle Sensitivities
              </span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {company.macroSensitivities.map((item) => (
                  <span key={item} className="universe-pill" style={{ padding: "3px 10px" }}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SECTION 4: Value-Chain Neighbors */}
      {totalNeighbors > 0 && (
        <section
          aria-labelledby="neighbors-heading"
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <h2 id="neighbors-heading" className="eyebrow">
              Value-Chain Neighbors
            </h2>

            <div className="segmented-control" role="tablist" aria-label="Value-chain neighbor groups">
              {(
                [
                  { id: "upstream", label: `Upstream (${neighbors.upstream.length})` },
                  { id: "peers", label: `Peers (${neighbors.peers.length})` },
                  { id: "downstream", label: `Downstream (${neighbors.downstream.length})` },
                ] as const
              )
                .filter((tab) => neighbors[tab.id].length > 0)
                .map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={neighborTab === tab.id}
                    className="segmented-control__btn"
                    aria-pressed={neighborTab === tab.id}
                    onClick={() => setNeighborTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
            </div>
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
                  onClick={() =>
                    navigate(
                      { view: "company", symbol: neighbor.nseSymbol, fromThemeId },
                      { recordTrail: false }
                    )
                  }
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "12px 15px",
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    minHeight: 58,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                    <span className="monogram-badge">
                      {getCompanyMonogram(neighbor.companyName, neighbor.nseSymbol)}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: "0.92rem",
                          fontWeight: 600,
                          color: "var(--ink-primary)",
                        }}
                      >
                        {neighbor.companyName}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--ink-muted)",
                          marginTop: 2,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {neighbor.nseSymbol} · {neighbor.legacyNseIndustry}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                    {nQuote && (
                      <div className="quote-meta">
                        <span className="quote-price">{formatInrPrice(nQuote.closeInr)}</span>
                        <span className={`quote-delta ${nDeltaClass}`}>
                          {formatDayDelta(nQuote.dayChangePct)}
                        </span>
                      </div>
                    )}
                    <ArrowRight size={15} color="var(--ink-tertiary)" aria-hidden="true" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
