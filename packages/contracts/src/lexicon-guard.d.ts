export interface BannedLexiconRule {
  readonly id: string;
  readonly label: string;
  readonly category:
    | "advisory-framing"
    | "promotional-hype"
    | "trade-recommendation"
    | "valuation-advisory"
    | "stock-picking"
    | "artificial-ranking-cap";
  readonly pattern: RegExp;
  readonly suggestion: string;
}

export interface LexiconViolation {
  readonly fieldPath: string;
  readonly ruleId: string;
  readonly category: string;
  readonly matched: string;
  readonly index: number;
  readonly suggestion: string;
}

export interface LexiconLintResult {
  readonly ok: boolean;
  readonly violations: LexiconViolation[];
}

export declare const BANNED_LEXICON_RULES: readonly BannedLexiconRule[];
export declare function lintTextNeutrality(text: string, fieldPath?: string): LexiconLintResult;
export declare function lintObjectNeutrality(payload: unknown, rootPath?: string): LexiconLintResult;
export declare function assertNeutralEditorialCopy(
  payload: unknown,
  rootPath?: string
): LexiconLintResult;
