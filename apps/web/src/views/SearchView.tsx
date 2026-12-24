import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  FileText,
  History,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  COMMERCIAL_MATURITY_META,
  type CompanyProfile,
  type CompanyThemeMembership,
  type PastelFamilyId,
  type SearchViewProps,
  type ThemeCard,
} from "../data/types";
import {
  formatDayDelta,
  formatInrPrice,
  formatShortDate,
  formatSubindexLabel,
  getCompanyMonogram,
  useLattice,
} from "../data/store";

interface ActiveLensToken {
  readonly id: string;
  readonly kind: "theme" | "dna";
  readonly label: string;
  readonly pastelFamily: PastelFamilyId;
  readonly aliasMatched?: string;
}

interface CuratedSearchPrompt {
  readonly id: string;
  readonly question: string;
  readonly eyebrow: string;
  readonly pastel: PastelFamilyId;
  readonly query?: string;
  readonly lensIds?: readonly string[];
  readonly directThemeId?: string;
}

const CURIOSITY_PROMPTS: readonly CuratedSearchPrompt[] = [
  {
    id: "prompt_mtar_sofc",
    question: "Which Indian precision supplier gets ~70% of revenue from AI data-centre fuel cells?",
    eyebrow: "Value Chain × Data-Centre Power",
    pastel: "sand",
    query: "Bloom Energy",
  },
  {
    id: "prompt_siemens_enrin",
    question: "Who builds high-voltage transformers after Siemens demerged Siemens Energy India?",
    eyebrow: "Industry Bottlenecks · Grid",
    pastel: "periwinkle",
    lensIds: ["thm_transformer_grid_bottlenecks"],
  },
  {
    id: "prompt_crude_oil",
    question: "Which NSE 500 businesses benefit when crude oil falls?",
    eyebrow: "Commodity Exposure",
    pastel: "clay",
    lensIds: ["thm_falling_crude_oil"],
  },
  {
    id: "prompt_abb_exit",
    question: "What happened to ABB India's robotics division in March 2026?",
    eyebrow: "Corporate-Action Audit",
    pastel: "periwinkle",
    query: "ABB + Robotics",
  },
  {
    id: "prompt_robotics_wc",
    question: "Robotics & Autonomous Systems + Positive Working Capital",
    eyebrow: "Multi-Lens Intersection",
    pastel: "lavender",
    query: "Robotics + Positive Working Capital",
  },
  {
    id: "prompt_transition_watch",
    question: "Which legacy Indian incumbents disclose active EV, AI, or clean-energy pivots?",
    eyebrow: "Transition Watch · Archetype #13",
    pastel: "transition",
    lensIds: ["thm_disruption_ai_ev_digital"],
  },
];

const CAPABILITY_CHIPS: readonly string[] = [
  "roller screws",
  "Sanand OSAT",
  "Bloom Energy",
  "FeSynRM",
  "ASRS",
  "gigafactory",
];

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+&.\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function shortThemeLabel(name: string): string {
  const first = name.split(/\s*[,&–—:]\s*/)[0]?.trim() || name;
  return first.length <= 24 ? first : `${first.slice(0, 22).trimEnd()}…`;
}

export function SearchView({ initialQuery, initialLenses }: SearchViewProps) {
  const {
    atlas,
    capTier,
    setCapTier,
    getTheme,
    getArchetype,
    getQuote,
    getCompanyMemberships,
    matchesCapTier,
    navigate,
    openCitation,
  } = useLattice();

  const [rawQuery, setRawQuery] = useState<string>(initialQuery ?? "");
  const [pinnedLensIds, setPinnedLensIds] = useState<string[]>(
    initialLenses ? [...initialLenses] : []
  );
  const [dismissedParsedIds, setDismissedParsedIds] = useState<string[]>([]);
  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);

  useEffect(() => {
    if (initialQuery !== undefined) {
      setRawQuery(initialQuery);
      setDismissedParsedIds([]);
    }
  }, [initialQuery]);

  useEffect(() => {
    if (initialLenses !== undefined) {
      setPinnedLensIds([...initialLenses]);
    }
  }, [initialLenses]);

  // Build lookup of launch themes & Financial DNA lenses for instant natural-language parsing
  const launchThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    return atlas.themes.filter((t) => t.activeMembers.length > 0);
  }, [atlas]);

  const dnaCatalogList = useMemo(() => {
    if (!atlas) return [];
    return Object.values(atlas.financialCharacteristicsCatalog);
  }, [atlas]);

  const resolveLensById = (id: string): ActiveLensToken | null => {
    if (!atlas) return null;
    const theme = getTheme(id);
    if (theme) {
      return {
        id: theme.themeId,
        kind: "theme",
        label: shortThemeLabel(theme.name),
        pastelFamily: theme.pastelFamilyId,
      };
    }
    const dna = atlas.financialCharacteristicsCatalog[id];
    if (dna) {
      return {
        id: dna.id,
        kind: "dna",
        label: dna.shortLabel,
        pastelFamily: "lavender",
      };
    }
    return null;
  };

  // Parse natural-language query segments (e.g. "Robotics + Positive Working Capital", "Precision + China+1")
  const {
    activeLenses,
    residualTerms,
    mentionsPositiveWcAlias,
    hasDisciplinedWcLens,
    hasNegativeWcLens,
  } = useMemo(() => {
    const parsedMap = new Map<string, ActiveLensToken>();
    const residual: string[] = [];
    let positiveAliasDetected = false;

    for (const id of pinnedLensIds) {
      const token = resolveLensById(id);
      if (token) parsedMap.set(token.id, token);
    }

    const trimmed = rawQuery.trim();
    const isCompound = /\s+\+\s+|\s+(?:and|with)\s+/i.test(trimmed);

    // Split carefully so "China+1" stays intact!
    const rawSegments = trimmed
      ? trimmed
          .split(/\s*\+\s*(?!1\b)|\s+(?:and|with)\s+/i)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const matchDnaSegment = (segNorm: string): ActiveLensToken | null => {
      if (!atlas) return null;
      if (/\bpositive\s+(?:working\s+capital|wc)\b/i.test(segNorm)) {
        positiveAliasDetected = true;
        const dna = atlas.financialCharacteristicsCatalog["dna_disciplined_wc"];
        return {
          id: "dna_disciplined_wc",
          kind: "dna",
          label: dna?.shortLabel ?? "WC Disciplined",
          pastelFamily: "lavender",
          aliasMatched: "Positive Working Capital",
        };
      }
      for (const dna of dnaCatalogList) {
        const candidates = [
          dna.label,
          dna.shortLabel,
          ...(dna.searchAliases ?? []),
        ].map(normalizeText);
        if (
          candidates.some(
            (c) =>
              c === segNorm ||
              (segNorm.length >= 5 && (c.includes(segNorm) || segNorm.includes(c)))
          )
        ) {
          if (dna.id === "dna_disciplined_wc" && segNorm.includes("positive")) {
            positiveAliasDetected = true;
          }
          return {
            id: dna.id,
            kind: "dna",
            label: dna.shortLabel,
            pastelFamily: "lavender",
          };
        }
      }
      return null;
    };

    const matchThemeSegment = (segNorm: string): ActiveLensToken | null => {
      if (segNorm.length < 3) return null;
      // Avoid auto-consuming generic company queries like "ABB" or "MTAR"
      for (const theme of launchThemes) {
        const themeNorm = normalizeText(theme.name);
        const slugNorm = normalizeText(theme.slug.replace(/-/g, " "));
        const firstPart = normalizeText(theme.name.split("&")[0] ?? "");
        if (
          segNorm === themeNorm ||
          segNorm === slugNorm ||
          segNorm === firstPart ||
          (isCompound && segNorm.length >= 4 && (themeNorm.includes(segNorm) || slugNorm.includes(segNorm))) ||
          (segNorm.includes("china+1") && theme.themeId === "thm_china_plus_one") ||
          (segNorm.includes("china 1") && theme.themeId === "thm_china_plus_one") ||
          (segNorm === "transition watch" && theme.themeId === "thm_disruption_ai_ev_digital")
        ) {
          return {
            id: theme.themeId,
            kind: "theme",
            label: shortThemeLabel(theme.name),
            pastelFamily: theme.pastelFamilyId,
          };
        }
      }
      return null;
    };

    // Detect "positive working capital" anywhere in the full query
    if (/\bpositive\s+(?:working\s+capital|wc)\b/i.test(trimmed)) {
      positiveAliasDetected = true;
    }

    for (const seg of rawSegments) {
      const segNorm = normalizeText(seg);
      if (!segNorm) continue;

      const dnaHit = matchDnaSegment(segNorm);
      if (dnaHit && !dismissedParsedIds.includes(dnaHit.id)) {
        parsedMap.set(dnaHit.id, dnaHit);
        continue;
      }

      const themeHit = matchThemeSegment(segNorm);
      if (themeHit && !dismissedParsedIds.includes(themeHit.id)) {
        parsedMap.set(themeHit.id, themeHit);
        continue;
      }

      residual.push(seg);
    }

    const list = Array.from(parsedMap.values());
    return {
      activeLenses: list,
      residualTerms: residual,
      mentionsPositiveWcAlias: positiveAliasDetected,
      hasDisciplinedWcLens: list.some((l) => l.id === "dna_disciplined_wc"),
      hasNegativeWcLens:
        list.some((l) => l.id === "dna_negative_working_capital") ||
        list.some((l) => l.id === "thm_negative_wc_pricing_power"),
    };
  }, [atlas, dismissedParsedIds, dnaCatalogList, launchThemes, pinnedLensIds, rawQuery]);

  const hasActiveSearch =
    rawQuery.trim().length > 0 || activeLenses.length > 0;

  const themeLensIds = activeLenses.filter((l) => l.kind === "theme").map((l) => l.id);
  const dnaLensIds = activeLenses.filter((l) => l.kind === "dna").map((l) => l.id);

  // Detect corporate-action / exited-theme matches (e.g., ABB + Robotics, Siemens + Transformer)
  const archivalNotices = useMemo(() => {
    if (!atlas || !hasActiveSearch) return [];
    const fullNorm = normalizeText(rawQuery);
    const notices: {
      readonly theme: ThemeCard;
      readonly member: CompanyThemeMembership;
    }[] = [];

    for (const theme of atlas.themes) {
      for (const exited of theme.exitedOrDivested) {
        const symNorm = exited.nseSymbol.toLowerCase();
        const nameNorm = exited.companyName.toLowerCase();
        const themeNorm = theme.name.toLowerCase();

        const mentionsCompany =
          (fullNorm.length >= 2 &&
            (fullNorm.includes(symNorm) ||
              fullNorm.includes(nameNorm.split(" ")[0]))) ||
          residualTerms.some((t) => {
            const tn = t.toLowerCase();
            return symNorm.includes(tn) || nameNorm.includes(tn);
          });

        const mentionsTheme =
          themeLensIds.includes(theme.themeId) ||
          themeNorm
            .split(/\s+/)
            .some((w) => w.length >= 5 && fullNorm.includes(w));

        if (mentionsCompany && (mentionsTheme || fullNorm.includes("exit") || fullNorm.includes("divest") || fullNorm.includes("demerg"))) {
          notices.push({ theme, member: exited });
        }
      }
    }
    return notices;
  }, [atlas, hasActiveSearch, rawQuery, residualTerms, themeLensIds]);

  // Instant Zero-Latency Theme & Company Results
  const { matchingThemes, matchingCompanies, hiddenByCapCount } = useMemo(() => {
    if (!atlas || !hasActiveSearch) {
      return {
        matchingThemes: [] as ThemeCard[],
        matchingCompanies: [] as {
          readonly company: CompanyProfile;
          readonly activeMemberships: readonly {
            readonly theme: ThemeCard;
            readonly member: CompanyThemeMembership;
          }[];
          readonly matchedRole: string;
          readonly matchedSnippet: string | null;
        }[],
        hiddenByCapCount: 0,
      };
    }

    const textTokens = residualTerms
      .flatMap((seg) => normalizeText(seg).split(" "))
      .filter((t) => t.length >= 2);
    const fullQueryNorm = normalizeText(rawQuery);

    // 1. Matching Theme Cards
    const scoredThemes: { theme: ThemeCard; score: number }[] = [];
    for (const theme of atlas.themes) {
      let score = 0;
      if (themeLensIds.includes(theme.themeId)) {
        score += 100;
      }
      if (
        hasNegativeWcLens &&
        theme.themeId === "thm_negative_wc_pricing_power"
      ) {
        score += 90;
      }

      const arch = getArchetype(theme.archetypeId);
      const haystack = normalizeText(
        [
          theme.name,
          theme.slug,
          theme.oneLineThesis,
          arch?.name ?? "",
          ...(theme.disambiguationNotes ?? []),
          ...theme.valueChainEdges.map((e) => e.relationshipVerb),
        ].join(" ")
      );

      if (textTokens.length > 0) {
        const allHit = textTokens.every((tok) => haystack.includes(tok));
        const anyHit = textTokens.some((tok) => haystack.includes(tok));
        if (allHit) score += 50;
        else if (anyHit) score += 15;
      }

      // Also elevate themes whose active members match the text search (e.g., "Bloom Energy" -> Data-Centre Power)
      if (textTokens.length > 0 && theme.activeMembers.length > 0) {
        const memberHit = theme.activeMembers.some((m) => {
          const mHay = normalizeText(
            [
              m.companyName,
              m.nseSymbol,
              m.roleSummary,
              m.contextThesis,
              ...m.citations.map((c) => `${c.documentTitle} ${c.verbatimQuote}`),
            ].join(" ")
          );
          return textTokens.every((tok) => mHay.includes(tok));
        });
        if (memberHit) score += 30;
      }

      if (score > 0) {
        if (theme.activeMembers.length > 0) score += 10;
        scoredThemes.push({ theme, score });
      }
    }

    scoredThemes.sort((a, b) => b.score - a.score);
    const themesOut = scoredThemes.slice(0, 6).map((s) => s.theme);

    // 2. Matching NSE 500 Companies (strictly active for selected theme lenses!)
    let capFilteredOut = 0;
    const companiesOut: {
      readonly company: CompanyProfile;
      readonly activeMemberships: readonly {
        readonly theme: ThemeCard;
        readonly member: CompanyThemeMembership;
      }[];
      readonly matchedRole: string;
      readonly matchedSnippet: string | null;
      readonly sortScore: number;
    }[] = [];

    for (const company of atlas.companies) {
      const { active } = getCompanyMemberships(company.nseSymbol);
      const activeThemeSet = new Set(active.map((a) => a.theme.themeId));
      const dnaSet = new Set(company.financialCharacteristics);

      // Must satisfy ALL active theme lenses (strictly active, excludes ABB in Robotics!)
      if (themeLensIds.length > 0) {
        const matchesAllThemes = themeLensIds.every((tid) => activeThemeSet.has(tid));
        if (!matchesAllThemes) continue;
      }

      // Must satisfy ALL active financial DNA lenses
      if (dnaLensIds.length > 0) {
        const matchesAllDna = dnaLensIds.every((did) => {
          if (dnaSet.has(did)) return true;
          // If company is active in Negative WC & Pricing Power theme, honor negative WC lens too
          if (
            did === "dna_negative_working_capital" &&
            activeThemeSet.has("thm_negative_wc_pricing_power")
          ) {
            return true;
          }
          return false;
        });
        if (!matchesAllDna) continue;
      }

      // Check free-text tokens against company profile, roles, theses, and filing quotes
      let matchedSnippet: string | null = null;
      let textScore = 0;

      if (textTokens.length > 0) {
        const identityHay = normalizeText(
          `${company.companyName} ${company.legalName} ${company.nseSymbol} ${company.legacyNseIndustry} ${company.businessEssence ?? ""}`
        );
        const dnaHay = normalizeText(
          company.financialCharacteristics
            .map((id) => {
              const def = atlas.financialCharacteristicsCatalog[id];
              return def ? `${def.label} ${(def.searchAliases ?? []).join(" ")}` : id;
            })
            .join(" ")
        );
        const memberHay = normalizeText(
          active
            .map(
              (a) =>
                `${a.theme.name} ${a.member.roleSummary} ${a.member.contextThesis} ${a.member.classification.materialityScopeNote ?? ""} ${a.member.citations.map((c) => `${c.documentTitle} ${c.verbatimQuote}`).join(" ")}`
            )
            .join(" ")
        );

        const combined = `${identityHay} ${dnaHay} ${memberHay}`;
        const matchesAllTokens = textTokens.every((tok) => combined.includes(tok));
        if (!matchesAllTokens) continue;

        if (identityHay.includes(fullQueryNorm) || company.nseSymbol.toLowerCase() === fullQueryNorm) {
          textScore += 60;
        } else {
          textScore += 30;
        }

        // Capture a crisp filing or role snippet when matching a physical capability or quote
        for (const entry of active) {
          for (const cit of entry.member.citations) {
            const citNorm = normalizeText(`${cit.documentTitle} ${cit.verbatimQuote}`);
            if (textTokens.some((tok) => citNorm.includes(tok))) {
              matchedSnippet = `${entry.theme.name.split("&")[0].trim()}: “${cit.verbatimQuote}”`;
              break;
            }
          }
          if (matchedSnippet) break;
          const thesisNorm = normalizeText(`${entry.member.roleSummary} ${entry.member.contextThesis}`);
          if (textTokens.some((tok) => thesisNorm.includes(tok))) {
            matchedSnippet = `${entry.theme.name.split("&")[0].trim()}: ${entry.member.contextThesis}`;
            break;
          }
        }
      }

      // Apply global cap-tier filter cleanly
      if (!matchesCapTier(company)) {
        capFilteredOut += 1;
        continue;
      }

      // Choose the best contextual role line to display
      const primaryMatchedMembership =
        (themeLensIds.length > 0
          ? active.find((a) => themeLensIds.includes(a.theme.themeId))
          : active[0]) ?? active[0];

      const matchedRole =
        primaryMatchedMembership?.member.roleSummary ??
        company.businessEssence ??
        company.legacyNseIndustry;

      const maturityRank = primaryMatchedMembership
        ? COMMERCIAL_MATURITY_META[
            primaryMatchedMembership.member.classification.commercialMaturity
          ]?.rank ?? 5
        : 9;

      companiesOut.push({
        company,
        activeMemberships: active,
        matchedRole,
        matchedSnippet,
        sortScore: textScore + (10 - maturityRank) * 5 + active.length,
      });
    }

    companiesOut.sort((a, b) => b.sortScore - a.sortScore);

    return {
      matchingThemes: themesOut,
      matchingCompanies: companiesOut,
      hiddenByCapCount: capFilteredOut,
    };
  }, [
    atlas,
    dnaLensIds,
    getArchetype,
    getCompanyMemberships,
    hasActiveSearch,
    hasNegativeWcLens,
    matchesCapTier,
    rawQuery,
    residualTerms,
    themeLensIds,
  ]);

  const togglePinnedLens = (id: string) => {
    setDismissedParsedIds((prev) => prev.filter((x) => x !== id));
    setPinnedLensIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const removeLens = (lens: ActiveLensToken) => {
    setPinnedLensIds((prev) => prev.filter((x) => x !== lens.id));
    setDismissedParsedIds((prev) => (prev.includes(lens.id) ? prev : [...prev, lens.id]));

    // If the query text directly named this lens, strip that segment neatly
    if (rawQuery.trim()) {
      const cleaned = rawQuery
        .split(/\s*\+\s*(?!1\b)|\s+(?:and|with)\s+/i)
        .filter((seg) => {
          const sn = normalizeText(seg);
          if (lens.id === "dna_disciplined_wc" && /positive.*(working capital|wc)|wc disciplined/i.test(sn)) {
            return false;
          }
          return !sn.includes(normalizeText(lens.label)) && !normalizeText(lens.label).includes(sn);
        })
        .join(" + ");
      setRawQuery(cleaned);
    }
  };

  const switchWorkingCapitalLens = (targetId: "dna_negative_working_capital" | "dna_disciplined_wc") => {
    const otherId =
      targetId === "dna_negative_working_capital"
        ? "dna_disciplined_wc"
        : "dna_negative_working_capital";

    setDismissedParsedIds((prev) =>
      prev.filter((x) => x !== targetId).concat(otherId)
    );
    setPinnedLensIds((prev) => [
      ...prev.filter((x) => x !== otherId && x !== targetId && x !== "thm_negative_wc_pricing_power"),
      targetId,
    ]);

    if (rawQuery.trim()) {
      const replacement =
        targetId === "dna_negative_working_capital"
          ? "Negative Working Capital"
          : "WC Disciplined";
      const updated = rawQuery.replace(
        /\b(positive\s+working\s+capital|positive\s+wc|wc\s+disciplined|negative\s+working\s+capital|negative\s+wc)\b/gi,
        replacement
      );
      setRawQuery(updated);
    }
  };

  const clearAllSearch = () => {
    setRawQuery("");
    setPinnedLensIds([]);
    setDismissedParsedIds([]);
  };

  const applyPrompt = (prompt: CuratedSearchPrompt) => {
    setDismissedParsedIds([]);
    if (prompt.directThemeId) {
      navigate({ view: "theme", themeId: prompt.directThemeId }, { recordTrail: true });
      return;
    }
    setRawQuery(prompt.query ?? "");
    setPinnedLensIds(prompt.lensIds ? [...prompt.lensIds] : []);
  };

  const showWcTransparencyBar =
    mentionsPositiveWcAlias || hasDisciplinedWcLens || hasNegativeWcLens;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Editorial Header */}
      <header style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <p className="eyebrow eyebrow--accent">Smart Search &amp; Multi-Lens Explorer</p>
        <h1 className="editorial-h1">Ask the Indian Economy a Question</h1>
      </header>

      {/* Persistent Warm-Paper Search Input */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            backgroundColor: "var(--surface-card)",
            border: "1.5px solid var(--border-strong)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-card)",
            paddingInline: "13px 10px",
            minHeight: 50,
          }}
        >
          <Search
            size={18}
            strokeWidth={1.9}
            color="var(--ink-muted)"
            style={{ flexShrink: 0, marginRight: 10 }}
            aria-hidden="true"
          />
          <label htmlFor="lattice-search-input" className="sr-only">
            Search themes, NSE 500 companies, components, or multi-lens intersections
          </label>
          <input
            id="lattice-search-input"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            role="searchbox"
            value={rawQuery}
            onChange={(e) => {
              setRawQuery(e.target.value);
              setDismissedParsedIds([]);
            }}
            placeholder="Try: Robotics + Positive Working Capital, roller screws, ABB…"
            autoComplete="off"
            spellCheck={false}
            style={{
              width: "100%",
              minWidth: 0,
              border: 0,
              outline: "none",
              background: "transparent",
              fontSize: "0.93rem",
              color: "var(--ink-primary)",
              padding: "11px 0",
            }}
          />

          {hasActiveSearch && (
            <button
              type="button"
              onClick={clearAllSearch}
              aria-label="Clear search query and active lenses"
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--ink-muted)",
                backgroundColor: "var(--surface-inset)",
                flexShrink: 0,
              }}
            >
              <X size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Active Multi-Lens Token Row + Add Lens Trigger */}
        {(activeLenses.length > 0 || hasActiveSearch) && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 7,
            }}
            aria-label="Active search lenses"
          >
            {activeLenses.map((lens, idx) => (
              <span
                key={lens.id}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                {idx > 0 && (
                  <span
                    style={{
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      color: "var(--ink-tertiary)",
                    }}
                    aria-hidden="true"
                  >
                    +
                  </span>
                )}
                <span
                  className={`pastel-pill pastel-${lens.pastelFamily}`}
                  style={{
                    minHeight: 32,
                    padding: "3px 6px 3px 11px",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  <span>{lens.label}</span>
                  <button
                    type="button"
                    onClick={() => removeLens(lens)}
                    aria-label={`Remove ${lens.label} lens`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                    }}
                  >
                    <X size={13} strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </span>
              </span>
            ))}

            {capTier !== "ALL" && (
              <span
                className="universe-pill"
                style={{ minHeight: 30, padding: "2px 10px", gap: 5 }}
              >
                <span>{capTier} Cap</span>
                <button
                  type="button"
                  onClick={() => setCapTier("ALL")}
                  aria-label="Reset cap-tier filter to All NSE 500"
                  style={{ display: "inline-flex", alignItems: "center" }}
                >
                  <X size={12} aria-hidden="true" />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsComposerOpen((v) => !v)}
              aria-expanded={isComposerOpen}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                minHeight: 32,
                padding: "3px 11px",
                borderRadius: "var(--radius-pill)",
                border: "1px dashed var(--border-strong)",
                backgroundColor: isComposerOpen ? "var(--accent-wash)" : "var(--surface-card)",
                color: isComposerOpen ? "var(--accent-primary)" : "var(--ink-secondary)",
                fontSize: "0.76rem",
                fontWeight: 500,
              }}
            >
              <Plus size={13} strokeWidth={2} aria-hidden="true" />
              <span>{isComposerOpen ? "Hide lenses" : "Add lens"}</span>
            </button>
          </div>
        )}

        {/* Inline Collapsible Lens Composer */}
        {isComposerOpen && (
          <div
            className="inset-well"
            style={{ padding: 14, display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div>
              <p className="eyebrow" style={{ marginBottom: 7 }}>
                Theme Lenses
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {launchThemes.slice(0, 10).map((t) => {
                  const selected = themeLensIds.includes(t.themeId);
                  return (
                    <button
                      key={t.themeId}
                      type="button"
                      className={`pastel-pill pastel-${t.pastelFamilyId}`}
                      onClick={() => togglePinnedLens(t.themeId)}
                      aria-pressed={selected}
                      style={{
                        minHeight: 30,
                        outline: selected ? "1.5px solid var(--accent-primary)" : undefined,
                        fontWeight: selected ? 600 : 500,
                      }}
                    >
                      <span>{shortThemeLabel(t.name)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="eyebrow" style={{ marginBottom: 7 }}>
                Financial Characteristics (DNA)
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {dnaCatalogList.slice(0, 8).map((dna) => {
                  const selected = dnaLensIds.includes(dna.id);
                  return (
                    <button
                      key={dna.id}
                      type="button"
                      className="pastel-pill pastel-lavender"
                      onClick={() => togglePinnedLens(dna.id)}
                      aria-pressed={selected}
                      style={{
                        minHeight: 30,
                        outline: selected ? "1.5px solid var(--accent-primary)" : undefined,
                        fontWeight: selected ? 600 : 500,
                      }}
                    >
                      <span>{dna.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Working Capital Transparency Bar (Positive WC Alias vs Negative WC Float) */}
        {showWcTransparencyBar && (
          <div
            role="note"
            style={{
              backgroundColor: "var(--surface-inset)",
              border: "1px solid var(--border-subtle)",
              borderLeft: "3px solid var(--accent-primary)",
              borderRadius: "var(--radius-sm)",
              padding: "11px 13px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            {hasDisciplinedWcLens || mentionsPositiveWcAlias ? (
              <>
                <p style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.5, color: "var(--ink-secondary)" }}>
                  <strong style={{ color: "var(--ink-primary)" }}>WC Disciplined</strong>{" "}
                  <span style={{ color: "var(--ink-muted)" }}>(alias: Positive Working Capital)</span>{" "}
                  — Tight receivables &amp; inventory turns with strong operating cash flow conversion.
                </p>
                <button
                  type="button"
                  className="text-link-btn"
                  style={{
                    fontSize: "0.8rem",
                    minHeight: 28,
                    alignSelf: "flex-start",
                    textAlign: "left",
                    justifyContent: "flex-start",
                    lineHeight: 1.35,
                  }}
                  onClick={() => switchWorkingCapitalLens("dna_negative_working_capital")}
                >
                  <span>Switch to Negative Working Capital Float</span>
                  <ArrowRight size={13} strokeWidth={2} style={{ flexShrink: 0 }} aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <p style={{ margin: 0, fontSize: "0.8rem", lineHeight: 1.5, color: "var(--ink-secondary)" }}>
                  <strong style={{ color: "var(--ink-primary)" }}>Negative Working Capital Float</strong>{" "}
                  — Businesses collecting customer cash ahead of supplier payables (screened with anti-distress guards).
                </p>
                <button
                  type="button"
                  className="text-link-btn"
                  style={{
                    fontSize: "0.8rem",
                    minHeight: 28,
                    alignSelf: "flex-start",
                    textAlign: "left",
                    justifyContent: "flex-start",
                    lineHeight: 1.35,
                  }}
                  onClick={() => switchWorkingCapitalLens("dna_disciplined_wc")}
                >
                  <span>Switch to WC Disciplined (Positive WC alias)</span>
                  <ArrowRight size={13} strokeWidth={2} style={{ flexShrink: 0 }} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* ZERO-STATE: GUIDED CURIOSITY & MULTI-LENS COMPOSER */}
      {!hasActiveSearch ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* 1. Six Real-Economy Curiosity Prompts */}
          <section aria-labelledby="curiosity-prompts-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Sparkles size={14} strokeWidth={1.9} color="var(--accent-primary)" aria-hidden="true" />
              <h2 id="curiosity-prompts-heading" className="eyebrow eyebrow--accent">
                Questions About India&apos;s Economy
              </h2>
            </div>

            <div className="roster-sheet">
              {CURIOSITY_PROMPTS.map((prompt, idx) => (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => applyPrompt(prompt)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "13px 15px",
                    borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    minHeight: 56,
                    transition: "background-color 140ms ease",
                  }}
                >
                  <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    <span
                      className={`pastel-pill pastel-${prompt.pastel}`}
                      style={{
                        alignSelf: "flex-start",
                        fontSize: "0.69rem",
                        padding: "1px 8px",
                      }}
                    >
                      {prompt.eyebrow}
                    </span>
                    <span
                      style={{
                        fontSize: "0.88rem",
                        fontWeight: 500,
                        color: "var(--ink-primary)",
                        lineHeight: 1.4,
                      }}
                    >
                      {prompt.question}
                    </span>
                  </div>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.9}
                    color="var(--accent-primary)"
                    style={{ flexShrink: 0 }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* 2. Interactive 2-Row Multi-Lens Composer */}
          <section
            aria-labelledby="combine-lenses-heading"
            className="folio-card"
            style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <SlidersHorizontal size={14} strokeWidth={1.9} color="var(--accent-primary)" aria-hidden="true" />
                <h2 id="combine-lenses-heading" className="eyebrow eyebrow--accent">
                  Combine Two Lenses
                </h2>
              </div>
              <span style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                Tap any theme + financial trait
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="eyebrow" style={{ fontSize: "0.68rem" }}>
                1. Real-Economy Themes
              </span>
              <div className="scroll-rail" style={{ paddingBlock: 2 }}>
                {launchThemes.slice(0, 8).map((t) => (
                  <button
                    key={t.themeId}
                    type="button"
                    className={`pastel-pill pastel-${t.pastelFamilyId}`}
                    onClick={() => togglePinnedLens(t.themeId)}
                    style={{ minHeight: 34, padding: "4px 12px", fontSize: "0.78rem", flexShrink: 0 }}
                  >
                    <span>{shortThemeLabel(t.name)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <span className="eyebrow" style={{ fontSize: "0.68rem" }}>
                2. Financial Characteristics
              </span>
              <div className="scroll-rail" style={{ paddingBlock: 2 }}>
                {dnaCatalogList.slice(0, 7).map((dna) => (
                  <button
                    key={dna.id}
                    type="button"
                    className="pastel-pill pastel-lavender"
                    onClick={() => togglePinnedLens(dna.id)}
                    style={{ minHeight: 34, padding: "4px 12px", fontSize: "0.78rem", flexShrink: 0 }}
                  >
                    <span>{dna.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 3. Physical Component & Filing Capability Lookups */}
          <section aria-labelledby="capability-search-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h2 id="capability-search-heading" className="eyebrow">
              Search by Physical Component or Filing Keyword
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
              {CAPABILITY_CHIPS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 34, padding: "0 12px", fontSize: "0.78rem" }}
                  onClick={() => setRawQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* LIVE GROUPED RESULTS */
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Corporate-Action / Divestiture Transparency Notices (e.g. ABB + Robotics) */}
          {archivalNotices.map(({ theme, member }) => (
            <section
              key={`arch-${theme.themeId}-${member.nseSymbol}`}
              aria-label={`Archived corporate action for ${member.companyName}`}
              style={{
                backgroundColor: "var(--surface-card)",
                border: "1px solid var(--axis-maturity-divested-border)",
                borderLeft: "3px solid var(--axis-maturity-divested-ink)",
                borderRadius: "var(--radius-md)",
                padding: 15,
                display: "flex",
                flexDirection: "column",
                gap: 10,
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
                <span
                  className="axis-pill axis-pill--compact axis-maturity-divested"
                  style={{
                    whiteSpace: "normal",
                    maxWidth: "100%",
                    borderRadius: "var(--radius-sm)",
                    lineHeight: 1.35,
                    textAlign: "left",
                  }}
                >
                  <History size={12} strokeWidth={2} style={{ flexShrink: 0 }} aria-hidden="true" />
                  <span>
                    {member.exitEffectiveDate
                      ? `Exited ${shortThemeLabel(theme.name)} · ${formatShortDate(member.exitEffectiveDate)}`
                      : `Exited ${shortThemeLabel(theme.name)}`}
                  </span>
                </span>
                <span style={{ fontSize: "0.73rem", color: "var(--ink-muted)" }}>
                  Excluded from active count
                </span>
              </div>

              <div>
                <h2 className="editorial-h3" style={{ fontSize: "1.06rem", fontWeight: 600 }}>
                  {member.companyName} ({member.nseSymbol} · NSE)
                </h2>
                <p className="editorial-prose" style={{ fontSize: "0.84rem", marginTop: 4 }}>
                  {member.contextThesis}
                </p>
              </div>

              {member.citations[0] && (
                <button
                  type="button"
                  className="citation-card"
                  onClick={() =>
                    openCitation({
                      citation: member.citations[0],
                      companyName: member.companyName,
                      nseSymbol: member.nseSymbol,
                      themeName: theme.name,
                      isin: member.isin,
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
                        fontSize: "0.78rem",
                        fontWeight: 600,
                        color: "var(--ink-primary)",
                      }}
                    >
                      <FileText
                        size={14}
                        color="var(--accent-primary)"
                        style={{ flexShrink: 0 }}
                        aria-hidden="true"
                      />
                      <span>{member.citations[0].documentTitle}</span>
                    </span>
                    <ArrowUpRight size={13} color="var(--accent-primary)" aria-hidden="true" />
                  </div>
                </button>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7 }}>
                <span style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                  Continuing themes:
                </span>
                {(member.retainedThemeIds ?? []).slice(0, 3).map((tid) => {
                  const retained = getTheme(tid);
                  if (!retained) return null;
                  return (
                    <button
                      key={tid}
                      type="button"
                      className={`pastel-pill pastel-${retained.pastelFamilyId}`}
                      onClick={() =>
                        navigate(
                          { view: "theme", themeId: tid, expandSymbol: member.nseSymbol },
                          { recordTrail: true, viaSymbol: member.nseSymbol }
                        )
                      }
                      style={{ minHeight: 28, fontSize: "0.74rem", fontWeight: 500 }}
                    >
                      <span>{shortThemeLabel(retained.name)}</span>
                      <ArrowRight size={11} aria-hidden="true" />
                    </button>
                  );
                })}
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: "0.78rem", marginLeft: "auto" }}
                  onClick={() =>
                    navigate({ view: "company", symbol: member.nseSymbol }, { recordTrail: false })
                  }
                >
                  <span>Full Business Map</span>
                  <ArrowRight size={12} aria-hidden="true" />
                </button>
              </div>
            </section>
          ))}

          {/* 1. Matching Theme Cards */}
          {matchingThemes.length > 0 && (
            <section
              aria-labelledby="matching-themes-heading"
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h2 id="matching-themes-heading" className="eyebrow">
                  Matching Theme Cards ({matchingThemes.length})
                </h2>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: 10,
                }}
              >
                {matchingThemes.map((theme) => {
                  const arch = getArchetype(theme.archetypeId);
                  const activeCount = theme.activeMembers.length;
                  const exitedCount = theme.exitedOrDivested.length;

                  return (
                    <button
                      key={theme.themeId}
                      type="button"
                      className="folio-card folio-card--interactive"
                      onClick={() =>
                        navigate({ view: "theme", themeId: theme.themeId }, { recordTrail: true })
                      }
                      style={{
                        textAlign: "left",
                        padding: "13px 14px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6,
                          }}
                        >
                          <span
                            className={`pastel-pill pastel-${theme.pastelFamilyId}`}
                            style={{ fontSize: "0.7rem", padding: "2px 8px" }}
                          >
                            {arch?.name ?? "Theme"}
                          </span>
                          <span
                            className="tabular-nums"
                            style={{ fontSize: "0.73rem", color: "var(--ink-muted)" }}
                          >
                            {activeCount > 0 ? `${activeCount} active` : "Ontology"}
                            {exitedCount > 0 ? ` · ${exitedCount} exited` : ""}
                          </span>
                        </div>

                        <h3 className="editorial-h3" style={{ fontWeight: 600, fontSize: "1.02rem" }}>
                          {theme.name}
                        </h3>

                        <p
                          style={{
                            margin: 0,
                            fontSize: "0.79rem",
                            lineHeight: 1.45,
                            color: "var(--ink-secondary)",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {theme.oneLineThesis}
                        </p>
                      </div>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: "0.76rem",
                          fontWeight: 600,
                          color: "var(--accent-primary)",
                        }}
                      >
                        <span>Open Theme Folio</span>
                        <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. Matching NSE 500 Businesses */}
          <section
            aria-labelledby="matching-companies-heading"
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
              <h2 id="matching-companies-heading" className="eyebrow">
                Matching NSE 500 Businesses ({matchingCompanies.length} active)
              </h2>

              {hiddenByCapCount > 0 && (
                <button
                  type="button"
                  className="text-link-btn"
                  style={{ fontSize: "0.76rem", minHeight: 24 }}
                  onClick={() => setCapTier("ALL")}
                >
                  +{hiddenByCapCount} in other cap tiers · Show all
                </button>
              )}
            </div>

            {matchingCompanies.length > 0 ? (
              <div className="roster-sheet">
                {matchingCompanies.map(
                  ({ company, activeMemberships, matchedRole, matchedSnippet }, idx) => {
                    const quote = getQuote(company.nseSymbol, company.isin);
                    const deltaClass =
                      quote?.dayChangePct == null
                        ? "quote-delta--flat"
                        : quote.dayChangePct > 0
                          ? "quote-delta--positive"
                          : quote.dayChangePct < 0
                            ? "quote-delta--negative"
                            : "quote-delta--flat";

                    return (
                      <article
                        key={company.nseSymbol}
                        style={{
                          padding: "14px 15px",
                          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                          display: "flex",
                          flexDirection: "column",
                          gap: 9,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: 10,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                { view: "company", symbol: company.nseSymbol },
                                { recordTrail: false }
                              )
                            }
                            style={{
                              display: "flex",
                              alignItems: "flex-start",
                              gap: 11,
                              textAlign: "left",
                              minWidth: 0,
                              flex: 1,
                            }}
                          >
                            <span className="monogram-badge" style={{ marginTop: 1 }}>
                              {getCompanyMonogram(company.companyName, company.nseSymbol)}
                            </span>
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "baseline",
                                  gap: 7,
                                  flexWrap: "wrap",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "0.96rem",
                                    fontWeight: 600,
                                    color: "var(--ink-primary)",
                                    lineHeight: 1.25,
                                  }}
                                >
                                  {company.companyName}
                                </span>
                                <span
                                  style={{
                                    fontSize: "0.73rem",
                                    color: "var(--ink-muted)",
                                    letterSpacing: "0.02em",
                                  }}
                                >
                                  {company.nseSymbol} · {formatSubindexLabel(company.niftySubindex)}
                                </span>
                              </div>
                              <p
                                style={{
                                  margin: "3px 0 0",
                                  fontSize: "0.82rem",
                                  lineHeight: 1.45,
                                  color: "var(--ink-secondary)",
                                }}
                              >
                                {matchedRole}
                              </p>
                            </div>
                          </button>

                          {quote && (
                            <div className="quote-meta" aria-label="Secondary end-of-day price">
                              <span className="quote-price">{formatInrPrice(quote.closeInr)}</span>
                              <span className={`quote-delta ${deltaClass}`}>
                                {formatDayDelta(quote.dayChangePct)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Filing / Capability Match Context */}
                        {matchedSnippet && (
                          <div
                            style={{
                              marginLeft: 49,
                              padding: "7px 10px",
                              borderRadius: "var(--radius-xs)",
                              backgroundColor: "var(--surface-inset)",
                              borderLeft: "2px solid var(--accent-primary)",
                              fontSize: "0.78rem",
                              lineHeight: 1.45,
                              color: "var(--ink-secondary)",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {matchedSnippet}
                          </div>
                        )}

                        {/* Tappable Theme Pills (Jump Straight to Pre-Expanded Inline Drawer!) */}
                        <div
                          style={{
                            marginLeft: 49,
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          {activeMemberships.map(({ theme, member }) => {
                            const matShort =
                              COMMERCIAL_MATURITY_META[member.classification.commercialMaturity]
                                ?.shortLabel;
                            return (
                              <button
                                key={`${company.nseSymbol}-${theme.themeId}`}
                                type="button"
                                className={`pastel-pill pastel-${theme.pastelFamilyId}`}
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
                                title={`Inspect ${company.companyName} inside ${theme.name}`}
                                style={{
                                  minHeight: 28,
                                  fontSize: "0.74rem",
                                  fontWeight: themeLensIds.includes(theme.themeId) ? 600 : 500,
                                }}
                              >
                                <span>{shortThemeLabel(theme.name)}</span>
                                {matShort && (
                                  <span style={{ opacity: 0.75, fontSize: "0.69rem" }}>
                                    · {matShort}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            ) : archivalNotices.length > 0 ? (
              <div
                className="inset-well"
                style={{
                  padding: "14px 16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <p className="editorial-prose" style={{ fontSize: "0.84rem" }}>
                  No active matches for this combination — the matching business has formally exited
                  this theme as documented in the archival disclosure above.
                </p>
                {themeLensIds.length === 1 && (
                  <button
                    type="button"
                    className="text-link-btn"
                    style={{ fontSize: "0.81rem", alignSelf: "flex-start", minHeight: 28 }}
                    onClick={() =>
                      navigate({ view: "theme", themeId: themeLensIds[0] }, { recordTrail: true })
                    }
                  >
                    <span>
                      Inspect all active businesses in{" "}
                      {getTheme(themeLensIds[0])?.name.split("&")[0].trim() ?? "this theme"}
                    </span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div className="editorial-loading-card" style={{ padding: "28px 20px" }}>
                <Compass size={24} color="var(--accent-primary)" aria-hidden="true" />
                <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                  No active NSE 500 matches for this exact combination
                </h3>
                <p className="editorial-prose" style={{ maxWidth: "44ch", fontSize: "0.84rem" }}>
                  Lattice only lists businesses with primary disclosure evidence—narrow intersections
                  can legitimately return zero active companies. Try removing a lens or clearing the
                  cap-tier filter.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
                  {capTier !== "ALL" && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setCapTier("ALL")}
                    >
                      Show All NSE 500 Caps
                    </button>
                  )}
                  <button type="button" className="btn-primary" onClick={clearAllSearch}>
                    Reset Search
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
