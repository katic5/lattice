import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  Compass,
  ExternalLink,
} from "lucide-react";
import {
  type ScenarioDirectionKey,
  type ThemeCard,
  type ThemeDetailViewProps,
  type VisualStoryEffectDirection,
} from "../data/types";
import {
  formatMonthYear,
  getFallbackSketchForFamily,
  isBlender3dAsset,
  normalizeIndianCurrencyDisplay,
  resolveAssetUrl,
  useLattice,
} from "../data/store";
import { CompanyRowDrawer } from "../components/CompanyRowDrawer";
import { InteractiveAssemblyViewer } from "../components/InteractiveAssemblyViewer";
import { ThemeConnectionsGraph } from "../components/ThemeConnectionsGraph";
import { VisualStoryEngine } from "../components/VisualStoryEngine";

function getAdaptiveGridClass(count: number): string {
  if (count <= 1) return "adaptive-grid adaptive-grid--1";
  if (count === 2) return "adaptive-grid adaptive-grid--2";
  if (count === 3) return "adaptive-grid adaptive-grid--3";
  return "adaptive-grid adaptive-grid--4";
}

function getMechanismDirectionLabel(direction: VisualStoryEffectDirection): string {
  switch (direction) {
    case "tailwind":
      return "Tailwind";
    case "headwind":
      return "Headwind";
    case "mixed":
      return "Two-sided";
    case "conditional":
      return "Conditional";
  }
}

function ScenarioSideCardImage({
  src,
  alt,
  fallbackSrc,
}: {
  readonly src: string;
  readonly alt: string;
  readonly fallbackSrc: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setFailed(false);
  }, [src]);

  if (failed || !currentSrc) return null;

  return (
    <div className="scenario-side-card__media">
      <img
        src={currentSrc}
        alt={alt}
        className="scenario-side-card__img illustration-editorial"
        onError={() => {
          if (currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
          } else {
            setFailed(true);
          }
        }}
      />
    </div>
  );
}

function SubthemeIllustratedCard({
  subtheme,
  onSelect,
}: {
  readonly subtheme: ThemeCard;
  readonly onSelect: (themeId: string) => void;
}) {
  const { getThemeSketch } = useLattice();
  const sketch = getThemeSketch(subtheme);
  const fallback = getFallbackSketchForFamily(subtheme.familyId, subtheme.themeKind);
  const isTypography =
    sketch.mode === "typography" || subtheme.illustrationMode === "typography" || !sketch.src;

  const [src, setSrc] = useState(sketch.src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(sketch.src);
    setFailed(false);
  }, [sketch.src, subtheme.themeId]);

  const count = subtheme.activeMembers.length;

  if (isTypography) {
    const kindVariant =
      subtheme.themeKind === "FINANCIAL_CHARACTERISTIC"
        ? "theme-card--typography-financial"
        : subtheme.themeKind === "MACRO_SCENARIO"
          ? "theme-card--typography-macro"
          : "";
    return (
      <button
        type="button"
        className={`theme-card--typography ${kindVariant}`}
        onClick={() => onSelect(subtheme.themeId)}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span className="theme-card--typography__title">{subtheme.name}</span>
          {(subtheme.shortThesis || subtheme.oneLineThesis) && (
            <p className="theme-card--typography__desc no-truncate-prose">
              {normalizeIndianCurrencyDisplay(subtheme.shortThesis || subtheme.oneLineThesis)}
            </p>
          )}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <span className="editorial-meta tabular-nums">
            {count > 0 ? `${count} ${count === 1 ? "company" : "companies"}` : ""}
          </span>
          <ArrowRight size={15} strokeWidth={1.8} color="var(--accent-primary)" aria-hidden="true" />
        </div>
      </button>
    );
  }

  const isLegacy3d = isBlender3dAsset(src);

  return (
    <button
      type="button"
      className="supertheme-card"
      onClick={() => onSelect(subtheme.themeId)}
    >
      <div className="supertheme-card__media">
        {!failed && src && (
          <img
            src={src}
            alt={sketch.alt}
            className={
              isLegacy3d
                ? "supertheme-card__img illustration-3d"
                : "supertheme-card__img illustration-editorial"
            }
            loading="lazy"
            onError={() => {
              if (sketch.fallbackSrc && src !== sketch.fallbackSrc) {
                setSrc(sketch.fallbackSrc);
              } else if (src !== fallback) {
                setSrc(fallback);
              } else {
                setFailed(true);
              }
            }}
          />
        )}
      </div>

      <div className="supertheme-card__footer">
        <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span className="supertheme-card__title">{subtheme.name}</span>
          {count > 0 && (
            <span className="editorial-meta tabular-nums">
              {count} {count === 1 ? "company" : "companies"}
            </span>
          )}
        </div>
        <ArrowRight
          size={16}
          strokeWidth={1.8}
          className="supertheme-card__arrow"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

/**
 * Lattice V5 — White-First, Companies-First Theme Detail View (ALL 106 Topics):
 * Mandatory visual hierarchy:
 *   1. Compact illustrated theme header (`.theme-compact-header`) — keeps first company visible
 *      within the initial viewport; interactive Gold Prices Change comparison sits cleanly here
 *      with direct `Explore N companies` jump links into the role groups immediately below.
 *   2. Companies (`data-section-kind="companies"`) grouped by meaningful economic roles, plus
 *      collapsed `Recently exited` disclosure.
 *   3. How it works (`data-section-kind="how-it-works"`) — `InteractiveAssemblyViewer`,
 *      `VisualStoryEngine` (strictly industry stories on business themes; zero macro leakage),
 *      collapsible scenario deep mechanics (e.g. RBI tiered LTV & hedging), or financial rule.
 *   4. Upstream & Downstream, Economic sensitivities, Related themes (`<ThemeConnectionsGraph />`).
 * Full ReturnContext restoration across in-app Back and browser history (scenarioDirection,
 * assemblyPartId, storyStageId, expandedCompanySymbol, and centered viewport positioning).
 */
export function ThemeDetailView({
  themeId,
  initialExpandedSymbol,
  fromThemeId,
  focusPartId,
  focusStageId,
  initialScenarioDirection,
}: ThemeDetailViewProps) {
  const {
    navigate,
    goBack,
    rememberPartSelection,
    rememberStageSelection,
    rememberViewContext,
    getRememberedViewContext,
    resolveThemeId,
    getTheme,
    getSubthemes,
    getDeduplicatedThemeCompanyCount,
    getSupertheme,
    getSuperthemesForTheme,
    getThemeRoleGroups,
    getAssemblyForTheme,
    getStoriesForTheme,
    getJourneyForTheme,
    getScenarioIllustration,
    getScenarioInteractiveModel,
    getThemeEconomicSensitivities,
    getSupplyChainGraph,
    getThemeSketch,
    getQuote,
    toggleBookmarkTheme,
    isThemeBookmarked,
  } = useLattice();

  const resolvedId = resolveThemeId(themeId);
  const theme = getTheme(resolvedId);
  const fromTheme = fromThemeId ? getTheme(resolveThemeId(fromThemeId)) : undefined;
  const parentTheme = theme?.parentThemeId ? getTheme(theme.parentThemeId) : undefined;
  const subthemes = useMemo(
    () => (theme ? getSubthemes(theme.themeId) : []),
    [theme, getSubthemes]
  );
  const roleGroups = useMemo(
    () => (theme ? getThemeRoleGroups(theme.themeId) : []),
    [theme, getThemeRoleGroups]
  );
  const assembly = useMemo(
    () => (theme ? getAssemblyForTheme(theme.themeId) : undefined),
    [theme, getAssemblyForTheme]
  );
  // Hard-guarded in store.ts: zero macro-scenario stories ever attach to business themes
  const visualStories = useMemo(
    () => (theme ? getStoriesForTheme(theme.themeId) : []),
    [theme, getStoriesForTheme]
  );
  const legacyJourney = useMemo(
    () => (theme ? getJourneyForTheme(theme.themeId) : undefined),
    [theme, getJourneyForTheme]
  );
  const interactiveModel = useMemo(
    () => (theme && theme.themeKind === "MACRO_SCENARIO" ? getScenarioInteractiveModel(theme.themeId) : null),
    [theme, getScenarioInteractiveModel]
  );
  const supplyChain = useMemo(
    () => (theme ? getSupplyChainGraph(theme.themeId) : null),
    [theme, getSupplyChainGraph]
  );
  const economicSensitivities = useMemo(
    () => (theme ? getThemeEconomicSensitivities(theme.themeId) : []),
    [theme, getThemeEconomicSensitivities]
  );

  // Supertheme breadcrumb hierarchy (§4, §5)
  const themeSuperthemes = useMemo(
    () => (theme ? getSuperthemesForTheme(theme.themeId) : []),
    [theme, getSuperthemesForTheme]
  );
  const primarySupertheme = useMemo(() => {
    if (!theme) return undefined;
    if (theme.primarySuperthemeId) {
      return getSupertheme(theme.primarySuperthemeId) ?? themeSuperthemes[0];
    }
    return themeSuperthemes[0];
  }, [theme, getSupertheme, themeSuperthemes]);

  const secondarySuperthemes = useMemo(
    () =>
      primarySupertheme
        ? themeSuperthemes.filter((s) => s.id !== primarySupertheme.id)
        : [],
    [primarySupertheme, themeSuperthemes]
  );

  // Decoupled editorial artwork state (never touches accordion expansion state — §12)
  const resolvedSketch = useMemo(() => {
    if (!theme) return null;
    if (theme.themeKind === "MACRO_SCENARIO") {
      const scen = getScenarioIllustration(theme.themeId);
      return { ...scen, mode: "editorial" as const };
    }
    return getThemeSketch(theme);
  }, [theme, getScenarioIllustration, getThemeSketch]);

  const isTypographyMode = Boolean(
    theme &&
      theme.themeKind !== "MACRO_SCENARIO" &&
      (resolvedSketch?.mode === "typography" ||
        theme.illustrationMode === "typography" ||
        !resolvedSketch?.src)
  );
  const fallbackSketch = getFallbackSketchForFamily(theme?.familyId, theme?.themeKind);
  const [sketchSrc, setSketchSrc] = useState<string | null>(
    isTypographyMode ? null : resolvedSketch?.src || fallbackSketch
  );
  const [sketchFailed, setSketchFailed] = useState(false);

  useEffect(() => {
    setSketchSrc(isTypographyMode ? null : resolvedSketch?.src || fallbackSketch);
    setSketchFailed(false);
  }, [resolvedId, isTypographyMode, resolvedSketch?.src, fallbackSketch]);

  // §12 Permanent Ref-Guarded Accordion & Scenario Direction Initialization
  const routeKey = theme ? `theme:${theme.themeId}` : "";
  const rememberedContext = routeKey ? getRememberedViewContext(routeKey) : null;
  const effectiveInitialSymbol = (
    initialExpandedSymbol ??
    rememberedContext?.expandedCompanySymbol ??
    ""
  ).toUpperCase();

  const [expandedSymbol, setExpandedSymbol] = useState<string | null>(
    effectiveInitialSymbol || null
  );
  const [showArchived, setShowArchived] = useState<boolean>(false);
  const [expandedArchivedSymbol, setExpandedArchivedSymbol] = useState<string | null>(null);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number>(0);
  const [highlightedRoleGroupId, setHighlightedRoleGroupId] = useState<string | null>(null);
  const [scenarioDirection, setScenarioDirection] = useState<ScenarioDirectionKey>(
    initialScenarioDirection ??
      rememberedContext?.scenarioDirection ??
      interactiveModel?.defaultStateId ??
      "rises"
  );

  const lastNavInitKeyRef = useRef<string | null>(null);
  const rosterContainerRef = useRef<HTMLDivElement>(null);
  const archivedPanelId = useId();

  const navInitKey = theme
    ? `${theme.themeId}::${effectiveInitialSymbol}::${initialScenarioDirection ?? ""}`
    : null;

  useEffect(() => {
    if (!theme || !navInitKey) return;
    if (lastNavInitKeyRef.current === navInitKey) return;
    lastNavInitKeyRef.current = navInitKey;

    const target = effectiveInitialSymbol || null;
    const isInArchived =
      target !== null &&
      theme.exitedOrDivested.some((m) => m.nseSymbol.toUpperCase() === target);

    if (isInArchived) {
      setExpandedSymbol(null);
      setShowArchived(true);
      setExpandedArchivedSymbol(target);
    } else {
      setExpandedSymbol(target);
      setShowArchived(false);
      setExpandedArchivedSymbol(
        theme.exitedOrDivested.length === 1 ? theme.exitedOrDivested[0].nseSymbol : null
      );
    }

    const mem = getRememberedViewContext(`theme:${theme.themeId}`);
    const nextDir: ScenarioDirectionKey =
      initialScenarioDirection ??
      mem?.scenarioDirection ??
      interactiveModel?.defaultStateId ??
      "rises";
    setScenarioDirection(nextDir);
    setActiveStoryIndex(0);
    setHighlightedRoleGroupId(null);
  }, [
    navInitKey,
    effectiveInitialSymbol,
    initialScenarioDirection,
    interactiveModel?.defaultStateId,
    theme,
    getRememberedViewContext,
  ]);

  // Guaranteed viewport restoration for expanded company on Back navigation or deep-link
  useEffect(() => {
    if (!effectiveInitialSymbol) return;
    const scrollTargetRow = () => {
      const el = rosterContainerRef.current?.querySelector(
        `[data-company-symbol="${CSS.escape(effectiveInitialSymbol)}"]`
      );
      if (el instanceof HTMLElement) {
        el.scrollIntoView({
          behavior: "instant" as ScrollBehavior,
          block: "center",
        });
      }
    };
    const rafId = window.requestAnimationFrame(scrollTargetRow);
    const timer = window.setTimeout(scrollTargetRow, 130);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [resolvedId, effectiveInitialSymbol]);

  // Story selection: prioritize the theme's own primary story first; suppress duplicate
  // decomposition/ecosystem stories when InteractiveAssemblyViewer already explains this theme
  const curatedStories = useMemo(() => {
    if (!theme) return [];
    const filtered = visualStories.filter((s) => {
      if (s.storyId.startsWith("story_journey_")) return false;
      if (
        assembly &&
        (s.themeId === theme.themeId || theme.visualStoryId === s.storyId) &&
        (s.paradigm === "product_decomposition" || s.paradigm === "infrastructure_ecosystem")
      ) {
        return false;
      }
      return true;
    });
    if (filtered.length <= 1) return filtered;
    const score = (s: (typeof filtered)[number]) => {
      if (theme.visualStoryId && s.storyId === theme.visualStoryId) return 0;
      if (s.themeId === theme.themeId) return 1;
      return 2;
    };
    return [...filtered].sort((a, b) => score(a) - score(b));
  }, [visualStories, theme, assembly]);

  if (!theme) {
    return (
      <section className="editorial-loading-card">
        <Compass size={26} strokeWidth={1.6} color="var(--accent-primary)" aria-hidden="true" />
        <h1 className="editorial-h2">Theme not found</h1>
        <p className="editorial-prose">
          The requested theme could not be found in the current atlas snapshot.
        </p>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate({ view: "home", archetypeFilter: "ALL" }, { recordTrail: false })}
        >
          Return to Atlas
        </button>
      </section>
    );
  }

  const dedupActiveCount = getDeduplicatedThemeCompanyCount(theme.themeId);
  const bookmarked = isThemeBookmarked(theme.themeId);
  const hasCustomRoleGroups = Boolean(theme.roleGroups && theme.roleGroups.length > 0);
  const isHeroLegacy3d = isBlender3dAsset(sketchSrc);

  const isTransitionWatch =
    theme.archetypeId === "ARCH_ECONOMIC_DISRUPTION" ||
    theme.polarity === "DISRUPTION_HEADWIND";

  const arrivalMember = effectiveInitialSymbol
    ? [...theme.activeMembers, ...theme.exitedOrDivested].find(
        (m) => m.nseSymbol.toUpperCase() === effectiveInitialSymbol
      )
    : undefined;

  const countLabel =
    theme.exitedOrDivested.length > 0
      ? `${dedupActiveCount} active · ${theme.exitedOrDivested.length} exited`
      : subthemes.length > 0 && dedupActiveCount > 0
        ? `${dedupActiveCount} companies · ${subthemes.length} subthemes`
        : subthemes.length > 0
          ? `${subthemes.length} subthemes`
          : `${dedupActiveCount} ${dedupActiveCount === 1 ? "company" : "companies"}`;

  // Keep visible intro crisp (~15–40 words) so Companies appear inside the initial viewport
  const singleExplanation = normalizeIndianCurrencyDisplay(
    theme.themeKind === "MACRO_SCENARIO"
      ? theme.macroDetails?.directorySummary?.trim() ||
          theme.shortThesis?.trim() ||
          theme.oneLineThesis ||
          ""
      : theme.shortThesis?.trim() || theme.oneLineThesis || ""
  );

  const safeStoryIdx =
    curatedStories.length > 0 ? activeStoryIndex % curatedStories.length : 0;
  const activeVisualStory =
    curatedStories[safeStoryIdx] ??
    (!assembly && !legacyJourney ? visualStories[0] ?? null : null);
  const fallbackLegacyJourney = !assembly && !activeVisualStory ? legacyJourney ?? null : null;
  const hasVisualStory = Boolean(activeVisualStory || fallbackLegacyJourney);

  // Scenario deeper mechanics (placed cleanly BELOW Companies inside collapsible <details>)
  const deepMechanics =
    interactiveModel?.deeperMechanics ?? theme.macroDetails?.deeperMechanics ?? [];
  const hasScenarioDeepBlock =
    theme.themeKind === "MACRO_SCENARIO" &&
    (deepMechanics.length > 0 || Boolean(theme.macroDetails?.transmissionPath));
  const hasFinancialRuleBlock =
    theme.themeKind === "FINANCIAL_CHARACTERISTIC" && Boolean(theme.financialRule);
  const hasHowItWorksSection = Boolean(
    assembly || hasVisualStory || hasScenarioDeepBlock || hasFinancialRuleBlock
  );

  const activeScenarioState = interactiveModel
    ? interactiveModel.states.find((s) => s.id === scenarioDirection) ??
      interactiveModel.states[0]
    : null;

  const showDistinctParentCrumb =
    parentTheme !== undefined &&
    parentTheme.themeId !== theme.themeId &&
    (!primarySupertheme ||
      parentTheme.name.trim().toLowerCase() !== primarySupertheme.title.trim().toLowerCase());

  // Suppress duplicate intro artwork on assembly themes (Robotics, Metro, EV, Data Centre)
  // AND on typography-only financial characteristics; keep compact editorial plate elsewhere
  const showHeroMedia = !assembly && !isTypographyMode && Boolean(sketchSrc) && !sketchFailed;

  // Check whether ThemeConnectionsGraph will render anything (avoid empty wrapper)
  const hasConnectionsGraphContent = Boolean(
    supplyChain &&
      (supplyChain.upstream.length > 0 ||
        supplyChain.downstream.length > 0 ||
        supplyChain.economicSensitivities.length > 0 ||
        supplyChain.adjacentThemes.length > 0)
  );
  const hasFallbackSensitivityStrip =
    !hasConnectionsGraphContent && economicSensitivities.length > 0;

  const handleSelectScenarioDirection = (nextDir: ScenarioDirectionKey) => {
    setScenarioDirection(nextDir);
    rememberViewContext(`theme:${theme.themeId}`, {
      scenarioDirection: nextDir,
      scrollY: typeof window !== "undefined" ? window.scrollY : 0,
    });
    if (typeof window !== "undefined") {
      try {
        const hash = window.location.hash || `#/theme/${encodeURIComponent(theme.themeId)}`;
        const [pathPart, queryPart = ""] = hash.split("?");
        const params = new URLSearchParams(queryPart);
        params.set("dir", nextDir);
        window.history.replaceState(null, "", `${pathPart}?${params.toString()}`);
      } catch {
        // Ignore history restrictions
      }
    }
  };

  const handleJumpToRoleGroup = (roleGroupId?: string | null) => {
    if (!roleGroupId) return;
    setHighlightedRoleGroupId(roleGroupId);
    const el = rosterContainerRef.current?.querySelector(
      `[data-role-group-id="${CSS.escape(roleGroupId)}"]`
    );
    if (el instanceof HTMLElement) {
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const handleToggleCompanyRow = (symbol: string) => {
    setExpandedSymbol((curr) => {
      const next = curr?.toUpperCase() === symbol.toUpperCase() ? null : symbol;
      rememberViewContext(`theme:${theme.themeId}`, {
        expandedCompanySymbol: next,
        selectedCompanySymbol: next,
        scenarioDirection: interactiveModel ? scenarioDirection : undefined,
        scrollY: typeof window !== "undefined" ? window.scrollY : 0,
      });
      return next;
    });
  };

  const handleBreadcrumbBack = () => {
    if (theme.themeKind === "FINANCIAL_CHARACTERISTIC") {
      navigate(
        {
          view: "characteristics",
          groupId: theme.characteristicGroupId ?? undefined,
        },
        { recordTrail: false }
      );
      return;
    }
    if (theme.themeKind === "MACRO_SCENARIO") {
      navigate({ view: "scenarios" }, { recordTrail: false });
      return;
    }
    if (primarySupertheme) {
      navigate(
        { view: "supertheme", superthemeId: primarySupertheme.id },
        { recordTrail: false }
      );
      return;
    }
    if (parentTheme) {
      navigate({ view: "theme", themeId: parentTheme.themeId }, { recordTrail: false });
      return;
    }
    goBack();
  };

  const breadcrumbLabel =
    theme.themeKind === "FINANCIAL_CHARACTERISTIC"
      ? "Business characteristics"
      : theme.themeKind === "MACRO_SCENARIO"
        ? "Economic scenarios"
        : primarySupertheme
          ? primarySupertheme.title
          : parentTheme
            ? parentTheme.shortName?.trim() || parentTheme.name.split(",")[0].trim()
            : "Atlas";

  const handleToggleArchived = () => {
    setShowArchived((prev) => {
      const next = !prev;
      if (next && theme.exitedOrDivested.length === 1) {
        setExpandedArchivedSymbol(theme.exitedOrDivested[0].nseSymbol);
      }
      return next;
    });
  };

  const handleSketchError = () => {
    if (resolvedSketch?.fallbackSrc && sketchSrc !== resolvedSketch.fallbackSrc) {
      setSketchSrc(resolvedSketch.fallbackSrc);
    } else if (sketchSrc && sketchSrc !== fallbackSketch) {
      setSketchSrc(fallbackSketch);
    } else {
      setSketchFailed(true);
    }
  };

  const scenarioPromptHeading = activeScenarioState
    ? activeScenarioState.id === "rises"
      ? `What if gold rises ${Math.abs(activeScenarioState.deltaPct)}%?`
      : `What if gold falls ${Math.abs(activeScenarioState.deltaPct)}%?`
    : null;

  return (
    <div
      ref={rosterContainerRef}
      style={{
        width: "100%",
        maxWidth: 980,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Quiet Breadcrumb to Primary Supertheme / Collection + Subtle Bookmark */}
      <nav
        aria-label="Theme navigation"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginTop: -6,
          marginBottom: -14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "2px 6px",
            minWidth: 0,
          }}
        >
          <button
            type="button"
            className="btn-ghost"
            style={{
              padding: "0 8px 0 0",
              minHeight: 44,
              fontSize: "0.875rem",
              color: "var(--ink-secondary)",
            }}
            onClick={handleBreadcrumbBack}
          >
            <ArrowLeft size={15} strokeWidth={1.9} aria-hidden="true" style={{ flexShrink: 0 }} />
            <span>{breadcrumbLabel}</span>
          </button>

          {showDistinctParentCrumb && parentTheme && (
            <>
              <span aria-hidden="true" style={{ color: "var(--ink-tertiary)", fontSize: "0.84rem" }}>
                /
              </span>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  padding: "0 6px",
                  minHeight: 44,
                  fontSize: "0.84rem",
                  color: "var(--ink-muted)",
                }}
                onClick={() =>
                  navigate({ view: "theme", themeId: parentTheme.themeId }, { recordTrail: false })
                }
              >
                {parentTheme.shortName?.trim() || parentTheme.name}
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="icon-action-btn"
          aria-pressed={bookmarked}
          onClick={() => toggleBookmarkTheme(theme.themeId)}
          aria-label={bookmarked ? "Remove theme bookmark" : "Bookmark theme to Trails"}
          title={bookmarked ? "Saved in Trails" : "Bookmark theme"}
          style={{
            color: bookmarked ? "var(--accent-primary)" : "var(--ink-muted)",
            marginRight: -8,
            flexShrink: 0,
          }}
        >
          {bookmarked ? (
            <BookmarkCheck size={18} strokeWidth={1.9} aria-hidden="true" />
          ) : (
            <Bookmark size={18} strokeWidth={1.8} aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* 1. Compact Illustrated Theme Header — Keeps First Company Visible in Initial Viewport */}
      <header
        className="theme-compact-header"
        data-illustration-mode={
          isTypographyMode ? "typography" : assembly ? "assembly" : "editorial"
        }
        style={
          showHeroMedia
            ? undefined
            : {
                gridTemplateColumns: "minmax(0, 1fr)",
                borderTop:
                  isTypographyMode && theme.themeKind === "FINANCIAL_CHARACTERISTIC"
                    ? "3px solid var(--kind-financial-accent)"
                    : undefined,
                paddingTop: isTypographyMode ? 12 : undefined,
              }
        }
      >
        <div className="theme-compact-header__copy">
          <div
            className="tabular-nums"
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "4px 10px",
              fontSize: "0.8125rem",
              color: "var(--ink-muted)",
            }}
          >
            <span>{countLabel}</span>
            {secondarySuperthemes.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ display: "inline-flex", alignItems: "center", flexWrap: "wrap", gap: 4 }}>
                  <span>Also in</span>
                  {secondarySuperthemes.map((sup, idx) => (
                    <span key={sup.id}>
                      {idx > 0 && ", "}
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ view: "supertheme", superthemeId: sup.id }, { recordTrail: false })
                        }
                        style={{
                          color: "var(--accent-primary)",
                          fontWeight: 500,
                          textDecoration: "underline",
                          textDecorationColor: "var(--accent-border)",
                          textUnderlineOffset: "3px",
                        }}
                      >
                        {sup.title}
                      </button>
                    </span>
                  ))}
                </span>
              </>
            )}
          </div>

          <h1 className="editorial-h1">{theme.name}</h1>

          {singleExplanation && (
            <p
              className="editorial-prose no-truncate-prose"
              style={{ fontSize: "0.97rem", lineHeight: 1.5, maxWidth: "64ch" }}
            >
              {singleExplanation}
            </p>
          )}

          {theme.themeKind === "BUSINESS_ACTIVITY" && isTransitionWatch && (
            <p className="editorial-meta no-truncate-prose" style={{ marginTop: 2 }}>
              Each entry pairs disclosed transition exposure with the company&apos;s reported pivot
              steps.
            </p>
          )}

          {fromTheme && arrivalMember && (
            <p
              style={{
                margin: "2px 0 0",
                fontSize: "0.84rem",
                lineHeight: 1.45,
                color: "var(--accent-primary)",
              }}
            >
              Opened from{" "}
              <button
                type="button"
                onClick={() =>
                  navigate({ view: "theme", themeId: fromTheme.themeId }, { recordTrail: false })
                }
                style={{
                  color: "inherit",
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                }}
              >
                {fromTheme.name}
              </button>{" "}
              via <strong>{arrivalMember.companyName}</strong>.
            </p>
          )}
        </div>

        {showHeroMedia && sketchSrc && (
          <div className="theme-compact-header__media">
            <img
              src={sketchSrc}
              alt={resolvedSketch?.alt || theme.sketchAlt || ""}
              className={
                isHeroLegacy3d
                  ? "theme-compact-header__img theme-hero-sketch illustration-3d"
                  : "theme-compact-header__img theme-hero-sketch illustration-editorial"
              }
              onError={handleSketchError}
            />
          </div>
        )}
      </header>

      {/* Interactive Directional Scenario Comparison (Gold Prices Change: Gold rises | Gold falls) */}
      {interactiveModel && activeScenarioState && (
        <section
          data-section-kind="scenario-comparison"
          aria-label="Interactive scenario comparison"
          className="scenario-comparison"
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {scenarioPromptHeading && (
              <h2 className="editorial-h2" style={{ fontSize: "1.15rem" }}>
                {scenarioPromptHeading}
              </h2>
            )}

            <div
              className="scenario-toggle-group"
              role="group"
              aria-label="Choose gold price direction"
            >
              {interactiveModel.states.map((st) => {
                const isSelected = st.id === activeScenarioState.id;
                const btnLabel =
                  st.shortLabel?.trim() ||
                  (st.id === "rises" ? "Gold rises" : "Gold falls");
                return (
                  <button
                    key={st.id}
                    type="button"
                    className="scenario-toggle-btn"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectScenarioDirection(st.id)}
                  >
                    {btnLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="scenario-comparison-grid">
            {activeScenarioState.cards.map((card) => {
              const matchedGroup = card.roleGroupId
                ? roleGroups.find((rg) => rg.group.id === card.roleGroupId)
                : undefined;
              const groupCount = matchedGroup?.members.length ?? 0;

              return (
                <article key={card.id} className="scenario-side-card">
                  <div className="scenario-side-card__head">
                    <h3 className="scenario-side-card__title">{card.title}</h3>
                    <ScenarioSideCardImage
                      src={card.illustration}
                      alt={card.illustrationAlt || card.title}
                      fallbackSrc={resolveAssetUrl("/illustrations/sketch_jewellery_gold.png")}
                    />
                  </div>

                  <div className="scenario-metric-box">
                    <span className="scenario-metric-box__label">
                      {normalizeIndianCurrencyDisplay(card.headlineMetricLabel)}
                    </span>
                    <div className="scenario-metric-box__values">
                      <span>
                        {normalizeIndianCurrencyDisplay(card.beforeValue)} →{" "}
                        {normalizeIndianCurrencyDisplay(card.afterValue)}
                      </span>
                      {card.deltaLabel && (
                        <span
                          className={
                            card.tone === "negative"
                              ? "scenario-metric-delta--negative"
                              : card.tone === "positive"
                                ? "scenario-metric-delta--positive"
                                : "editorial-meta"
                          }
                        >
                          {normalizeIndianCurrencyDisplay(card.deltaLabel)}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="scenario-side-card__summary no-truncate-prose">
                    {normalizeIndianCurrencyDisplay(card.summary)}
                  </p>

                  {matchedGroup && (
                    <div>
                      <button
                        type="button"
                        className="text-link-btn text-link-btn--compact"
                        style={{ fontSize: "0.85rem" }}
                        onClick={() => handleJumpToRoleGroup(matchedGroup.group.id)}
                      >
                        <span>
                          Explore {groupCount}{" "}
                          {groupCount === 1 ? "company" : "companies"}
                        </span>
                        <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {interactiveModel.assumptionNote && (
            <p className="scenario-assumption-note no-truncate-prose">
              {normalizeIndianCurrencyDisplay(interactiveModel.assumptionNote)}
            </p>
          )}
        </section>
      )}

      {/* 2. COMPANIES FIRST — Grouped by Meaningful Economic Roles (ALL 106 Topics) */}
      {(roleGroups.length > 0 || theme.exitedOrDivested.length > 0) && (
        <section
          data-section-kind="companies"
          aria-labelledby="companies-section-heading"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <div className="section-head">
            <h2 id="companies-section-heading" className="editorial-h2">
              Companies
            </h2>
            <span className="editorial-meta tabular-nums">
              {theme.activeMembers.length}{" "}
              {theme.activeMembers.length === 1 ? "company" : "companies"}
            </span>
          </div>

          {roleGroups.length > 0 && (
            <div className="role-groups-stack">
              {roleGroups.map(({ group, members }) => {
                const isGroupHighlighted = highlightedRoleGroupId === group.id;
                return (
                  <div
                    key={group.id}
                    id={`role-group-${group.id}`}
                    data-role-group-id={group.id}
                    className="role-group-section"
                    style={{
                      scrollMarginTop: 76,
                      borderRadius: isGroupHighlighted ? "var(--radius-md)" : undefined,
                      padding: isGroupHighlighted ? "10px 10px 4px" : undefined,
                      backgroundColor: isGroupHighlighted
                        ? "var(--surface-editorial-highlight)"
                        : undefined,
                      transition: "background-color 220ms ease",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      <div className="role-group-header">
                        <h3 className="role-group-title">{group.label}</h3>
                        <span className="editorial-meta tabular-nums">
                          {members.length} {members.length === 1 ? "company" : "companies"}
                        </span>
                      </div>
                      {hasCustomRoleGroups && group.description && (
                        <p className="role-group-desc no-truncate-prose">
                          {normalizeIndianCurrencyDisplay(group.description)}
                        </p>
                      )}
                    </div>

                    <div className="roster-sheet">
                      {members.map((member, idx) => {
                        const isExpanded =
                          expandedSymbol?.toUpperCase() === member.nseSymbol.toUpperCase();
                        return (
                          <div
                            key={member.isin || member.nseSymbol}
                            style={{
                              borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                            }}
                          >
                            <CompanyRowDrawer
                              theme={theme}
                              member={member}
                              quote={getQuote(member.nseSymbol, member.isin)}
                              isExpanded={isExpanded}
                              onToggle={() => handleToggleCompanyRow(member.nseSymbol)}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtle Collapsed Archived Exits Disclosure (e.g. ABB India · Exited Mar 2026) */}
          {theme.exitedOrDivested.length > 0 && (
            <div
              aria-label="Recently exited companies"
              style={{
                backgroundColor: "var(--axis-maturity-divested-bg)",
                border: "1px solid var(--axis-maturity-divested-border)",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
              }}
            >
              <button
                type="button"
                onClick={handleToggleArchived}
                aria-expanded={showArchived}
                aria-controls={archivedPanelId}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "12px 16px",
                  minHeight: 52,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  color: "var(--axis-maturity-divested-ink)",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.35 }}>
                    Recently exited ({theme.exitedOrDivested.length})
                  </div>
                  <div style={{ fontSize: "0.8125rem", opacity: 0.9, marginTop: 1 }}>
                    {theme.exitedOrDivested
                      .map((ex) =>
                        ex.exitEffectiveDate
                          ? `${ex.companyName} · Exited ${formatMonthYear(ex.exitEffectiveDate)}`
                          : ex.companyName
                      )
                      .join(" · ")}
                  </div>
                </div>

                <ChevronDown
                  size={16}
                  strokeWidth={1.9}
                  aria-hidden="true"
                  style={{
                    flexShrink: 0,
                    transform: showArchived ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                />
              </button>

              <div
                id={archivedPanelId}
                className="drawer-collapse"
                data-open={showArchived ? "true" : "false"}
                aria-hidden={!showArchived}
                inert={!showArchived}
              >
                <div className="drawer-collapse__inner">
                  <div
                    style={{
                      backgroundColor: "var(--surface-card)",
                      borderTop: "1px solid var(--axis-maturity-divested-border)",
                    }}
                  >
                    {theme.exitedOrDivested.map((exitedMember, idx) => {
                      const isExp =
                        showArchived &&
                        expandedArchivedSymbol?.toUpperCase() ===
                          exitedMember.nseSymbol.toUpperCase();
                      return (
                        <div
                          key={exitedMember.isin || exitedMember.nseSymbol}
                          style={{
                            borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                          }}
                        >
                          <CompanyRowDrawer
                            theme={theme}
                            member={exitedMember}
                            quote={getQuote(exitedMember.nseSymbol, exitedMember.isin)}
                            isExpanded={isExp}
                            onToggle={() =>
                              setExpandedArchivedSymbol((curr) =>
                                curr?.toUpperCase() === exitedMember.nseSymbol.toUpperCase()
                                  ? null
                                  : exitedMember.nseSymbol
                              )
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Subthemes for Hub Themes (e.g. Urbanisation, Railway Modernisation) */}
      {subthemes.length > 0 && (
        <section
          data-section-kind="subthemes"
          aria-labelledby="subthemes-heading"
          style={{ display: "flex", flexDirection: "column", gap: 14 }}
        >
          <div className="section-head">
            <h2 id="subthemes-heading" className="editorial-h2">
              Inside {theme.shortName || theme.name}
            </h2>
            <span className="editorial-meta tabular-nums">
              {subthemes.length} {subthemes.length === 1 ? "subtheme" : "subthemes"}
            </span>
          </div>

          <div className={getAdaptiveGridClass(subthemes.length)}>
            {subthemes.map((sub) => (
              <SubthemeIllustratedCard
                key={sub.themeId}
                subtheme={sub}
                onSelect={(subId) =>
                  navigate({
                    view: "theme",
                    themeId: subId,
                    fromThemeId: theme.themeId,
                  })
                }
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. HOW IT WORKS — Strictly BELOW Companies (Assemblies, Industry Stories, Scenario Mechanics) */}
      {hasHowItWorksSection && (
        <section
          data-section-kind="how-it-works"
          aria-label="How it works"
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          {(assembly || hasVisualStory) && (
            <span className="eyebrow eyebrow--accent">How it works</span>
          )}

          {assembly && (
            <InteractiveAssemblyViewer
              assembly={assembly}
              initialPartId={focusPartId ?? null}
              onSelectPart={(partId) => {
                rememberPartSelection(
                  `theme:${theme.themeId}`,
                  partId,
                  typeof window !== "undefined" ? window.scrollY : 0
                );
              }}
              onNavigateTheme={(targetThemeId) =>
                navigate(
                  { view: "theme", themeId: targetThemeId, fromThemeId: theme.themeId },
                  { recordTrail: true }
                )
              }
              onNavigateCompany={(symbol, ctx) => {
                const partId = ctx?.fromPartId ?? undefined;
                const scrollY =
                  ctx?.fromScrollY ?? (typeof window !== "undefined" ? window.scrollY : 0);
                rememberViewContext(`theme:${theme.themeId}`, {
                  assemblyPartId: partId ?? null,
                  selectedCompanySymbol: symbol,
                  expandedCompanySymbol: expandedSymbol,
                  scrollY,
                });
                navigate(
                  {
                    view: "company",
                    symbol,
                    fromThemeId: ctx?.fromThemeId ?? theme.themeId,
                    fromPartId: partId,
                    fromExpandedSymbol: expandedSymbol ?? undefined,
                    fromScrollY: scrollY,
                  },
                  {
                    recordTrail: false,
                    fromPartId: partId,
                    fromExpandedSymbol: expandedSymbol ?? undefined,
                    fromScrollY: scrollY,
                    returnContext: {
                      assemblyPartId: partId ?? null,
                      selectedCompanySymbol: symbol,
                      expandedCompanySymbol: expandedSymbol,
                      scrollY,
                    },
                  }
                );
              }}
            />
          )}

          {hasVisualStory && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {curatedStories.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Visual explanations for this theme"
                  className="filter-wrap-row"
                >
                  {curatedStories.map((story, idx) => {
                    const isSelected = idx === safeStoryIdx;
                    return (
                      <button
                        key={story.storyId}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className="search-hint-chip"
                        onClick={() => setActiveStoryIndex(idx)}
                        style={{
                          backgroundColor: isSelected
                            ? "var(--surface-editorial-highlight)"
                            : "var(--surface-card)",
                          borderColor: isSelected
                            ? "var(--accent-primary)"
                            : "var(--border-subtle)",
                          color: isSelected ? "var(--accent-primary)" : "var(--ink-secondary)",
                          fontWeight: isSelected ? 600 : 500,
                        }}
                      >
                        {story.title}
                      </button>
                    );
                  })}
                </div>
              )}

              <VisualStoryEngine
                story={activeVisualStory}
                legacyJourney={fallbackLegacyJourney}
                initialStageId={focusStageId ?? null}
                onSelectStage={(stageId: string | null) => {
                  rememberStageSelection(
                    `theme:${theme.themeId}`,
                    stageId,
                    typeof window !== "undefined" ? window.scrollY : 0
                  );
                }}
                onNavigateTheme={(targetThemeId: string) =>
                  navigate(
                    { view: "theme", themeId: targetThemeId, fromThemeId: theme.themeId },
                    { recordTrail: true }
                  )
                }
                onNavigateCompany={(
                  symbol: string,
                  ctx?: {
                    readonly fromThemeId?: string;
                    readonly fromStageId?: string;
                    readonly fromScrollY?: number;
                  }
                ) => {
                  const stageId = ctx?.fromStageId ?? undefined;
                  const scrollY =
                    ctx?.fromScrollY ?? (typeof window !== "undefined" ? window.scrollY : 0);
                  rememberViewContext(`theme:${theme.themeId}`, {
                    storyStageId: stageId ?? null,
                    selectedCompanySymbol: symbol,
                    expandedCompanySymbol: expandedSymbol,
                    scenarioDirection: interactiveModel ? scenarioDirection : undefined,
                    scrollY,
                  });
                  navigate(
                    {
                      view: "company",
                      symbol,
                      fromThemeId: ctx?.fromThemeId ?? theme.themeId,
                      fromStageId: stageId,
                      fromScenarioDir: interactiveModel ? scenarioDirection : undefined,
                      fromExpandedSymbol: expandedSymbol ?? undefined,
                      fromScrollY: scrollY,
                    },
                    {
                      recordTrail: false,
                      fromStageId: stageId,
                      fromScenarioDir: interactiveModel ? scenarioDirection : undefined,
                      fromExpandedSymbol: expandedSymbol ?? undefined,
                      fromScrollY: scrollY,
                      returnContext: {
                        storyStageId: stageId ?? null,
                        selectedCompanySymbol: symbol,
                        expandedCompanySymbol: expandedSymbol,
                        scenarioDirection: interactiveModel ? scenarioDirection : undefined,
                        scrollY,
                      },
                    }
                  );
                }}
              />
            </div>
          )}

          {/* Collapsible Deeper Scenario Mechanics, Regulation & Offsets (Strictly Below Companies) */}
          {hasScenarioDeepBlock && (
            <details className="editorial-details scenario-deep-mechanics">
              <summary
                style={{
                  fontSize: "0.9375rem",
                  fontWeight: 600,
                  color: "var(--ink-primary)",
                }}
              >
                <span>
                  {theme.themeId === "thm_gold_prices_change"
                    ? "How gold prices affect these businesses"
                    : "How this works in detail"}
                </span>
                <ChevronDown size={16} strokeWidth={1.9} aria-hidden="true" />
              </summary>

              <div
                style={{
                  padding: "0 16px 16px",
                  borderTop: "1px solid var(--border-subtle)",
                  paddingTop: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {deepMechanics.length > 0 ? (
                  deepMechanics.map((item, idx) => (
                    <div
                      key={item.id ?? `mech-${idx}`}
                      style={{ display: "flex", flexDirection: "column", gap: 4 }}
                    >
                      <h3
                        style={{
                          margin: 0,
                          fontSize: "0.90625rem",
                          fontWeight: 600,
                          color: "var(--ink-primary)",
                        }}
                      >
                        {normalizeIndianCurrencyDisplay(item.title)}
                      </h3>
                      <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.875rem" }}>
                        {normalizeIndianCurrencyDisplay(item.body)}
                      </p>
                      {item.sourceUrl && (
                        <div>
                          <a
                            href={item.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              fontSize: "0.8125rem",
                              fontWeight: 500,
                            }}
                          >
                            <span>{item.sourceLabel || "View regulatory source"}</span>
                            <ExternalLink size={12} strokeWidth={1.9} aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  theme.macroDetails && (
                    <>
                      <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.875rem" }}>
                        <strong style={{ color: "var(--ink-primary)" }}>Mechanism:</strong>{" "}
                        {normalizeIndianCurrencyDisplay(theme.macroDetails.transmissionPath)}
                      </p>

                      {theme.macroDetails.mechanisms && theme.macroDetails.mechanisms.length > 0 && (
                        <ul
                          style={{
                            listStyle: "none",
                            margin: 0,
                            padding: 0,
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                          }}
                        >
                          {theme.macroDetails.mechanisms.map((mech) => (
                            <li
                              key={mech.id}
                              style={{
                                display: "flex",
                                alignItems: "baseline",
                                flexWrap: "wrap",
                                gap: "4px 8px",
                                fontSize: "0.875rem",
                              }}
                            >
                              <span
                                className={`scenario-direction-pill scenario-direction--${mech.direction}`}
                                style={{ flexShrink: 0 }}
                              >
                                {getMechanismDirectionLabel(mech.direction)}
                              </span>
                              <span className="no-truncate-prose" style={{ color: "var(--ink-primary)" }}>
                                <strong style={{ fontWeight: 600 }}>
                                  {normalizeIndianCurrencyDisplay(mech.label)}
                                </strong>
                                {mech.detail
                                  ? ` — ${normalizeIndianCurrencyDisplay(mech.detail)}`
                                  : ""}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {theme.macroDetails.counterforce && (
                        <p className="editorial-prose no-truncate-prose" style={{ fontSize: "0.875rem" }}>
                          <strong style={{ color: "var(--ink-primary)" }}>
                            What can offset this:
                          </strong>{" "}
                          {normalizeIndianCurrencyDisplay(theme.macroDetails.counterforce)}
                          {theme.macroDetails.failureCondition
                            ? ` (${normalizeIndianCurrencyDisplay(theme.macroDetails.failureCondition)})`
                            : ""}
                        </p>
                      )}
                    </>
                  )
                )}
              </div>
            </details>
          )}

          {/* Financial Characteristic Measurement Rule (Below Companies) */}
          {hasFinancialRuleBlock && theme.financialRule && (
            <div
              className="no-truncate-prose"
              style={{
                padding: "13px 16px",
                borderLeft: "2.5px solid var(--kind-financial-accent)",
                backgroundColor: "var(--surface-secondary)",
                border: "1px solid var(--border-subtle)",
                borderLeftWidth: 3,
                borderLeftColor: "var(--kind-financial-accent)",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.875rem",
                lineHeight: 1.52,
                color: "var(--ink-secondary)",
              }}
            >
              <strong style={{ color: "var(--ink-primary)" }}>How this is measured:</strong>{" "}
              {normalizeIndianCurrencyDisplay(theme.financialRule.formula)}
              {theme.financialRule.windowYears
                ? ` (${theme.financialRule.windowYears}-year multi-period check).`
                : "."}{" "}
              {theme.financialRule.falsePositiveGuard &&
                normalizeIndianCurrencyDisplay(theme.financialRule.falsePositiveGuard)}
            </div>
          )}
        </section>
      )}

      {/* 4–6. Upstream & Downstream, Economic Sensitivities & Related Themes */}
      {hasConnectionsGraphContent && (
        <ThemeConnectionsGraph
          theme={theme}
          onNavigateTheme={(targetId, viaEdgeVerb) =>
            navigate(
              {
                view: "theme",
                themeId: targetId,
                fromThemeId: theme.themeId,
              },
              { recordTrail: true, viaEdgeVerb }
            )
          }
        />
      )}

      {/* Fallback Economic Sensitivities Strip if Graph Returned Empty */}
      {hasFallbackSensitivityStrip && (
        <section
          data-section-kind="sensitivities"
          aria-labelledby="theme-sensitivities-heading"
          className="theme-sensitivity-strip"
        >
          <h2 id="theme-sensitivities-heading" className="editorial-h2">
            Economic sensitivities
          </h2>
          {economicSensitivities.map((item) => (
            <div key={item.id} className="theme-sensitivity-item">
              <div className="theme-sensitivity-item__body">
                <h3 className="theme-sensitivity-item__title">{item.title}</h3>
                <p className="theme-sensitivity-item__summary no-truncate-prose">
                  {normalizeIndianCurrencyDisplay(item.summary)}
                </p>
              </div>
              {item.targetThemeId && (
                <button
                  type="button"
                  className="theme-sensitivity-item__cta"
                  onClick={() =>
                    navigate(
                      {
                        view: "theme",
                        themeId: item.targetThemeId!,
                        fromThemeId: theme.themeId,
                      },
                      { recordTrail: true }
                    )
                  }
                >
                  <span>{item.exploreLabel.replace(/\s*→\s*$/, "")}</span>
                  <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {/* Quiet Footer Navigation */}
      <div
        data-section-kind="related"
        style={{
          paddingTop: 12,
          borderTop: "1px solid var(--border-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "6px 16px",
        }}
      >
        <button
          type="button"
          className="text-link-btn"
          style={{ fontSize: "0.875rem" }}
          onClick={() =>
            navigate({ view: "value-chain", themeId: theme.themeId }, { recordTrail: false })
          }
        >
          <span>
            {theme.themeKind === "BUSINESS_ACTIVITY"
              ? "Full supply chain & sensitivities"
              : "Economic sensitivities & context"}
          </span>
          <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
        </button>

        {primarySupertheme && (
          <button
            type="button"
            className="text-link-btn"
            style={{ fontSize: "0.875rem", color: "var(--ink-secondary)" }}
            onClick={() =>
              navigate(
                { view: "supertheme", superthemeId: primarySupertheme.id },
                { recordTrail: false }
              )
            }
          >
            <span>Explore {primarySupertheme.title}</span>
            <ArrowRight size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
