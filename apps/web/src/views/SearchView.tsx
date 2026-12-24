import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, FileText, Plus, Search, X } from "lucide-react";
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
  formatMonthYear,
  formatShortDate,
  useLattice,
} from "../data/store";

interface ActiveLensToken {
  readonly id: string;
  readonly kind: "theme" | "dna";
  readonly label: string;
  readonly pastelFamily: PastelFamilyId;
}

interface CuratedPrompt {
  readonly id: string;
  readonly question: string;
  readonly query?: string;
  readonly lensIds?: readonly string[];
}

const CURIOSITY_PROMPTS: readonly CuratedPrompt[] = [
  {
    id: "prompt_mtar_sofc",
    question: "Which Indian precision supplier gets ~70% of revenue from AI data-centre fuel cells?",
    query: "Bloom Energy",
  },
  {
    id: "prompt_siemens_enrin",
    question: "Who builds high-voltage transformers after Siemens demerged Siemens Energy India?",
    lensIds: ["thm_transformer_grid_bottlenecks"],
  },
  {
    id: "prompt_crude_oil",
    question: "Which businesses benefit when crude oil falls?",
    lensIds: ["thm_falling_crude_oil"],
  },
  {
    id: "prompt_abb_exit",
    question: "What happened to ABB India's robotics division in March 2026?",
    query: "ABB + Robotics",
  },
  {
    id: "prompt_robotics_wc",
    question: "Robotics businesses with disciplined working capital",
    query: "Robotics + Positive Working Capital",
  },
  {
    id: "prompt_transition_watch",
    question: "Which legacy Indian businesses disclose active EV, AI, or clean-energy pivots?",
    lensIds: ["thm_disruption_ai_ev_digital"],
  },
];

const TOPIC_SHORTCUTS: readonly string[] = [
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
    getTheme,
    getArchetype,
    getQuote,
    getCompanyMemberships,
    navigate,
    openCitation,
  } = useLattice();

  const [rawQuery, setRawQuery] = useState<string>(initialQuery ?? "");
  const [pinnedLensIds, setPinnedLensIds] = useState<string[]>(
    initialLenses ? [...initialLenses] : []
  );
  const [dismissedParsedIds, setDismissedParsedIds] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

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

  const launchThemes = useMemo(() => {
    if (!atlas) return [] as ThemeCard[];
    return atlas.themes.filter((t) => t.activeMembers.length > 0);
  }, [atlas]);

  const traitList = useMemo(() => {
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
    const trait = atlas.financialCharacteristicsCatalog[id];
    if (trait) {
      return {
        id: trait.id,
        kind: "dna",
        label: trait.shortLabel,
        pastelFamily: "lavender",
      };
    }
    return null;
  };

  // Natural-language compound parser (preserves "China+1" intact)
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

    const rawSegments = trimmed
      ? trimmed
          .split(/\s*\+\s*(?!1\b)|\s+(?:and|with)\s+/i)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const matchTraitSegment = (segNorm: string): ActiveLensToken | null => {
      if (!atlas) return null;
      if (/\bpositive\s+(?:working\s+capital|wc)\b/i.test(segNorm)) {
        positiveAliasDetected = true;
        const trait = atlas.financialCharacteristicsCatalog["dna_disciplined_wc"];
        return {
          id: "dna_disciplined_wc",
          kind: "dna",
          label: trait?.shortLabel ?? "WC disciplined",
          pastelFamily: "lavender",
        };
      }
      for (const trait of traitList) {
        const candidates = [
          trait.label,
          trait.shortLabel,
          ...(trait.searchAliases ?? []),
        ].map(normalizeText);
        if (
          candidates.some(
            (c) =>
              c === segNorm ||
              (segNorm.length >= 5 && (c.includes(segNorm) || segNorm.includes(c)))
          )
        ) {
          if (trait.id === "dna_disciplined_wc" && segNorm.includes("positive")) {
            positiveAliasDetected = true;
          }
          return {
            id: trait.id,
            kind: "dna",
            label: trait.shortLabel,
            pastelFamily: "lavender",
          };
        }
      }
      return null;
    };

    const matchThemeSegment = (segNorm: string): ActiveLensToken | null => {
      if (segNorm.length < 3) return null;
      for (const theme of launchThemes) {
        const themeNorm = normalizeText(theme.name);
        const slugNorm = normalizeText(theme.slug.replace(/-/g, " "));
        const firstPart = normalizeText(theme.name.split(/[,&–—:]/)[0] ?? "");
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

    if (/\bpositive\s+(?:working\s+capital|wc)\b/i.test(trimmed)) {
      positiveAliasDetected = true;
    }

    for (const seg of rawSegments) {
      const segNorm = normalizeText(seg);
      if (!segNorm) continue;

      const traitHit = matchTraitSegment(segNorm);
      if (traitHit && !dismissedParsedIds.includes(traitHit.id)) {
        parsedMap.set(traitHit.id, traitHit);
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
  }, [atlas, dismissedParsedIds, launchThemes, pinnedLensIds, rawQuery, traitList]);

  const hasActiveSearch = rawQuery.trim().length > 0 || activeLenses.length > 0;
  const themeLensIds = activeLenses.filter((l) => l.kind === "theme").map((l) => l.id);
  const dnaLensIds = activeLenses.filter((l) => l.kind === "dna").map((l) => l.id);

  // Detect archived exits (e.g., ABB + Robotics, Siemens + Transformers)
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
            (fullNorm.includes(symNorm) || fullNorm.includes(nameNorm.split(" ")[0]))) ||
          residualTerms.some((t) => {
            const tn = t.toLowerCase();
            return symNorm.includes(tn) || nameNorm.includes(tn);
          });

        const mentionsTheme =
          themeLensIds.includes(theme.themeId) ||
          themeNorm.split(/\s+/).some((w) => w.length >= 5 && fullNorm.includes(w));

        if (
          mentionsCompany &&
          (mentionsTheme ||
            fullNorm.includes("exit") ||
            fullNorm.includes("divest") ||
            fullNorm.includes("demerg"))
        ) {
          notices.push({ theme, member: exited });
        }
      }
    }
    return notices;
  }, [atlas, hasActiveSearch, rawQuery, residualTerms, themeLensIds]);

  // Instant zero-latency search across themes, companies, roles, traits, and filings
  const { matchingThemes, matchingCompanies } = useMemo(() => {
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
      };
    }

    const textTokens = residualTerms
      .flatMap((seg) => normalizeText(seg).split(" "))
      .filter((t) => t.length >= 2);
    const fullQueryNorm = normalizeText(rawQuery);

    const scoredThemes: { theme: ThemeCard; score: number }[] = [];
    for (const theme of atlas.themes) {
      let score = 0;
      if (themeLensIds.includes(theme.themeId)) score += 100;
      if (hasNegativeWcLens && theme.themeId === "thm_negative_wc_pricing_power") score += 90;

      const arch = getArchetype(theme.archetypeId);
      const haystack = normalizeText(
        [
          theme.name,
          theme.slug,
          theme.shortThesis ?? "",
          theme.oneLineThesis,
          arch?.name ?? "",
          ...theme.valueChainEdges.map((e) => e.relationshipVerb),
        ].join(" ")
      );

      if (textTokens.length > 0) {
        const allHit = textTokens.every((tok) => haystack.includes(tok));
        const anyHit = textTokens.some((tok) => haystack.includes(tok));
        if (allHit) score += 50;
        else if (anyHit) score += 15;
      }

      if (textTokens.length > 0 && theme.activeMembers.length > 0) {
        const memberHit = theme.activeMembers.some((m) => {
          const mHay = normalizeText(
            [
              m.companyName,
              m.nseSymbol,
              m.economicRole ?? "",
              m.roleSummary,
              m.contextualThesis ?? m.contextThesis,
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

      if (themeLensIds.length > 0 && !themeLensIds.every((tid) => activeThemeSet.has(tid))) {
        continue;
      }

      if (dnaLensIds.length > 0) {
        const matchesAllTraits = dnaLensIds.every((did) => {
          if (dnaSet.has(did)) return true;
          if (
            did === "dna_negative_working_capital" &&
            activeThemeSet.has("thm_negative_wc_pricing_power")
          ) {
            return true;
          }
          return false;
        });
        if (!matchesAllTraits) continue;
      }

      let matchedSnippet: string | null = null;
      let textScore = 0;

      if (textTokens.length > 0) {
        const identityHay = normalizeText(
          `${company.companyName} ${company.legalName} ${company.nseSymbol} ${company.legacyNseIndustry} ${company.businessEssence ?? ""}`
        );
        const traitHay = normalizeText(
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
                `${a.theme.name} ${a.member.economicRole ?? ""} ${a.member.roleSummary} ${a.member.contextualThesis ?? a.member.contextThesis} ${a.member.citations.map((c) => `${c.documentTitle} ${c.verbatimQuote}`).join(" ")}`
            )
            .join(" ")
        );

        const combined = `${identityHay} ${traitHay} ${memberHay}`;
        if (!textTokens.every((tok) => combined.includes(tok))) continue;

        textScore =
          identityHay.includes(fullQueryNorm) || company.nseSymbol.toLowerCase() === fullQueryNorm
            ? 60
            : 30;

        // Show 1-line quote match when the query hits a specific component/filing term
        for (const entry of active) {
          for (const cit of entry.member.citations) {
            const citNorm = normalizeText(`${cit.documentTitle} ${cit.verbatimQuote}`);
            if (textTokens.some((tok) => citNorm.includes(tok))) {
              matchedSnippet = `“${cit.verbatimQuote}”`;
              break;
            }
          }
          if (matchedSnippet) break;
        }
      }

      const primaryEntry =
        (themeLensIds.length > 0
          ? active.find((a) => themeLensIds.includes(a.theme.themeId))
          : active[0]) ?? active[0];

      const matchedRole =
        primaryEntry?.member.economicRole ||
        primaryEntry?.member.roleSummary ||
        company.businessEssence ||
        company.legacyNseIndustry;

      const maturityRank = primaryEntry
        ? COMMERCIAL_MATURITY_META[primaryEntry.member.classification.commercialMaturity]?.rank ?? 5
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
    };
  }, [
    atlas,
    dnaLensIds,
    getArchetype,
    getCompanyMemberships,
    hasActiveSearch,
    hasNegativeWcLens,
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

    if (rawQuery.trim()) {
      const cleaned = rawQuery
        .split(/\s*\+\s*(?!1\b)|\s+(?:and|with)\s+/i)
        .filter((seg) => {
          const sn = normalizeText(seg);
          if (
            lens.id === "dna_disciplined_wc" &&
            /positive.*(working capital|wc)|wc disciplined/i.test(sn)
          ) {
            return false;
          }
          return !sn.includes(normalizeText(lens.label)) && !normalizeText(lens.label).includes(sn);
        })
        .join(" + ");
      setRawQuery(cleaned);
    }
  };

  const switchWorkingCapitalLens = (
    targetId: "dna_negative_working_capital" | "dna_disciplined_wc"
  ) => {
    const otherId =
      targetId === "dna_negative_working_capital"
        ? "dna_disciplined_wc"
        : "dna_negative_working_capital";

    setDismissedParsedIds((prev) => prev.filter((x) => x !== targetId).concat(otherId));
    setPinnedLensIds((prev) => [
      ...prev.filter(
        (x) => x !== otherId && x !== targetId && x !== "thm_negative_wc_pricing_power"
      ),
      targetId,
    ]);

    if (rawQuery.trim()) {
      const replacement =
        targetId === "dna_negative_working_capital"
          ? "Negative Working Capital"
          : "WC disciplined";
      const updated = rawQuery.replace(
        /\b(positive\s+working\s+capital|positive\s+wc|wc\s+disciplined|negative\s+working\s+capital|negative\s+wc)\b/gi,
        replacement
      );
      setRawQuery(updated);
    }
  };

  const clearAll = () => {
    setRawQuery("");
    setPinnedLensIds([]);
    setDismissedParsedIds([]);
  };

  const applyPrompt = (prompt: CuratedPrompt) => {
    setDismissedParsedIds([]);
    setRawQuery(prompt.query ?? "");
    setPinnedLensIds(prompt.lensIds ? [...prompt.lensIds] : []);
  };

  const showWcNote = mentionsPositiveWcAlias || hasDisciplinedWcLens || hasNegativeWcLens;

  return (
    <div className="reading-column" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {/* Clean Search Input — Starts Immediately Without Hero Essay */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "var(--surface-card)",
            border: "1.5px solid var(--border-strong)",
            borderRadius: "var(--radius-md)",
            paddingInline: "14px 8px",
            minHeight: 52,
          }}
        >
          <Search
            size={18}
            strokeWidth={1.8}
            color="var(--ink-muted)"
            style={{ flexShrink: 0, marginRight: 10 }}
            aria-hidden="true"
          />
          <label htmlFor="lattice-search-input" className="sr-only">
            Search themes, companies, components, or combine two filters with plus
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
            placeholder="Search themes, companies, components, or combine with +"
            autoComplete="off"
            spellCheck={false}
            style={{
              width: "100%",
              minWidth: 0,
              border: 0,
              outline: "none",
              background: "transparent",
              fontSize: "0.95rem",
              color: "var(--ink-primary)",
              padding: "11px 0",
            }}
          />

          {hasActiveSearch && (
            <button
              type="button"
              onClick={clearAll}
              aria-label="Clear search"
              style={{
                width: 40,
                height: 40,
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

        {/* Active Filter Chips Row */}
        {(activeLenses.length > 0 || hasActiveSearch) && (
          <div
            style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}
            aria-label="Active search filters"
          >
            {activeLenses.map((lens, idx) => (
              <span
                key={lens.id}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                {idx > 0 && (
                  <span style={{ fontSize: "0.84rem", color: "var(--ink-tertiary)" }} aria-hidden="true">
                    +
                  </span>
                )}
                <span
                  className={`pastel-pill pastel-${lens.pastelFamily}`}
                  style={{
                    minHeight: 36,
                    padding: "4px 6px 4px 12px",
                    fontSize: "0.8125rem",
                    fontWeight: 600,
                  }}
                >
                  <span>{lens.label}</span>
                  <button
                    type="button"
                    onClick={() => removeLens(lens)}
                    aria-label={`Remove ${lens.label}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                    }}
                  >
                    <X size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </span>
              </span>
            ))}

            <button
              type="button"
              onClick={() => setIsFilterOpen((v) => !v)}
              aria-expanded={isFilterOpen}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                minHeight: 36,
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
              <span>{isFilterOpen ? "Done" : "Add filter"}</span>
            </button>
          </div>
        )}

        {/* Collapsible Filter Picker */}
        {isFilterOpen && (
          <div
            className="inset-well"
            style={{ padding: 14, display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <span className="eyebrow">Themes</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {launchThemes.map((t) => {
                  const selected = themeLensIds.includes(t.themeId);
                  return (
                    <button
                      key={t.themeId}
                      type="button"
                      className={`pastel-pill pastel-${t.pastelFamilyId}`}
                      onClick={() => togglePinnedLens(t.themeId)}
                      aria-pressed={selected}
                      style={{
                        minHeight: 36,
                        outline: selected ? "1.5px solid var(--accent-primary)" : undefined,
                      }}
                    >
                      {shortThemeLabel(t.name)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              <span className="eyebrow">Financial traits</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {traitList.slice(0, 8).map((trait) => {
                  const selected = dnaLensIds.includes(trait.id);
                  return (
                    <button
                      key={trait.id}
                      type="button"
                      className="pastel-pill pastel-lavender"
                      onClick={() => togglePinnedLens(trait.id)}
                      aria-pressed={selected}
                      style={{
                        minHeight: 36,
                        outline: selected ? "1.5px solid var(--accent-primary)" : undefined,
                      }}
                    >
                      {trait.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Plain-English Working Capital Transparency Note */}
        {showWcNote && (
          <div
            role="note"
            style={{
              backgroundColor: "var(--surface-inset)",
              borderLeft: "2.5px solid var(--accent-primary)",
              borderRadius: "var(--radius-sm)",
              padding: "10px 14px",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {hasDisciplinedWcLens || mentionsPositiveWcAlias ? (
              <>
                <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.48, color: "var(--ink-secondary)" }}>
                  Showing companies with disciplined positive working capital and strong cash conversion.
                </p>
                <button
                  type="button"
                  className="text-link-btn text-link-btn--compact"
                  style={{
                    fontSize: "0.84rem",
                    alignSelf: "flex-start",
                    textAlign: "left",
                    justifyContent: "flex-start",
                  }}
                  onClick={() => switchWorkingCapitalLens("dna_negative_working_capital")}
                >
                  <span>Switch to negative working capital float</span>
                  <ArrowRight size={14} strokeWidth={2} style={{ flexShrink: 0 }} aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <p style={{ margin: 0, fontSize: "0.875rem", lineHeight: 1.48, color: "var(--ink-secondary)" }}>
                  Showing companies that collect customer cash before paying suppliers without stretching vendors.
                </p>
                <button
                  type="button"
                  className="text-link-btn text-link-btn--compact"
                  style={{
                    fontSize: "0.84rem",
                    alignSelf: "flex-start",
                    textAlign: "left",
                    justifyContent: "flex-start",
                  }}
                  onClick={() => switchWorkingCapitalLens("dna_disciplined_wc")}
                >
                  <span>Switch to disciplined positive working capital</span>
                  <ArrowRight size={14} strokeWidth={2} style={{ flexShrink: 0 }} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* ZERO-STATE: CLEAN QUESTIONS & QUICK COMBINATIONS */}
      {!hasActiveSearch ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* 1. Curated Real-Economy Questions */}
          <section aria-labelledby="questions-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h1 id="questions-heading" className="eyebrow">
              Questions to explore
            </h1>

            <div className="roster-sheet">
              {CURIOSITY_PROMPTS.map((prompt, idx) => (
                <button
                  key={prompt.id}
                  type="button"
                  onClick={() => applyPrompt(prompt)}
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

          {/* 2. Combine Theme + Financial Trait */}
          <section aria-labelledby="combine-heading" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 id="combine-heading" className="eyebrow">
              Combine a theme with a financial trait
            </h2>

            <div className="scroll-rail scroll-rail--fade">
              {launchThemes.slice(0, 8).map((t) => (
                <button
                  key={t.themeId}
                  type="button"
                  className={`pastel-pill pastel-${t.pastelFamilyId}`}
                  onClick={() => togglePinnedLens(t.themeId)}
                  style={{ minHeight: 40, padding: "6px 13px", flexShrink: 0 }}
                >
                  {shortThemeLabel(t.name)}
                </button>
              ))}
            </div>

            <div className="scroll-rail scroll-rail--fade">
              {traitList.slice(0, 7).map((trait) => (
                <button
                  key={trait.id}
                  type="button"
                  className="pastel-pill pastel-lavender"
                  onClick={() => togglePinnedLens(trait.id)}
                  style={{ minHeight: 40, padding: "6px 13px", flexShrink: 0 }}
                >
                  {trait.shortLabel}
                </button>
              ))}
            </div>
          </section>

          {/* 3. Physical Components & Topics */}
          <section aria-labelledby="topics-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h2 id="topics-heading" className="eyebrow">
              Search by component or topic
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {TOPIC_SHORTCUTS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="btn-secondary"
                  style={{ minHeight: 40, padding: "0 14px", fontSize: "0.84rem" }}
                  onClick={() => setRawQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* LIVE RESULTS */
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* Archived Corporate-Action Notices (e.g. ABB + Robotics) */}
          {archivalNotices.map(({ theme, member }) => (
            <section
              key={`arch-${theme.themeId}-${member.nseSymbol}`}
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
                Recently exited · {shortThemeLabel(theme.name)}
                {member.exitEffectiveDate ? ` · ${formatShortDate(member.exitEffectiveDate)}` : ""}
              </p>

              <div>
                <h2 className="editorial-h2" style={{ fontSize: "1.18rem" }}>
                  {member.companyName} ({member.nseSymbol})
                </h2>
                <p className="editorial-prose" style={{ marginTop: 4 }}>
                  {member.contextualThesis || member.contextThesis}
                </p>
              </div>

              {member.citations[0] && (
                <button
                  type="button"
                  className="source-link-row"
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
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {member.citations[0].documentTitle}
                    </span>
                  </span>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: "0.8125rem",
                      color: "var(--accent-primary)",
                      flexShrink: 0,
                    }}
                  >
                    <span>{formatMonthYear(member.citations[0].filingDate)}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </button>
              )}

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 12,
                  paddingTop: 4,
                  borderTop: "1px solid var(--border-subtle)",
                }}
              >
                <span className="editorial-meta">Continuing in:</span>
                {(member.retainedThemeIds ?? []).slice(0, 3).map((tid) => {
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
                          { view: "theme", themeId: tid, expandSymbol: member.nseSymbol },
                          { recordTrail: true, viaSymbol: member.nseSymbol }
                        )
                      }
                    >
                      <span>{shortThemeLabel(retained.name)}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Matching Themes */}
          {matchingThemes.length > 0 && (
            <section aria-labelledby="search-themes-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <h2 id="search-themes-heading" className="eyebrow">
                Themes ({matchingThemes.length})
              </h2>

              <div className="roster-sheet">
                {matchingThemes.map((theme, idx) => {
                  const activeCount = theme.activeMembers.length;
                  const exitedCount = theme.exitedOrDivested.length;
                  return (
                    <button
                      key={theme.themeId}
                      type="button"
                      onClick={() =>
                        navigate({ view: "theme", themeId: theme.themeId }, { recordTrail: true })
                      }
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "14px 16px",
                        minHeight: 56,
                        borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                        display: "flex",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 14,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                          {theme.name}
                        </h3>
                        <p className="editorial-prose" style={{ fontSize: "0.9rem", marginTop: 3 }}>
                          {theme.shortThesis || theme.oneLineThesis}
                        </p>
                      </div>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          flexShrink: 0,
                          paddingTop: 3,
                        }}
                      >
                        <span className="editorial-meta tabular-nums" style={{ whiteSpace: "nowrap" }}>
                          {activeCount > 0 ? `${activeCount} active` : "Related"}
                          {exitedCount > 0 ? ` · ${exitedCount} exited` : ""}
                        </span>
                        <ArrowRight size={15} color="var(--accent-primary)" aria-hidden="true" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Matching Companies */}
          <section aria-labelledby="search-companies-heading" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h2 id="search-companies-heading" className="eyebrow">
              Companies ({matchingCompanies.length})
            </h2>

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
                          padding: "14px 16px",
                          borderTop: idx > 0 ? "1px solid var(--border-subtle)" : undefined,
                          display: "flex",
                          flexDirection: "column",
                          gap: 8,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: 12,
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
                              textAlign: "left",
                              minWidth: 0,
                              flex: 1,
                              minHeight: 44,
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "baseline",
                                gap: 8,
                                flexWrap: "wrap",
                              }}
                            >
                              <span
                                style={{
                                  fontSize: "0.97rem",
                                  fontWeight: 600,
                                  color: "var(--ink-primary)",
                                }}
                              >
                                {company.companyName}
                              </span>
                              <span className="editorial-meta">{company.nseSymbol}</span>
                            </div>

                            <p
                              style={{
                                margin: "3px 0 0",
                                fontSize: "0.906rem",
                                lineHeight: 1.48,
                                color: "var(--ink-secondary)",
                              }}
                            >
                              {matchedRole}
                            </p>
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

                        {matchedSnippet && (
                          <p
                            style={{
                              margin: 0,
                              padding: "7px 11px",
                              borderRadius: "var(--radius-xs)",
                              backgroundColor: "var(--surface-inset)",
                              borderLeft: "2px solid var(--accent-primary)",
                              fontSize: "0.84rem",
                              lineHeight: 1.48,
                              color: "var(--ink-secondary)",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {matchedSnippet}
                          </p>
                        )}

                        {/* Quiet Inline Theme Links (Pre-Expand Company Inside Target Theme) */}
                        {activeMemberships.length > 0 && (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              gap: "4px 12px",
                            }}
                          >
                            {activeMemberships.map(({ theme }) => (
                              <button
                                key={`${company.nseSymbol}-${theme.themeId}`}
                                type="button"
                                className="text-link-btn text-link-btn--compact"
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
                                style={{
                                  fontSize: "0.8125rem",
                                  color: themeLensIds.includes(theme.themeId)
                                    ? "var(--accent-primary)"
                                    : "var(--ink-muted)",
                                  fontWeight: themeLensIds.includes(theme.themeId) ? 600 : 500,
                                }}
                              >
                                <span>{shortThemeLabel(theme.name)}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  }
                )}
              </div>
            ) : archivalNotices.length > 0 ? (
              <div className="inset-well" style={{ padding: "14px 16px" }}>
                <p className="editorial-prose" style={{ fontSize: "0.9rem" }}>
                  No active match for this combination — the company has exited this theme as noted
                  above.
                </p>
              </div>
            ) : (
              <div className="editorial-loading-card" style={{ padding: "28px 20px" }}>
                <h3 className="editorial-h3" style={{ fontWeight: 600 }}>
                  No matching companies
                </h3>
                <p className="editorial-prose" style={{ maxWidth: "42ch" }}>
                  Try removing one filter or searching by a component or industry name.
                </p>
                <button type="button" className="btn-secondary" onClick={clearAll}>
                  Clear search
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
