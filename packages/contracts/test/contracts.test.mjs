import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  CITATION_MODES,
  COMMERCIAL_MATURITY,
  EVIDENCE_CERTAINTY,
  FINANCIAL_MATERIALITY,
  HYPOTHESIS_STATUS,
  assertCommercialDataGuard,
  assertNeutralEditorialCopy,
  groupActiveMembersByMaturity,
  lintObjectNeutrality,
  lintTextNeutrality,
  validateCitation,
  validateCompanyThemeMembership,
  validateHypothesisTag,
  validateMarketDataProvider,
  validateThemeCard,
  validateThreeAxisClassification,
} from "../src/index.mjs";

function makeCitation(id = "cit_01", overrides = {}) {
  return {
    citationId: id,
    sourceType: "REG30_MATERIAL_EVENT",
    documentTitle: "BSE/NSE Reg 30 Filing — NEURA Robotics Strategic MoU",
    filingDate: "2025-10-10",
    fiscalPeriodEndDate: null,
    verbatimQuote:
      "Signed a strategic memorandum of understanding to co-develop and industrialize robotics sub-assemblies.",
    verifiedInSource: true,
    pageRef: "p. 1",
    claimFacet: "STRATEGIC_PARTNERSHIP_PRODUCT",
    ...overrides,
  };
}

function makeMember(index, overrides = {}) {
  const code = String(index).padStart(4, "0");
  return {
    isin: `INE000A0${code}`,
    nseSymbol: `COMP${code}`,
    companyName: `Sample Industrial Enterprise ${index}`,
    status: "ACTIVE",
    roleSummary: "Precision drivetrain and control sub-assembly manufacturer",
    contextThesis:
      "Discloses audited industrial automation revenue across domestic manufacturing accounts.",
    classification: {
      evidenceCertainty: EVIDENCE_CERTAINTY.AUDITED_STATUTORY,
      financialMateriality: FINANCIAL_MATERIALITY.MEANINGFUL,
      commercialMaturity: COMMERCIAL_MATURITY.AT_SCALE,
    },
    citations: [
      makeCitation(`cit_${code}_1`, {
        sourceType: "AUDITED_SEGMENT_NOTE",
        documentTitle: "Audited Ind AS 108 Segment Disclosure",
        fiscalPeriodEndDate: "2026-03-31",
      }),
    ],
    ...overrides,
  };
}

describe("@lattice/contracts — 3-Axis Schema, Variable Membership & Neutrality Guard", () => {
  it("validates strictly separated 3-axis classification and rejects any collapsed single confidence score", () => {
    const valid = validateThreeAxisClassification({
      evidenceCertainty: EVIDENCE_CERTAINTY.FILING_DISCLOSED,
      financialMateriality: FINANCIAL_MATERIALITY.MINOR,
      commercialMaturity: COMMERCIAL_MATURITY.PILOT_MOU_RD,
      materialityScopeNote: "Dedicated board capex of Rs 62.6 crore versus FY26 revenue of Rs 4,475 crore.",
      hypothesisTag: {
        status: HYPOTHESIS_STATUS.HYPOTHESIS_UNVALIDATED,
        needsEmpiricalValidation: true,
        rationale: "Initial pilot-to-scale promotion boundary awaits 50-company manual filing audit.",
      },
    });
    assert.equal(valid.ok, true, valid.errors.join("; "));

    // lexicon-ignore-start
    const forbiddenFields = [
      { confidenceScore: 0.78 },
      { blended_score: 0.82 },
      { overallScore: 84 },
      { convictionScore: 4 },
      { score: 0.76 },
      { rating: "A+" },
    ];
    // lexicon-ignore-end

    for (const extra of forbiddenFields) {
      const rejected = validateThreeAxisClassification({
        evidenceCertainty: EVIDENCE_CERTAINTY.AUDITED_STATUTORY,
        financialMateriality: FINANCIAL_MATERIALITY.PRIMARY,
        commercialMaturity: COMMERCIAL_MATURITY.AT_SCALE,
        ...extra,
      });
      assert.equal(rejected.ok, false, `Should reject collapsed field ${Object.keys(extra)[0]}`);
    }
  });

  it("enforces cross-axis consistency for EXITED_DIVESTED records and blocks active placement", () => {
    const inconsistentExit = validateThreeAxisClassification({
      evidenceCertainty: EVIDENCE_CERTAINTY.EXITED_DIVESTED,
      financialMateriality: FINANCIAL_MATERIALITY.PRIMARY,
      commercialMaturity: COMMERCIAL_MATURITY.AT_SCALE,
    });
    assert.equal(inconsistentExit.ok, false);

    const activeButDivested = validateCompanyThemeMembership(
      makeMember(1, {
        isin: "INE117A01022",
        nseSymbol: "ABB",
        companyName: "ABB India Limited",
        status: "ACTIVE",
        classification: {
          evidenceCertainty: EVIDENCE_CERTAINTY.EXITED_DIVESTED,
          financialMateriality: FINANCIAL_MATERIALITY.NONE_OR_EXITED,
          commercialMaturity: COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN,
        },
      })
    );
    assert.equal(activeButDivested.ok, false);

    const validArchivedExit = validateCompanyThemeMembership(
      makeMember(1, {
        isin: "INE117A01022",
        nseSymbol: "ABB",
        companyName: "ABB India Limited",
        status: "EXITED_DIVESTED",
        exitEffectiveDate: "2026-03-01",
        archiveBadge: "Divested Robotics Business — Effective Mar 1, 2026",
        classification: {
          evidenceCertainty: EVIDENCE_CERTAINTY.EXITED_DIVESTED,
          financialMateriality: FINANCIAL_MATERIALITY.NONE_OR_EXITED,
          commercialMaturity: COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN,
        },
        citations: [
          makeCitation("cit_abb_bta", {
            filingDate: "2026-03-01",
            documentTitle: "ABB India Reg 30 BTA Completion",
            verbatimQuote:
              "Completed slump sale of its Robotics business effective March 1, 2026 for Rs 1,568.20 crore.",
          }),
        ],
      })
    );
    assert.equal(validArchivedExit.ok, true, validArchivedExit.errors.join("; "));
  });

  it("enforces HypothesisTag honesty so unvalidated thresholds cannot suppress needsEmpiricalValidation", () => {
    const validHypothesis = validateHypothesisTag({
      status: HYPOTHESIS_STATUS.HYPOTHESIS_UNVALIDATED,
      needsEmpiricalValidation: true,
      rationale: "Working threshold pending manual review against 50 NSE 500 disclosures.",
    });
    assert.equal(validHypothesis.ok, true);

    const dishonestHypothesis = validateHypothesisTag({
      status: HYPOTHESIS_STATUS.HYPOTHESIS_UNVALIDATED,
      needsEmpiricalValidation: false,
      rationale: "Claims no validation required while unvalidated.",
    });
    assert.equal(dishonestHypothesis.ok, false);

    const unreferencedValidated = validateHypothesisTag({
      status: HYPOTHESIS_STATUS.EMPIRICALLY_VALIDATED,
      needsEmpiricalValidation: false,
      rationale: "Claimed validated without citing an evaluation dataset.",
    });
    assert.equal(unreferencedValidated.ok, false);
  });

  it("enforces strict max-2 verifiable non-padding citation invariant (1 or 2 valid; 0, 3, duplicate, or unverified rejected)", () => {
    // 1 citation valid (no artificial padding!)
    assert.equal(validateCompanyThemeMembership(makeMember(1)).ok, true);

    // 2 distinct verified citations valid
    const twoCitations = validateCompanyThemeMembership(
      makeMember(2, {
        citations: [
          makeCitation("cit_a", { sourceType: "AUDITED_SEGMENT_NOTE", fiscalPeriodEndDate: "2026-03-31" }),
          makeCitation("cit_b", { filingDate: "2026-06-16" }),
        ],
      })
    );
    assert.equal(twoCitations.ok, true, twoCitations.errors.join("; "));

    // 0 citations rejected
    const zeroCitations = validateCompanyThemeMembership(makeMember(3, { citations: [] }));
    assert.equal(zeroCitations.ok, false);

    // 3 citations rejected (strict max 2)
    const threeCitations = validateCompanyThemeMembership(
      makeMember(4, {
        citations: [makeCitation("cit_1"), makeCitation("cit_2"), makeCitation("cit_3")],
      })
    );
    assert.equal(threeCitations.ok, false);

    // Duplicate citation IDs rejected
    const dupCitations = validateCompanyThemeMembership(
      makeMember(5, {
        citations: [makeCitation("cit_dup"), makeCitation("cit_dup")],
      })
    );
    assert.equal(dupCitations.ok, false);

    // Unverified citation rejected
    const unverified = validateCitation(makeCitation("cit_unv", { verifiedInSource: false }));
    assert.equal(unverified.ok, false);

    // Generic NSE ticker quote page rejected as primary document URL
    const genericQuoteUrl = validateCitation(
      makeCitation("cit_bad_url", {
        sourceUrl: "https://www.nseindia.in/get-quote/equity/SIEMENS/Siemens-Limited",
        sourceLinkKind: "DIRECT_FILING_PAGE",
      })
    );
    assert.equal(genericQuoteUrl.ok, false);

    // Direct verified PDF URL accepted
    const directPdfUrl = validateCitation(
      makeCitation("cit_good_pdf", {
        sourceUrl: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/sample.pdf#page=14",
        sourceLinkKind: "DIRECT_PDF",
        citationMode: CITATION_MODES.VERIFIED_EXCERPT,
        verifiedVerbatim: true,
      })
    );
    assert.equal(directPdfUrl.ok, true, directPdfUrl.errors.join("; "));

    // Citation Honesty Contract: VERIFIED_EXCERPT requires verifiedVerbatim=true + #page=N on DIRECT_PDF
    const unanchoredVerbatim = validateCitation(
      makeCitation("cit_unanchored", {
        sourceUrl: "https://www.bseindia.com/xml-data/corpfiling/AttachHis/sample.pdf",
        sourceLinkKind: "DIRECT_PDF",
        citationMode: CITATION_MODES.VERIFIED_EXCERPT,
        verifiedVerbatim: true,
      })
    );
    assert.equal(unanchoredVerbatim.ok, false);

    // Citation Honesty Contract: LATTICE_SUMMARY requires verifiedVerbatim=false & forbids outer quotes
    const quotedSummary = validateCitation(
      makeCitation("cit_quoted_summary", {
        citationMode: CITATION_MODES.LATTICE_SUMMARY,
        verifiedVerbatim: false,
        verbatimQuote: '"Fake quote marks around a Lattice summary."',
      })
    );
    assert.equal(quotedSummary.ok, false);

    const validSummary = validateCitation(
      makeCitation("cit_clean_summary", {
        citationMode: CITATION_MODES.LATTICE_SUMMARY,
        verifiedVerbatim: false,
        verbatimQuote: "Plain-English summary anchored directly to the FY26 segment table.",
      })
    );
    assert.equal(validSummary.ok, true, validSummary.errors.join("; "));

    // DISCLOSED_NOT_QUANTIFIED materiality value accepted cleanly
    const dnqCls = validateThreeAxisClassification({
      evidenceCertainty: EVIDENCE_CERTAINTY.FILING_DISCLOSED,
      financialMateriality: FINANCIAL_MATERIALITY.DISCLOSED_NOT_QUANTIFIED,
      commercialMaturity: COMMERCIAL_MATURITY.AT_SCALE,
    });
    assert.equal(dnqCls.ok, true, dnqCls.errors.join("; "));

    // LCE v3.1 invariant: AUDITED_STATUTORY cannot rely solely on REG30_MATERIAL_EVENT
    const reg30OnlyAudited = validateCompanyThemeMembership(
      makeMember(6, {
        classification: {
          evidenceCertainty: EVIDENCE_CERTAINTY.AUDITED_STATUTORY,
          financialMateriality: FINANCIAL_MATERIALITY.MINOR,
          commercialMaturity: COMMERCIAL_MATURITY.PILOT_MOU_RD,
        },
        citations: [makeCitation("cit_reg30_only", { sourceType: "REG30_MATERIAL_EVENT" })],
      })
    );
    assert.equal(reg30OnlyAudited.ok, false);
  });

  it("supports variable-length ThemeCards cleanly (both 3 companies and 20 companies pass, with zero fixed-count limit)", () => {
    const narrowTheme = {
      themeId: "thm_narrow_niche",
      name: "Specialised Cryogenic Valves",
      archetypeId: "ARCH_VALUE_CHAIN",
      polarity: "BENEFICIARY_TAILWIND",
      oneLineThesis: "Listed Indian engineering companies disclosing specialised cryogenic valve production.",
      membershipModel: "VARIABLE_EVIDENCE_DRIVEN",
      activeMembers: [makeMember(1), makeMember(2), makeMember(3)],
    };
    const narrowRes = validateThemeCard(narrowTheme);
    assert.equal(narrowRes.ok, true, narrowRes.errors.join("; "));
    assert.equal(narrowTheme.activeMembers.length, 3);

    const broadMembers = Array.from({ length: 20 }, (_, idx) => makeMember(idx + 1));
    const broadTheme = {
      themeId: "thm_broad_capex",
      name: "Private Manufacturing Capex",
      archetypeId: "ARCH_CAPEX_CYCLES",
      polarity: "BENEFICIARY_TAILWIND",
      oneLineThesis: "Indian industrial equipment and automation suppliers serving private factory capex.",
      membershipModel: "VARIABLE_EVIDENCE_DRIVEN",
      activeMembers: broadMembers,
    };
    const broadRes = validateThemeCard(broadTheme);
    assert.equal(broadRes.ok, true, broadRes.errors.join("; "));
    assert.equal(broadTheme.activeMembers.length, 20);

    // Reject artificial fixed-count cap fields
    const cappedTheme = { ...narrowTheme, maxMembers: 10 };
    assert.equal(validateThemeCard(cappedTheme).ok, false);

    // Reject overlap between activeMembers and exitedOrDivested
    const overlapTheme = {
      ...narrowTheme,
      exitedOrDivested: [
        makeMember(1, {
          status: "EXITED_DIVESTED",
          exitEffectiveDate: "2026-03-01",
          classification: {
            evidenceCertainty: EVIDENCE_CERTAINTY.EXITED_DIVESTED,
            financialMateriality: FINANCIAL_MATERIALITY.NONE_OR_EXITED,
            commercialMaturity: COMMERCIAL_MATURITY.DIVESTED_WINDING_DOWN,
          },
        }),
      ],
    };
    assert.equal(validateThemeCard(overlapTheme).ok, false);
  });

  it("groups active members transparently by Commercial Maturity without blending scores", () => {
    const mPilot = makeMember(1, {
      nseSymbol: "SONACOMS",
      classification: {
        evidenceCertainty: EVIDENCE_CERTAINTY.FILING_DISCLOSED,
        financialMateriality: FINANCIAL_MATERIALITY.MINOR,
        commercialMaturity: COMMERCIAL_MATURITY.PILOT_MOU_RD,
      },
    });
    const mScale = makeMember(2, {
      nseSymbol: "SIEMENS",
      classification: {
        evidenceCertainty: EVIDENCE_CERTAINTY.AUDITED_STATUTORY,
        financialMateriality: FINANCIAL_MATERIALITY.MEANINGFUL,
        commercialMaturity: COMMERCIAL_MATURITY.AT_SCALE,
      },
    });
    const mScaling = makeMember(3, {
      nseSymbol: "ZENTEC",
      classification: {
        evidenceCertainty: EVIDENCE_CERTAINTY.FILING_DISCLOSED,
        financialMateriality: FINANCIAL_MATERIALITY.UNDISCLOSED_BELOW_THRESHOLD,
        commercialMaturity: COMMERCIAL_MATURITY.SCALING_ORDER_BOOK,
      },
    });

    const grouped = groupActiveMembersByMaturity([mPilot, mScaling, mScale]);
    assert.deepEqual(
      grouped.AT_SCALE.map((m) => m.nseSymbol),
      ["SIEMENS"]
    );
    assert.deepEqual(
      grouped.SCALING_ORDER_BOOK.map((m) => m.nseSymbol),
      ["ZENTEC"]
    );
    assert.deepEqual(
      grouped.PILOT_MOU_RD.map((m) => m.nseSymbol),
      ["SONACOMS"]
    );
  });

  it("validates replaceable MarketDataProvider port contract and enforces fail-closed commercial licensing guard", () => {
    const personalProvider = {
      metadata: {
        id: "nse-mcp",
        displayName: "Official NSE Bhavcopy MCP",
        licenseScope: "PERSONAL_NON_COMMERCIAL",
        attributionRequired: true,
        attributionText: "NSE EOD Bhavcopy (Personal Use Only)",
        commercialPermitted: false,
        aiTrainingPermitted: false,
        updateCadence: "EOD_DAILY",
      },
      getProviderMetadata() {
        return this.metadata;
      },
      async fetchEodQuotes() {
        return { quotes: [], missing: [], warnings: [], tradeDate: null, providerMetadata: this.metadata };
      },
      async healthCheck() {
        return { ok: true, providerId: "nse-mcp", latencyMs: 12 };
      },
    };

    assert.equal(validateMarketDataProvider(personalProvider).ok, true);
    assert.doesNotThrow(() => assertCommercialDataGuard(personalProvider.metadata, "personal"));
    assert.throws(
      () => assertCommercialDataGuard(personalProvider.metadata, "commercial"),
      (err) => err.code === "COMMERCIAL_LICENSE_REQUIRED"
    );

    const commercialProviderMeta = {
      ...personalProvider.metadata,
      id: "commercial",
      licenseScope: "LICENSED_COMMERCIAL",
      commercialPermitted: true,
    };
    assert.doesNotThrow(() => assertCommercialDataGuard(commercialProviderMeta, "commercial"));
  });

  it("lexicon-guard rejects EVERY banned recommendation and hype phrase while allowing neutral financial terminology", () => {
    // lexicon-ignore-start
    const bannedSamples = [
      "High conviction robotics leader",
      "Discover a hidden gem in precision gears",
      "Open My Gems tab",
      "Tap Save Gem to bookmark",
      "Buy Sona Comstar today",
      "Sell legacy automakers",
      "Hold ABB India for now",
      "Short disrupted vendors",
      "Target price of Rs 950",
      "Potential multibagger play",
      "Our top pick in industrial automation",
      "Trades at undervalued multiples",
      "Looks overvalued after rally",
      "A must-own compounder",
      "Strong buy rating reiterated",
      "Top 10 robotics stocks in India",
    ];
    // lexicon-ignore-end

    for (const sample of bannedSamples) {
      const res = lintTextNeutrality(sample);
      assert.equal(res.ok, false, `Expected lexicon-guard to reject: "${sample}"`);
      assert.throws(() => assertNeutralEditorialCopy(sample), { name: "LexiconViolationError" });
    }

    // Neutral corporate & disclosure vocabulary must pass cleanly with zero false positives
    const cleanSamples = [
      "Public shareholders approved the slump sale via postal ballot on February 27, 2026.",
      "Transformer shortage and grid modernisation bottlenecks across HVDC transmission corridors.",
      "Company announced a share buyback and maintains disciplined short-term working capital.",
      "Subsidiary holding structure verified via Form AOC-1 above Ind-AS 108 materiality threshold.",
      "ABB India divested its robotics division effective March 1, 2026 and retains Electrification, Motion, and Process Automation.",
    ];

    for (const clean of cleanSamples) {
      const res = lintTextNeutrality(clean);
      assert.equal(res.ok, true, `Unexpected lexicon false positive on "${clean}": ${JSON.stringify(res.violations)}`);
    }

    // Deep object linting catches nested banned strings
    // lexicon-ignore-start
    const nested = lintObjectNeutrality({
      theme: { thesis: "A high conviction theme for long-term portfolios." },
    });
    // lexicon-ignore-end
    assert.equal(nested.ok, false);
    assert.equal(nested.violations[0].fieldPath, "$.theme.thesis");
  });
});
