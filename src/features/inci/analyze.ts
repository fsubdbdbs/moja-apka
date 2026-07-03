/**
 * Module 41 v3 — Deep Cosmetic Analyzer (Yuka-style, fully on-device).
 *
 * The OCR text of the INCI list is parsed into an ordered ingredient array
 * (INCI lists by volume — position ≈ concentration). Each known ingredient is
 * matched case-insensitively against a rule with a score delta, severity and
 * rich i18n content (`inci.ing.<id>.name/.impact/.tip`). The score starts at
 * 100; harmful ingredients subtract, soothing/mineral ones add, and harsh
 * ingredients near the top of the list ("high concentration") subtract extra.
 */
export type InciVerdict = 'mineral' | 'chemical' | 'toxic';
export type Severity = 'red' | 'orange' | 'green' | 'info';

interface IngredientRule {
  /** Stable id — also the i18n suffix: inci.ing.<id>.name / .impact / .tip */
  id: string;
  keywords: string[];
  severity: Severity;
  /** Score delta when found (negative = penalty, positive = bonus). */
  delta: number;
  /** Extra penalty when found within the first `TOP_WINDOW` ingredients. */
  topPenalty?: number;
}

export interface IngredientFinding {
  id: string;
  severity: Severity;
  /** The keyword that actually matched (raw, for display). */
  matched: string;
  /** 1-based position in the INCI list, if resolvable. */
  position: number | null;
  /** True when a `topPenalty` rule sits in the first TOP_WINDOW ingredients. */
  highConcentration: boolean;
  /** Total score contribution of this finding. */
  delta: number;
}

export interface InciAnalysis {
  /** 1–100 (100 = perfect). */
  score: number;
  verdict: InciVerdict;
  /** Sorted red → orange → green → info. */
  findings: IngredientFinding[];
}

/** "High concentration" = within the first N ingredients of the list. */
export const TOP_WINDOW = 5;

/** OCR text below this length is treated as an unreadable photo. */
export const MIN_READABLE_LENGTH = 25;

const RULES: IngredientRule[] = [
  // 🔴 Chemical UV filters & harmful additives
  { id: 'oxybenzone', keywords: ['oxybenzone', 'benzophenone-3'], severity: 'red', delta: -20 },
  { id: 'octinoxate', keywords: ['octinoxate', 'ethylhexyl methoxycinnamate'], severity: 'red', delta: -18 },
  { id: 'octocrylene', keywords: ['octocrylene'], severity: 'red', delta: -15 },
  { id: 'homosalate', keywords: ['homosalate'], severity: 'red', delta: -15 },
  { id: 'avobenzone', keywords: ['avobenzone', 'butyl methoxydibenzoylmethane'], severity: 'red', delta: -10 },
  { id: 'paraben', keywords: ['paraben'], severity: 'red', delta: -10 },
  { id: 'peg', keywords: ['peg-'], severity: 'red', delta: -8 },

  // 🟠 Harsh when concentrated (position matters)
  {
    id: 'alcohol',
    // "alcohol denat"/"sd alcohol" only — fatty alcohols (cetyl/stearyl) are harmless.
    keywords: ['alcohol denat', 'sd alcohol', 'ethyl alcohol'],
    severity: 'orange',
    delta: -8,
    topPenalty: -10,
  },
  {
    id: 'fragrance',
    keywords: ['parfum', 'fragrance', 'aroma'],
    severity: 'orange',
    delta: -6,
    topPenalty: -8,
  },

  // 🟢 Mineral filters & soothing agents
  { id: 'zinc', keywords: ['zinc oxide'], severity: 'green', delta: 10 },
  { id: 'titanium', keywords: ['titanium dioxide'], severity: 'green', delta: 8 },
  { id: 'aloe', keywords: ['aloe'], severity: 'green', delta: 4 },
  { id: 'panthenol', keywords: ['panthenol'], severity: 'green', delta: 4 },
  { id: 'tocopherol', keywords: ['tocopherol'], severity: 'green', delta: 3 },
];

const SEVERITY_ORDER: Record<Severity, number> = { red: 0, orange: 1, green: 2, info: 3 };

/**
 * Normalize OCR output: lowercase, join hyphenated line breaks ("octo-\ncrylene"),
 * collapse whitespace so multi-word keywords match across line wraps.
 */
function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/-\s*\n\s*/g, '-')
    .replace(/\s+/g, ' ');
}

export function isReadable(raw: string): boolean {
  return normalize(raw).trim().length >= MIN_READABLE_LENGTH;
}

/** Split the normalized text into the ordered INCI ingredient array. */
function splitIngredients(text: string): string[] {
  return text
    .split(/[,;•·]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1);
}

export function analyzeInci(raw: string): InciAnalysis {
  const text = normalize(raw);
  const list = splitIngredients(text);

  const findings: IngredientFinding[] = [];
  let score = 100;

  for (const rule of RULES) {
    const matched = rule.keywords.find((k) => text.includes(k));
    if (!matched) continue;

    const listIndex = list.findIndex((item) => item.includes(matched));
    const position = listIndex >= 0 ? listIndex + 1 : null;
    const highConcentration =
      rule.topPenalty != null && listIndex >= 0 && listIndex < TOP_WINDOW;

    const delta = rule.delta + (highConcentration ? rule.topPenalty! : 0);
    score += delta;

    findings.push({
      id: rule.id,
      severity: rule.severity,
      matched,
      position,
      highConcentration,
      delta,
    });
  }

  // ℹ️ Water base — informational only (no score change).
  const first = list[0] ?? '';
  if (first.includes('aqua') || first.includes('water') || first.includes('woda')) {
    findings.push({
      id: 'waterbase',
      severity: 'info',
      matched: list[0],
      position: 1,
      highConcentration: false,
      delta: 0,
    });
  }

  // Bonuses must never mask real negatives: cap the score whenever something
  // harmful/harsh was found, so a perfect 100 means a genuinely clean label.
  const hasRed = findings.some((f) => f.severity === 'red');
  const hasOrange = findings.some((f) => f.severity === 'orange');
  const cap = hasRed ? 40 : hasOrange ? 90 : 100;
  score = Math.max(1, Math.min(cap, Math.round(score)));

  const hasMineral = findings.some((f) => f.id === 'zinc' || f.id === 'titanium');
  const verdict: InciVerdict = hasRed ? 'toxic' : hasMineral ? 'mineral' : 'chemical';

  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  return { score, verdict, findings };
}

/** Gauge color band for a 1–100 score. */
export function scoreBand(score: number): 'green' | 'orange' | 'red' {
  if (score >= 75) return 'green';
  if (score >= 45) return 'orange';
  return 'red';
}

/** Binary buy / don't-buy recommendation shown at the top of the verdict. */
export const BUY_THRESHOLD = 60;

/**
 * A hard rule, independent of scoring arithmetic: ANY red (toxic/harmful)
 * ingredient means "don't buy" — the user should look for another SPF rather
 * than rub a toxin in. Otherwise the score threshold decides.
 */
export function shouldBuy(a: InciAnalysis): boolean {
  const hasRed = a.findings.some((f) => f.severity === 'red');
  return !hasRed && a.score >= BUY_THRESHOLD;
}

/* ── Verbal summary (rule-based, fully local) ─────────────────────────── */

const MINERAL_IDS = ['zinc', 'titanium'];
const CHEMICAL_FILTER_IDS = ['oxybenzone', 'octinoxate', 'octocrylene', 'homosalate', 'avobenzone'];
const SOOTHING_IDS = ['aloe', 'panthenol', 'tocopherol'];
const ADDITIVE_WATCH_IDS = ['paraben', 'peg', 'alcohol', 'fragrance'];

export type TranslateFn = (key: string, params?: Record<string, unknown>) => string;

/**
 * Builds a factual 2–3 sentence summary of the whole ingredient list:
 * 1) what the UV protection is based on (mineral / chemical / mixed / none),
 * 2) soothing extras, 3) additives worth watching (with a "high on the list"
 * marker) — or a clean bill when nothing was flagged. Sentence templates come
 * from i18n (`inci.sum.*`), so the summary is translated like everything else.
 */
export function buildSummary(a: InciAnalysis, t: TranslateFn): string {
  const has = (id: string) => a.findings.some((f) => f.id === id);
  const names = (ids: string[]) =>
    ids.filter(has).map((id) => t(`inci.ing.${id}.name`));

  const minerals = names(MINERAL_IDS);
  const chemicals = names(CHEMICAL_FILTER_IDS);
  const soothing = names(SOOTHING_IDS);

  const sentences: string[] = [];

  if (minerals.length > 0 && chemicals.length > 0) {
    sentences.push(
      t('inci.sum.mixedBase', {
        mineral: minerals.join(', '),
        chemical: chemicals.join(', '),
      })
    );
  } else if (minerals.length > 0) {
    sentences.push(t('inci.sum.mineralBase', { list: minerals.join(', ') }));
  } else if (chemicals.length > 0) {
    sentences.push(t('inci.sum.chemicalBase', { list: chemicals.join(', ') }));
  } else {
    sentences.push(t('inci.sum.noFilters'));
  }

  if (soothing.length > 0) {
    sentences.push(t('inci.sum.soothing', { list: soothing.join(', ') }));
  }

  const watch = ADDITIVE_WATCH_IDS.filter(has).map((id) => {
    const finding = a.findings.find((f) => f.id === id)!;
    const name = t(`inci.ing.${id}.name`);
    return finding.highConcentration ? t('inci.sum.highOnList', { name }) : name;
  });

  if (watch.length > 0) {
    sentences.push(t('inci.sum.watch', { list: watch.join(', ') }));
  } else if (!a.findings.some((f) => f.severity === 'red')) {
    sentences.push(t('inci.sum.clean'));
  }

  return sentences.join(' ');
}
