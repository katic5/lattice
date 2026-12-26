import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, FileText, Plus, Search, X } from "lucide-react";
import {
  THEME_KIND_META,
  type EnhancedSearchCompanyResult,
  type SearchThemeBadge,
  type SearchViewProps,
  type ThemeCard,
  type ThemeKind,
} from "../data/types";
import {
  SUPERTHEME_SKETCH_MAP,
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  formatShortSourceLabel,
  isBlender3dAsset,
  normalizeIndianCurrencyDisplay,
  resolveAssetUrl,
  serializeRouteToHash,
  useLattice,
} from "../data/store";
import {
  SEARCH_STATUS,
  type SearchCompanyResult,
  type SearchSuperthemeResult,
  type SearchThemeResult,
} from "../data/searchEngine";
import { CompanyLogo } from "../components/CompanyLogo";

interface ZeroStatePrompt {
  readonly id: string;
  readonly question: string;
  readonly query?: string;
  readonly themeId?: string;
}

const DEFAULT_DISCOVERY_PROMPTS: readonly ZeroStatePrompt[] = [
  {
    id: "p_train_brakes",
    question: "Companies manufacturing railway brakes",
    query: "Companies manufacturing railway brakes",
  },
  {
    id: "p_sip",
    question: "Who earns a fee when you start a SIP?",
    query: "SIP",
  },
  {
    id: "p_water",
    question: "Which businesses address water scarcity and wastewater?",
    query: "Water scarcity",
  },
  {
    id: "p_rates",
    question: "How do changing interest rates ripple through listed businesses?",
    query: "Interest rates",
  },
  {
    id: "p_cash_before_delivery",
    question: "Which businesses collect cash before delivering?",
    query: "customers pay first",
  },
  {
    id: "p_reinsurance",
    question: "Who insures the insurer?",
    query: "reinsurance",
  },
];

const QUICK_SEARCH_TOPICS: readonly string[] = [
  "Robotics",
  "Urbanisation",
  "Copper",
  "Water scarcity",
  "Interest rates",
  "Data centres",
  "Cupid",
  "Sona Comstar",
  "Companies manufacturing railway brakes",
];

function formatDisplayText(text: string): string {
  return normalizeIndianCurrencyDisplay(text)
    .replace(/\bOB\b/g, "order book")
    .replace(/\bEBLR\b/g, "repo-linked lending rate")
    .replace(/\bMTM\b/g, "mark-to-market")
    .replace(/\bHFCs\b/g, "housing finance companies")
    .replace(/\bHFC\b/g, "housing finance company")
    .replace(/\bEOP\b/g, "period-end");
}

function displayThemeLabel(shortName?: string | null, fullName?: string): string {
  return (shortName && shortName.trim()) || (fullName && fullName.trim()) || "";
}

function getKindMeta(kind?: string) {
  if (kind === "FINANCIAL_CHARACTERISTIC") return THEME_KIND_META.FINANCIAL_CHARACTERISTIC;
  if (kind === "MACRO_SCENARIO") return THEME_KIND_META.MACRO_SCENARIO;
  return THEME_KIND_META.BUSINESS_ACTIVITY;
}

/**
 * Technical Editorial Ink thumbnail blending seamlessly onto pure #FFFFFF / #F7F4EE.
 * Omits artwork completely when `src` is empty (typography mode).
 */
function SearchThumbImage({
  src,
  fallbackSrc,
  width,
  height,
}: {
  readonly src: string;
  readonly fallbackSrc?: string;
  readonly width: number;
  readonly height: number;
}) {
  const resolvedSrc = src ? resolveAssetUrl(src) : "";
  const resolvedFallback = fallbackSrc ? resolveAssetUrl(fallbackSrc) : undefined;
  const initialSrc =
    resolvedSrc && !isBlender3dAsset(resolvedSrc)
      ? resolvedSrc
      : resolvedFallback || resolvedSrc;
  const [activeSrc, setActiveSrc] = useState(initialSrc);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveSrc(initialSrc);
    setFailed(false);
  }, [initialSrc]);

  if (!activeSrc || failed) return null;

  const isLegacy3d = isBlender3dAsset(activeSrc);

  return (
    <div
      style={{
        width,
        height,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={activeSrc}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className={isLegacy3d ? "illustration-3d" : "illustration-editorial"}
        onError={() => {
          if (resolvedFallback && activeSrc !== resolvedFallback) {
            setActiveSrc(resolvedFallback);
          } else {
            setFailed(true);
          }
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          mixBlendMode: isLegacy3d ? "normal" : "multiply",
        }}
      />
    </div>
  );
}

// Preserves typed query & active theme filters across result -> Back navigation
let lastSearchSession: { query: string; themeIds: string[] } | null = null;

export function SearchView({ initialQuery, initialLenses }: SearchViewProps) {
  const {
    atlas,
    roster,
    search,
    getTheme,
    getThemeSketch,
    getThemeCompanyCountSummary,
    getCompany,
    getCompanyLogoPath,
    getCompanyMemberships,
    getQuote,
    navigate,
    rememberViewContext,
    getRememberedViewContext,
    openCitation,
    resolveThemeId,
  } = useLattice();

  const initialLensesKeyForLookup = (initialLenses ?? []).join(",");
  const initialRemembered = useMemo(
    () =>
      getRememberedViewContext(
        `search:${initialQuery ?? ""}::${initialLensesKeyForLookup}`
      ),
    [getRememberedViewContext, initialLensesKeyForLookup, initialQuery]
  );

  const [rawQuery, setRawQuery] = useState<string>(
    () => initialQuery ?? initialRemembered?.searchQuery ?? lastSearchSession?.query ?? ""
  );
  const [pinnedThemeIds, setPinnedThemeIds] = useState<string[]>(() =>
    initialLenses !== undefined
      ? initialLenses.filter((id) => id.startsWith("thm_"))
      : initialRemembered?.filters
        ? [...initialRemembered.filters].filter((id) => id.startsWith("thm_"))
        : lastSearchSession?.themeIds ?? []
  );
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setRawQuery(initialQuery);
    }
  }, [initialQuery]);

  // §12 / #20 Fix: Key lenses sync strictly on primitive string, never on array ref identity
  const initialLensesKey = initialLenses ? initialLenses.join(",") : null;
  useEffect(() => {
    if (initialLensesKey !== null) {
      setPinnedThemeIds(
        initialLensesKey
          .split(",")
          .filter((id) => id.startsWith("thm_"))
      );
    }
  }, [initialLensesKey]);

  const liveThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    return atlas.themes.filter((t) => t.status !== "REJECTED" && t.status !== "PENDING");
  }, [atlas]);

  const filterCandidatesByKind = useMemo(() => {
    const business: ThemeCard[] = [];
    const financial: ThemeCard[] = [];
    const macro: ThemeCard[] = [];
    for (const t of liveThemes) {
      if (t.themeKind === "FINANCIAL_CHARACTERISTIC") financial.push(t);
      else if (t.themeKind === "MACRO_SCENARIO") macro.push(t);
      else business.push(t);
    }
    return {
      business: business.slice(0, 12),
      financial: financial.slice(0, 8),
      macro: macro.slice(0, 8),
    };
  }, [liveThemes]);

  const resolvedFilterThemeIds = useMemo(
    () => Array.from(new Set(pinnedThemeIds.map((id) => resolveThemeId(id)))),
    [pinnedThemeIds, resolveThemeId]
  );

  // Full ReturnContext persistence: keep session cache, store context & URL hash synced
  const lensesSyncKey = resolvedFilterThemeIds.join(",");
  useEffect(() => {
    const cleanQuery = rawQuery.trim();
    lastSearchSession =
      cleanQuery.length > 0 || resolvedFilterThemeIds.length > 0
        ? { query: rawQuery, themeIds: resolvedFilterThemeIds }
        : null;
    if (typeof window === "undefined") return;
    const syncedHash = serializeRouteToHash({
      view: "search",
      query: cleanQuery || undefined,
      lenses: resolvedFilterThemeIds.length > 0 ? resolvedFilterThemeIds : undefined,
    });
    if (window.location.hash !== syncedHash) {
      window.history.replaceState(null, "", syncedHash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawQuery, lensesSyncKey]);

  const hasActiveSearch = rawQuery.trim().length > 0 || resolvedFilterThemeIds.length > 0;

  // Execute the production isomorphic search engine with V6 4-tier exposure classification
  const searchResult = useMemo(() => {
    if (!hasActiveSearch) return null;
    return search(rawQuery, {
      filters:
        resolvedFilterThemeIds.length > 0
          ? { themeIds: resolvedFilterThemeIds }
          : undefined,
      maxCompanies: 25,
      maxThemes: 12,
      maxSuggestions: 5,
    });
  }, [hasActiveSearch, rawQuery, resolvedFilterThemeIds, search]);

  const discoveryPrompts: readonly ZeroStatePrompt[] = useMemo(() => {
    if (atlas?.curatedDiscoveryPrompts && atlas.curatedDiscoveryPrompts.length > 0) {
      return atlas.curatedDiscoveryPrompts.map((p) => ({
        id: p.promptId,
        question: formatDisplayText(p.question),
        query: p.searchQuery,
        themeId: p.searchQuery ? undefined : p.targetThemeIds?.[0],
      }));
    }
    return DEFAULT_DISCOVERY_PROMPTS;
  }, [atlas]);

  const toggleThemeFilter = (themeId: string) => {
    const canonical = resolveThemeId(themeId);
    setPinnedThemeIds((prev) =>
      prev.includes(canonical) ? prev.filter((x) => x !== canonical) : [...prev, canonical]
    );
  };

  const clearAll = () => {
    lastSearchSession = null;
    setRawQuery("");
    setPinnedThemeIds([]);
  };

  const buildSearchReturnContext = (selectedSymbol?: string) => {
    const y = typeof window !== "undefined" ? window.scrollY : 0;
    const cleanQuery = rawQuery.trim() || undefined;
    const activeFilters = resolvedFilterThemeIds.length > 0 ? resolvedFilterThemeIds : undefined;
    const ctx = {
      fromOrigin: "search" as const,
      fromLabel: "Search",
      searchQuery: cleanQuery,
      filters: activeFilters,
      selectedCompanySymbol: selectedSymbol ?? null,
      scrollY: y,
    };
    rememberViewContext(
      `search:${cleanQuery ?? ""}::${(activeFilters ?? []).join(",")}`,
      ctx
    );
    return ctx;
  };

  const openCompanyFromSearch = (symbol: string) => {
    const returnContext = buildSearchReturnContext(symbol);
    navigate(
      {
        view: "company",
        symbol,
        fromOrigin: "search",
        fromLabel: "Search",
        fromSearchQuery: returnContext.searchQuery,
        fromScrollY: returnContext.scrollY,
      },
      {
        recordTrail: false,
        fromOrigin: "search",
        fromLabel: "Search",
        fromScrollY: returnContext.scrollY,
        returnContext,
      }
    );
  };

  const rosterCount =
    roster?.issuers.length ?? atlas?.rosterMeta?.totalIssuers ?? atlas?.companies.length ?? 500;
  const effectiveDateLabel = formatShortDate(
    searchResult?.effectiveDate ?? roster?.effectiveDate ?? atlas?.asOfDate
  );

  const renderSuperthemesBlock = (
    superthemes?: readonly SearchSuperthemeResult[],
    headingLabel = "Superthemes"
  ) => {
    if (!superthemes || superthemes.length === 0) return null;
    return (
      <section
        aria-labelledby="search-superthemes-heading"
        style={{ display: "flex", flexDirection: "column", gap: 8 }}
      >
        <h2 id="search-superthemes-heading" className="eyebrow">
          {headingLabel} ({superthemes.length})
        </h2>
        <div className="roster-sheet">
          {superthemes.map((sup, idx) => {
            const supAsset = SUPERTHEME_SKETCH_MAP[sup.id];
            const rawHeroSrc = supAsset?.src || sup.heroIllustration || "";
            const heroSrc = rawHeroSrc ? resolveAssetUrl(rawHeroSrc) : "";
            const fallbackSrc = supAsset?.fallbackSrc
              ? resolveAssetUrl(supAsset.fallbackSrc)
              : undefined;
            return (
              <button
                key={sup.id}
                type="button"
                onClick={() => {
                  const returnContext = buildSearchReturnContext();
                  navigate(
                    { view: "supertheme", superthemeId: sup.slug || sup.id },
                    {
                      recordTrail: false,
                      fromOrigin: "search",
                      fromLabel: "Search",
                      fromScrollY: returnContext.scrollY,
                      returnContext,
                    }
                  );
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "13px 16px",
                  minHeight: 68,
                  borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <SearchThumbImage
                  src={heroSrc}
                  fallbackSrc={fallbackSrc}
                  width={60}
                  height={45}
                />

                <div
                  style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 3 }}
                >
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                    <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                      {sup.title}
                    </h3>
                    <span className="editorial-meta" style={{ fontSize: "0.78rem" }}>
                      {sup.themeCount} {sup.themeCount === 1 ? "theme" : "themes"}
                    </span>
                  </div>
                  <p
                    className="no-truncate-prose"
                    style={{
                      margin: 0,
                      fontSize: "0.875rem",
                      lineHeight: 1.46,
                      color: "var(--ink-secondary)",
                    }}
                  >
                    {formatDisplayText(sup.oneLineIntro)}
                  </p>
                </div>

                <ArrowRight
                  size={15}
                  color="var(--accent-primary)"
                  style={{ flexShrink: 0 }}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const renderThemeRow = (theme: SearchThemeResult, idx: number, isSubthemeList = false) => {
    const kindMeta = getKindMeta(theme.themeKind);
    const fullTheme = getTheme(theme.themeId);
    const sketch = fullTheme ? getThemeSketch(fullTheme) : null;
    const isTypographyMode =
      !sketch ||
      sketch.mode === "typography" ||
      !sketch.src ||
      theme.themeKind === "FINANCIAL_CHARACTERISTIC";

    const countSummary = getThemeCompanyCountSummary(theme.themeId);
    const countLabel =
      countSummary.networkCount > 0
        ? countSummary.headerLabel
        : theme.activeCount > 0
          ? `${theme.activeCount} ${theme.activeCount === 1 ? "company" : "companies"}`
          : null;

    return (
      <button
        key={`${isSubthemeList ? "sub-" : ""}${theme.themeId}`}
        type="button"
        onClick={() => {
          const returnContext = buildSearchReturnContext();
          navigate(
            { view: "theme", themeId: theme.themeId },
            {
              recordTrail: true,
              fromOrigin: "search",
              fromLabel: "Search",
              fromScrollY: returnContext.scrollY,
              returnContext,
            }
          );
        }}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "13px 16px",
          minHeight: 62,
          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        {!isTypographyMode && sketch && (
          <SearchThumbImage
            src={sketch.src}
            fallbackSrc={sketch.fallbackSrc}
            width={54}
            height={40}
          />
        )}

        <div style={{ minWidth: 0, flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "4px 10px", flexWrap: "wrap" }}>
            <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
              {theme.name}
            </h3>
            {theme.themeKind !== "BUSINESS_ACTIVITY" && (
              <span
                className={kindMeta.badgeClass}
                style={{ fontSize: "0.74rem", padding: "1px 8px" }}
              >
                {kindMeta.shortLabel}
              </span>
            )}
            {countLabel && (
              <span className="editorial-meta tabular-nums" style={{ fontSize: "0.78rem" }}>
                {countLabel}
              </span>
            )}
          </div>
          <p
            className="no-truncate-prose"
            style={{
              margin: 0,
              fontSize: "0.875rem",
              lineHeight: 1.46,
              color: "var(--ink-secondary)",
            }}
          >
            {formatDisplayText(theme.shortThesis || theme.oneLineThesis)}
          </p>
        </div>

        <ArrowRight
          size={15}
          color="var(--accent-primary)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
      </button>
    );
  };

  const renderCompanyCard = (
    company: EnhancedSearchCompanyResult | SearchCompanyResult,
    idx: number,
    options?: { readonly isFormer?: boolean }
  ) => {
    const enhanced = company as EnhancedSearchCompanyResult;
    const isFormer = Boolean(options?.isFormer || enhanced.exposureTier === "former");
    const quote = getQuote(company.nseSymbol, company.isin);
    const fullProfile = getCompany(company.nseSymbol);
    const memberships = getCompanyMemberships(company.nseSymbol);
    const primaryThemeIds = new Set(
      memberships.active
        .filter((m) => m.member.isPrimaryBusiness)
        .map((m) => m.theme.themeId)
    );

    const deltaClass =
      quote?.dayChangePct == null
        ? "quote-delta--flat"
        : quote.dayChangePct > 0
          ? "quote-delta--positive"
          : quote.dayChangePct < 0
            ? "quote-delta--negative"
            : "quote-delta--flat";

    const isPending = company.researchStatus === "PENDING_RESEARCH";

    // V6 P0: Always surface matched theme tags FIRST via `orderedThemeBadges`
    const orderedBadges: readonly SearchThemeBadge[] = (() => {
      if (enhanced.orderedThemeBadges && enhanced.orderedThemeBadges.length > 0) {
        return enhanced.orderedThemeBadges.slice(0, 6);
      }
      const matchedSet = new Set(enhanced.matchedThemeIds ?? []);
      const businessThemes = [...company.activeThemes]
        .filter((t) => t.themeKind === "BUSINESS_ACTIVITY" || !t.themeKind)
        .sort((a, b) => {
          const aMatch = matchedSet.has(a.themeId) ? 0 : 1;
          const bMatch = matchedSet.has(b.themeId) ? 0 : 1;
          if (aMatch !== bMatch) return aMatch - bMatch;
          const aPrim = primaryThemeIds.has(a.themeId) ? 0 : 1;
          const bPrim = primaryThemeIds.has(b.themeId) ? 0 : 1;
          return aPrim - bPrim;
        });
      const secondaryThemes = company.activeThemes.filter(
        (t) => t.themeKind && t.themeKind !== "BUSINESS_ACTIVITY"
      );
      return [...businessThemes, ...secondaryThemes].slice(0, 6).map((t) => {
        const fullTheme = getTheme(t.themeId);
        return {
          themeId: t.themeId,
          themeName: displayThemeLabel(
            fullTheme?.shortName || t.shortName,
            fullTheme?.name || t.themeName
          ),
          isMatched: matchedSet.has(t.themeId),
        };
      });
    })();

    const totalActiveCount = searchResult ? searchResult.companies.length : 0;
    const showPerThemeRoles =
      !isFormer && company.matchTier <= 2 && totalActiveCount > 0 && totalActiveCount <= 3;

    const headlineRole = formatDisplayText(
      isFormer
        ? enhanced.exitReason || company.matchedRole || fullProfile?.whatItDoes || company.nseIndustry
        : company.matchTier <= 2 || showPerThemeRoles
          ? fullProfile?.whatItDoes ||
              company.businessEssence ||
              company.matchedRole ||
              company.nseIndustry
          : company.matchedRole ||
              fullProfile?.whatItDoes ||
              company.businessEssence ||
              company.nseIndustry
    );

    // Optional filing citation for Former / Exited exposure cards
    const formerExitCitation = (() => {
      if (!isFormer) return null;
      const exitedThemeId = company.exitedThemes?.[0]?.themeId || enhanced.matchedThemeIds?.[0];
      if (!exitedThemeId) return null;
      const themeObj = getTheme(exitedThemeId);
      const exitedMember = themeObj?.exitedOrDivested.find(
        (m) => m.nseSymbol.toUpperCase() === company.nseSymbol.toUpperCase()
      );
      const cit = exitedMember?.citations[0];
      if (!cit || !exitedMember || !themeObj) return null;
      return { cit, exitedMember, themeName: themeObj.name };
    })();

    return (
      <article
        key={`${isFormer ? "former-" : ""}${company.companyId || company.nseSymbol}`}
        data-company-symbol={company.nseSymbol}
        data-exposure-tier={enhanced.exposureTier ?? (isFormer ? "former" : "direct")}
        style={{
          padding: "14px 16px",
          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
          borderLeft: isFormer ? "3px solid var(--axis-maturity-divested-ink)" : undefined,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <button
          type="button"
          className="company-row-layout"
          onClick={() => openCompanyFromSearch(company.nseSymbol)}
          style={{ textAlign: "left", minHeight: 48 }}
        >
          <div className="company-row-layout__identity">
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <CompanyLogo
                symbol={company.nseSymbol}
                name={company.displayName}
                size="sm"
                logoPath={getCompanyLogoPath(company.nseSymbol)}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  flexWrap: "wrap",
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    fontSize: "0.97rem",
                    fontWeight: 600,
                    color: "var(--ink-primary)",
                  }}
                >
                  {company.displayName}
                </span>
                <span className="editorial-meta">{company.nseSymbol}</span>
                {isFormer && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "1px 8px",
                      borderRadius: "var(--radius-pill)",
                      fontSize: "0.72rem",
                      fontWeight: 500,
                      backgroundColor: "var(--axis-maturity-divested-bg)",
                      color: "var(--axis-maturity-divested-ink)",
                      border: "1px solid var(--axis-maturity-divested-border)",
                    }}
                  >
                    Exited
                    {enhanced.exitDate ? ` · ${formatShortDate(enhanced.exitDate)}` : ""}
                  </span>
                )}
                {company.series && company.series !== "EQ" && (
                  <span
                    className="editorial-meta"
                    style={{
                      fontSize: "0.72rem",
                      padding: "1px 7px",
                      borderRadius: "var(--radius-pill)",
                      backgroundColor: "var(--surface-inset)",
                    }}
                  >
                    {company.series === "RR" ? "Office REIT" : company.series}
                  </span>
                )}
                {isPending && (
                  <span
                    className="editorial-meta"
                    style={{
                      fontSize: "0.72rem",
                      padding: "1px 7px",
                      borderRadius: "var(--radius-pill)",
                      backgroundColor: "var(--surface-inset)",
                    }}
                  >
                    Research in progress
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="company-row-layout__role no-truncate-prose">{headlineRole}</div>

          <div className="company-row-layout__price">
            {quote && (
              <div className="quote-meta" aria-label="Latest stock close">
                <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
                <span className={`quote-delta ${deltaClass}`}>
                  {formatDayDelta(quote.dayChangePct)}
                </span>
              </div>
            )}
          </div>

          <span className="company-row-layout__chevron" aria-hidden="true">
            <ArrowRight size={15} />
          </span>
        </button>

        {formerExitCitation && (
          <button
            type="button"
            className="source-link-row"
            onClick={() =>
              openCitation({
                citation: formerExitCitation.cit,
                companyName: formerExitCitation.exitedMember.companyName,
                nseSymbol: formerExitCitation.exitedMember.nseSymbol,
                themeName: formerExitCitation.themeName,
                isin: formerExitCitation.exitedMember.isin,
              })
            }
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                minWidth: 0,
                fontSize: "0.82rem",
                fontWeight: 500,
                color: "var(--ink-primary)",
              }}
            >
              <FileText size={14} color="var(--accent-primary)" aria-hidden="true" />
              <span className="no-truncate-prose">
                {formatShortSourceLabel(formerExitCitation.cit)}
              </span>
            </span>
            <ArrowUpRight size={14} color="var(--accent-primary)" aria-hidden="true" />
          </button>
        )}

        {orderedBadges.length > 0 &&
          (showPerThemeRoles ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                paddingTop: 6,
                borderTop: "1px solid var(--border-subtle)",
              }}
            >
              {orderedBadges.map((badge) => {
                const matchedActive = company.activeThemes.find((t) => t.themeId === badge.themeId);
                const roleLine = formatDisplayText(
                  matchedActive?.economicRole || matchedActive?.roleSummary || ""
                );
                const kindMeta = getKindMeta(matchedActive?.themeKind);
                const fullTheme = getTheme(badge.themeId);
                const themeTitle = displayThemeLabel(
                  fullTheme?.name || badge.themeName,
                  fullTheme?.shortName || badge.themeName
                );
                return (
                  <button
                    key={`${company.nseSymbol}-${badge.themeId}`}
                    type="button"
                    onClick={() => {
                      const returnContext = buildSearchReturnContext(company.nseSymbol);
                      navigate(
                        {
                          view: "theme",
                          themeId: badge.themeId,
                          expandSymbol: company.nseSymbol,
                        },
                        {
                          recordTrail: true,
                          viaSymbol: company.nseSymbol,
                          fromOrigin: "search",
                          fromLabel: "Search",
                          fromScrollY: returnContext.scrollY,
                          returnContext,
                        }
                      );
                    }}
                    style={{
                      width: "100%",
                      minHeight: 42,
                      padding: "6px 0",
                      textAlign: "left",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}
                      >
                        <span
                          className={badge.isMatched ? "search-theme-tag--matched" : undefined}
                          style={
                            badge.isMatched
                              ? {
                                  display: "inline-flex",
                                  alignItems: "center",
                                  padding: "1px 9px",
                                  borderRadius: "var(--radius-pill)",
                                  border: "1px solid var(--accent-primary)",
                                  fontSize: "0.84rem",
                                }
                              : {
                                  fontSize: "0.875rem",
                                  fontWeight: 600,
                                  color: "var(--accent-primary)",
                                }
                          }
                        >
                          {themeTitle}
                        </span>
                        {matchedActive?.themeKind &&
                          matchedActive.themeKind !== "BUSINESS_ACTIVITY" && (
                            <span
                              className={kindMeta.badgeClass}
                              style={{ fontSize: "0.72rem", padding: "1px 7px" }}
                            >
                              {kindMeta.shortLabel}
                            </span>
                          )}
                      </div>
                      {roleLine && (
                        <p className="editorial-meta no-truncate-prose" style={{ marginTop: 1 }}>
                          {roleLine}
                        </p>
                      )}
                    </div>
                    <ArrowRight
                      size={14}
                      color="var(--accent-primary)"
                      style={{ flexShrink: 0 }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "6px 10px",
              }}
            >
              {orderedBadges.map((badge) => {
                const isHighlighted =
                  badge.isMatched || resolvedFilterThemeIds.includes(badge.themeId);
                return (
                  <button
                    key={`${company.nseSymbol}-${badge.themeId}`}
                    type="button"
                    data-matched-theme={badge.isMatched ? "true" : undefined}
                    className={
                      isHighlighted
                        ? "universe-pill search-theme-tag--matched"
                        : "text-link-btn text-link-btn--compact"
                    }
                    onClick={() => {
                      const returnContext = buildSearchReturnContext(company.nseSymbol);
                      navigate(
                        {
                          view: "theme",
                          themeId: badge.themeId,
                          expandSymbol: isFormer ? undefined : company.nseSymbol,
                        },
                        {
                          recordTrail: true,
                          viaSymbol: company.nseSymbol,
                          fromOrigin: "search",
                          fromLabel: "Search",
                          fromScrollY: returnContext.scrollY,
                          returnContext,
                        }
                      );
                    }}
                    style={
                      isHighlighted
                        ? {
                            fontSize: "0.78rem",
                            padding: "2px 10px",
                            minHeight: 28,
                          }
                        : {
                            fontSize: "0.8125rem",
                            color: "var(--ink-muted)",
                            fontWeight: 500,
                          }
                    }
                  >
                    <span>{badge.themeName}</span>
                  </button>
                );
              })}
            </div>
          ))}
      </article>
    );
  };

  const renderThemesBlock = (
    themes: readonly SearchThemeResult[],
    subthemes: readonly SearchThemeResult[]
  ) => {
    const shownThemeIds = new Set(themes.map((t) => resolveThemeId(t.themeId)));
    const distinctSubthemes = subthemes.filter(
      (st) => !shownThemeIds.has(resolveThemeId(st.themeId))
    );
    if (themes.length === 0 && distinctSubthemes.length === 0) return null;
    return (
      <>
        {themes.length > 0 && (
          <section
            aria-labelledby="search-themes-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h2 id="search-themes-heading" className="eyebrow">
              Themes ({themes.length})
            </h2>
            <div className="roster-sheet">
              {themes.map((t, idx) => renderThemeRow(t, idx))}
            </div>
          </section>
        )}

        {distinctSubthemes.length > 0 && (
          <section
            aria-labelledby="search-subthemes-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h2 id="search-subthemes-heading" className="eyebrow">
              Subthemes ({distinctSubthemes.length})
            </h2>
            <div className="roster-sheet">
              {distinctSubthemes.map((t, idx) => renderThemeRow(t, idx, true))}
            </div>
          </section>
        )}
      </>
    );
  };

  const renderTierSection = (
    tierKey: "direct" | "emerging" | "related" | "former",
    companies: readonly EnhancedSearchCompanyResult[],
    title: string,
    subtitle: string
  ) => {
    if (companies.length === 0) return null;
    const headingId = `search-tier-${tierKey}-heading`;
    return (
      <section
        aria-labelledby={headingId}
        className="search-tier-section"
        data-search-tier={tierKey}
      >
        <div className="search-tier-heading">
          <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            <h2 id={headingId} className="eyebrow">
              {title} ({companies.length})
            </h2>
            <p className="editorial-meta no-truncate-prose" style={{ fontSize: "0.8rem" }}>
              {subtitle}
            </p>
          </div>
        </div>
        <div className="roster-sheet">
          {companies.map((c, idx) =>
            renderCompanyCard(c, idx, { isFormer: tierKey === "former" })
          )}
        </div>
      </section>
    );
  };

  // Deduplicate legacy archival notices against symbols already rendered in `formerExposure`
  const formerSymbolSet = useMemo(() => {
    const set = new Set<string>();
    for (const c of searchResult?.formerExposure ?? []) {
      set.add(c.nseSymbol.toUpperCase());
    }
    return set;
  }, [searchResult]);

  const unshownArchivalNotices = useMemo(
    () =>
      (searchResult?.archivalNotices ?? []).filter(
        (n) => !formerSymbolSet.has(n.nseSymbol.toUpperCase())
      ),
    [formerSymbolSet, searchResult]
  );

  return (
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Clean Natural-Language Search Bar (320px Safe — Zero Placeholder Clipping) */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="home-search-field search-bar" style={{ minWidth: 0 }}>
          <Search
            size={17}
            strokeWidth={1.8}
            color="var(--ink-muted)"
            style={{ flexShrink: 0 }}
            aria-hidden="true"
          />
          <label htmlFor="lattice-search-input" className="sr-only">
            Search all {rosterCount} NIFTY 500 companies, symbols, superthemes, themes, or business activities
          </label>
          <input
            id="lattice-search-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            role="searchbox"
            className="home-search-input"
            style={{ minWidth: 0, width: "100%" }}
            value={rawQuery}
            onChange={(e) => setRawQuery(e.target.value)}
            placeholder="Search companies or themes"
            autoComplete="off"
            spellCheck={false}
          />

          {hasActiveSearch && (
            <button
              type="button"
              onClick={clearAll}
              aria-label="Clear search"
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
          )}
        </div>

        {/* Active Theme Filters Row */}
        {(resolvedFilterThemeIds.length > 0 || hasActiveSearch) && (
          <div className="filter-wrap-row" aria-label="Active theme filters">
            {resolvedFilterThemeIds.map((tid) => {
              const t = getTheme(tid);
              const kindMeta = getKindMeta(t?.themeKind);
              return (
                <span
                  key={tid}
                  className={kindMeta.badgeClass}
                  style={{
                    minHeight: 38,
                    padding: "4px 6px 4px 12px",
                    gap: 6,
                    fontWeight: 600,
                  }}
                >
                  <span>{displayThemeLabel(t?.shortName, t?.name) || tid}</span>
                  <button
                    type="button"
                    onClick={() => toggleThemeFilter(tid)}
                    aria-label={`Remove ${t?.name ?? tid} filter`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                    }}
                  >
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </span>
              );
            })}

            <button
              type="button"
              onClick={() => setIsFilterOpen((v) => !v)}
              aria-expanded={isFilterOpen}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                minHeight: 38,
                padding: "4px 12px",
                borderRadius: "var(--radius-pill)",
                border: "1px dashed var(--border-strong)",
                backgroundColor: isFilterOpen ? "var(--accent-wash)" : "transparent",
                color: isFilterOpen ? "var(--accent-primary)" : "var(--ink-secondary)",
                fontSize: "0.8125rem",
                fontWeight: 500,
              }}
            >
              <Plus size={14} strokeWidth={2} aria-hidden="true" />
              <span>{isFilterOpen ? "Done" : "Filter by theme"}</span>
            </button>
          </div>
        )}

        {/* Collapsible Theme Filter Picker */}
        {isFilterOpen && (
          <div
            className="inset-well"
            style={{ padding: 14, display: "flex", flexDirection: "column", gap: 14 }}
          >
            {(
              [
                { kind: "BUSINESS_ACTIVITY" as ThemeKind, items: filterCandidatesByKind.business },
                {
                  kind: "FINANCIAL_CHARACTERISTIC" as ThemeKind,
                  items: filterCandidatesByKind.financial,
                },
                { kind: "MACRO_SCENARIO" as ThemeKind, items: filterCandidatesByKind.macro },
              ] as const
            )
              .filter((group) => group.items.length > 0)
              .map((group) => {
                const meta = THEME_KIND_META[group.kind];
                return (
                  <div key={group.kind} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <span className="eyebrow">{meta.label}</span>
                    <div className="filter-wrap-row">
                      {group.items.map((t) => {
                        const selected = resolvedFilterThemeIds.includes(t.themeId);
                        return (
                          <button
                            key={t.themeId}
                            type="button"
                            className={meta.badgeClass}
                            onClick={() => toggleThemeFilter(t.themeId)}
                            aria-pressed={selected}
                            style={{
                              minHeight: 38,
                              padding: "5px 12px",
                              outline: selected ? "1.5px solid var(--accent-primary)" : undefined,
                            }}
                          >
                            {displayThemeLabel(t.shortName, t.name)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

            <div>
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                style={{ fontSize: "0.84rem" }}
                onClick={() => navigate({ view: "directory" }, { recordTrail: false })}
              >
                <span>Browse all {liveThemes.length} themes</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ZERO-STATE: NATURAL-LANGUAGE CURIOSITY PROMPTS */}
      {!hasActiveSearch ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <section
            aria-labelledby="quick-search-heading"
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
              <h1 id="quick-search-heading" className="eyebrow">
                Try searching
              </h1>
              <button
                type="button"
                className="text-link-btn text-link-btn--compact"
                style={{ fontSize: "0.84rem" }}
                onClick={() => navigate({ view: "directory" }, { recordTrail: false })}
              >
                <span>All {liveThemes.length} themes</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="filter-wrap-row">
              {QUICK_SEARCH_TOPICS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="search-hint-chip"
                  style={{ minHeight: 40, padding: "6px 14px", fontSize: "0.875rem" }}
                  onClick={() => setRawQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </section>

          <section
            aria-labelledby="questions-heading"
            style={{ display: "flex", flexDirection: "column", gap: 8 }}
          >
            <h2 id="questions-heading" className="eyebrow">
              Questions to explore
            </h2>

            <div className="roster-sheet">
              {discoveryPrompts.map((prompt, idx) => (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => {
                    if (prompt.themeId && !prompt.query) {
                      navigate({ view: "theme", themeId: prompt.themeId }, { recordTrail: true });
                      return;
                    }
                    setPinnedThemeIds([]);
                    setRawQuery(prompt.query ?? "");
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "13px 16px",
                    minHeight: 52,
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <span
                    className="no-truncate-prose"
                    style={{
                      fontSize: "0.9375rem",
                      lineHeight: 1.45,
                      color: "var(--ink-primary)",
                    }}
                  >
                    {prompt.question}
                  </span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.8}
                    color="var(--accent-primary)"
                    style={{ flexShrink: 0 }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : searchResult ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {searchResult.disambiguationNote && (
            <div
              role="note"
              style={{
                backgroundColor: "var(--surface-editorial-highlight)",
                borderLeft: "2.5px solid var(--accent-primary)",
                borderRadius: "var(--radius-sm)",
                padding: "10px 14px",
              }}
            >
              <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.875rem" }}>
                {searchResult.disambiguationNote}
              </p>
            </div>
          )}

          {searchResult.status === SEARCH_STATUS.INDEX_UNAVAILABLE && (
            <div className="editorial-loading-card">
              <h2 className="editorial-h2">Search index unavailable</h2>
              <p className="editorial-prose" style={{ maxWidth: "44ch" }}>
                {searchResult.message ||
                  "The local NIFTY 500 index has not loaded yet. Reload the page to retry."}
              </p>
            </div>
          )}

          {searchResult.status === SEARCH_STATUS.FILTERED_OUT && (
            <section
              className="folio-card"
              style={{
                borderLeft: "3px solid var(--accent-primary)",
                padding: "16px 18px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div>
                <h2 className="editorial-h2" style={{ fontSize: "1.16rem" }}>
                  Hidden by active theme filters
                </h2>
                <p className="editorial-prose" style={{ marginTop: 4 }}>
                  {searchResult.message ||
                    "This company is in the current NIFTY 500, but does not belong to the active filter selection."}
                </p>
              </div>

              {searchResult.filteredOutCompanies.length > 0 && (
                <div className="roster-sheet">
                  {searchResult.filteredOutCompanies.map((c, idx) => renderCompanyCard(c, idx))}
                </div>
              )}

              {searchResult.escapeAction && (
                <div>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setPinnedThemeIds([])}
                  >
                    <span>{searchResult.escapeAction.label}</span>
                  </button>
                </div>
              )}
            </section>
          )}

          {searchResult.status === SEARCH_STATUS.OUTSIDE_INDEX && (
            <section
              className="folio-card"
              style={{ padding: "18px 18px", display: "flex", flexDirection: "column", gap: 10 }}
            >
              {searchResult.outsideIndexMatches.map((entry) => (
                <div
                  key={entry.nseSymbol}
                  style={{ display: "flex", flexDirection: "column", gap: 4 }}
                >
                  <p className="editorial-meta">
                    Outside the current NIFTY 500
                    {effectiveDateLabel ? ` · as of ${effectiveDateLabel}` : ""}
                  </p>
                  <h2 className="editorial-h2" style={{ fontSize: "1.2rem" }}>
                    {entry.displayName} ({entry.nseSymbol})
                  </h2>
                  {entry.note && (
                    <p className="editorial-prose no-truncate-prose">
                      {formatDisplayText(entry.note)}
                    </p>
                  )}
                </div>
              ))}
              {searchResult.outsideIndexMatches.length === 0 && (
                <p className="editorial-prose">
                  {searchResult.message ||
                    `Outside the current NIFTY 500${effectiveDateLabel ? ` as of ${effectiveDateLabel}` : ""}.`}
                </p>
              )}
            </section>
          )}

          {unshownArchivalNotices.map((notice) => {
            const themeObj = getTheme(notice.themeId);
            const exitedMember = themeObj?.exitedOrDivested.find(
              (m) => m.nseSymbol.toUpperCase() === notice.nseSymbol.toUpperCase()
            );
            const firstCit = exitedMember?.citations[0];

            return (
              <section
                key={`arch-${notice.themeId}-${notice.nseSymbol}`}
                className="folio-card"
                style={{
                  borderLeft: "3px solid var(--axis-maturity-divested-ink)",
                  padding: "16px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <p className="editorial-meta">
                  Exited · {displayThemeLabel(themeObj?.shortName, notice.themeName)}
                  {notice.exitEffectiveDate
                    ? ` · ${formatShortDate(notice.exitEffectiveDate)}`
                    : ""}
                </p>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <CompanyLogo
                    symbol={notice.nseSymbol}
                    name={notice.displayName}
                    size="sm"
                    logoPath={getCompanyLogoPath(notice.nseSymbol)}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h2 className="editorial-h2" style={{ fontSize: "1.16rem" }}>
                      {notice.displayName} ({notice.nseSymbol})
                    </h2>
                    <p className="editorial-prose no-truncate-prose" style={{ marginTop: 4 }}>
                      {formatDisplayText(notice.contextThesis)}
                    </p>
                  </div>
                </div>

                {firstCit && exitedMember && (
                  <button
                    type="button"
                    className="source-link-row"
                    onClick={() =>
                      openCitation({
                        citation: firstCit,
                        companyName: exitedMember.companyName,
                        nseSymbol: exitedMember.nseSymbol,
                        themeName: notice.themeName,
                        isin: exitedMember.isin,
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
                      <span className="no-truncate-prose">
                        {formatShortSourceLabel(firstCit)}
                      </span>
                    </span>
                    <ArrowUpRight size={14} color="var(--accent-primary)" aria-hidden="true" />
                  </button>
                )}

                <div>
                  <button
                    type="button"
                    className="text-link-btn text-link-btn--compact"
                    style={{ fontSize: "0.84rem" }}
                    onClick={() => openCompanyFromSearch(notice.nseSymbol)}
                  >
                    <span>See continuing businesses on {notice.displayName}&apos;s profile</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </section>
            );
          })}

          {(searchResult.status === SEARCH_STATUS.MATCHES ||
            searchResult.status === SEARCH_STATUS.PENDING_RESEARCH) &&
            (() => {
              const intent = searchResult.intent ?? "GENERAL";
              const directExposure = searchResult.directExposure ?? [];
              const emergingExposure = searchResult.emergingExposure ?? [];
              const relatedBusinesses = searchResult.relatedBusinesses ?? [];
              const formerExposure = searchResult.formerExposure ?? [];

              const hasTieredBuckets =
                directExposure.length > 0 ||
                emergingExposure.length > 0 ||
                relatedBusinesses.length > 0 ||
                formerExposure.length > 0;

              // Pure direct company identity search (e.g. "Cupid", "Titan", "Sona Comstar")
              const isSingleDirectIdentity =
                intent === "COMPANY_QUERY" &&
                emergingExposure.length === 0 &&
                formerExposure.length === 0 &&
                directExposure.length > 0 &&
                directExposure.every((c) => c.matchTier <= 2);

              const directBlock = renderTierSection(
                "direct",
                hasTieredBuckets
                  ? directExposure
                  : (searchResult.companies as readonly EnhancedSearchCompanyResult[]),
                isSingleDirectIdentity ? "Companies" : "Direct exposure",
                isSingleDirectIdentity
                  ? "Exact company matches in the NIFTY 500"
                  : "Currently participates in this business"
              );
              const emergingBlock = renderTierSection(
                "emerging",
                emergingExposure,
                "Emerging exposure",
                "Developing or commercialising relevant capabilities"
              );
              const relatedBlock = renderTierSection(
                "related",
                relatedBusinesses,
                "Related businesses",
                "Adjacent economic activities or broader value chain"
              );
              const formerBlock = renderTierSection(
                "former",
                formerExposure,
                "Former exposure",
                "Exited or divested this business"
              );

              const topSupertheme = searchResult.superthemes?.[0];
              const superthemeLeads =
                intent !== "COMPANY_QUERY" &&
                searchResult.leadResultKind === "THEME" &&
                Boolean(
                  topSupertheme &&
                    (topSupertheme.matchReason === "EXACT_SUPERTHEME" ||
                      topSupertheme.matchReason === "SUPERTHEME_TITLE" ||
                      searchResult.themes.length === 0)
                );

              if (intent === "COMPANY_QUERY" || searchResult.leadResultKind === "COMPANY") {
                return (
                  <>
                    {directBlock}
                    {emergingBlock}
                    {renderThemesBlock(searchResult.themes, searchResult.subthemes)}
                    {relatedBlock}
                    {formerBlock}
                    {renderSuperthemesBlock(searchResult.superthemes, "Related superthemes")}
                  </>
                );
              }

              if (superthemeLeads) {
                return (
                  <>
                    {renderSuperthemesBlock(searchResult.superthemes, "Superthemes")}
                    {renderThemesBlock(searchResult.themes, searchResult.subthemes)}
                    {directBlock}
                    {emergingBlock}
                    {relatedBlock}
                    {formerBlock}
                  </>
                );
              }

              if (
                intent === "PRODUCT_QUERY" &&
                (directExposure.length > 0 || emergingExposure.length > 0)
              ) {
                return (
                  <>
                    {directBlock}
                    {emergingBlock}
                    {renderThemesBlock(searchResult.themes, searchResult.subthemes)}
                    {relatedBlock}
                    {formerBlock}
                    {renderSuperthemesBlock(searchResult.superthemes, "Related superthemes")}
                  </>
                );
              }

              return (
                <>
                  {renderThemesBlock(searchResult.themes, searchResult.subthemes)}
                  {directBlock}
                  {emergingBlock}
                  {relatedBlock}
                  {formerBlock}
                  {renderSuperthemesBlock(searchResult.superthemes, "Related superthemes")}
                </>
              );
            })()}

          {searchResult.suggestions.length > 0 && (
            <section
              aria-labelledby="suggestions-heading"
              className="inset-well"
              style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: 10 }}
            >
              <h2 id="suggestions-heading" className="eyebrow">
                {searchResult.status === SEARCH_STATUS.NO_MATCH
                  ? "No exact match — did you mean:"
                  : "Closest spelling matches"}
              </h2>
              <div className="filter-wrap-row">
                {searchResult.suggestions.map((sug, idx) => (
                  <button
                    key={`${sug.kind}-${sug.nseSymbol ?? sug.themeId ?? idx}`}
                    type="button"
                    className="btn-secondary"
                    style={{ minHeight: 40, padding: "0 14px", fontSize: "0.875rem" }}
                    onClick={() => {
                      if (sug.kind === "COMPANY" && sug.nseSymbol) {
                        setRawQuery(sug.nseSymbol);
                      } else if (sug.kind === "THEME" && sug.themeId) {
                        const returnContext = buildSearchReturnContext();
                        navigate(
                          { view: "theme", themeId: sug.themeId },
                          {
                            recordTrail: true,
                            fromOrigin: "search",
                            fromLabel: "Search",
                            fromScrollY: returnContext.scrollY,
                            returnContext,
                          }
                        );
                      } else {
                        setRawQuery(sug.displayName);
                      }
                    }}
                  >
                    <span>{sug.displayName}</span>
                    {sug.nseSymbol && <span className="editorial-meta">({sug.nseSymbol})</span>}
                  </button>
                ))}
              </div>
            </section>
          )}

          {searchResult.status === SEARCH_STATUS.NO_MATCH &&
            unshownArchivalNotices.length === 0 &&
            (searchResult.formerExposure?.length ?? 0) === 0 &&
            searchResult.suggestions.length === 0 &&
            (!searchResult.superthemes || searchResult.superthemes.length === 0) && (
              <div className="editorial-loading-card" style={{ padding: "28px 20px" }}>
                <h2 className="editorial-h2">No matching company or theme</h2>
                <p className="editorial-prose" style={{ maxWidth: "44ch" }}>
                  {searchResult.message ||
                    `No NIFTY 500 company or theme matched "${rawQuery.trim()}"${effectiveDateLabel ? ` as of ${effectiveDateLabel}` : ""}.`}
                </p>
                <div
                  style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}
                >
                  <button type="button" className="btn-secondary" onClick={clearAll}>
                    Clear search
                  </button>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => navigate({ view: "home" }, { recordTrail: false })}
                  >
                    Explore the economy
                  </button>
                </div>
              </div>
            )}
        </div>
      ) : null}
    </div>
  );
}
