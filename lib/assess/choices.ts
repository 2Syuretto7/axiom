/**
 * System One questions are multiple choice, and System Two questions typed,
 * as Arnav set. A System One item is written with a typed answer (an
 * expression or a word) and served as a choice of four: its own answer and
 * three wrong ones.
 *
 * Wrong options are the mistakes a learner makes. An item can name its own
 * (`wrong`, typed as a learner would type them), and the rest are near
 * misses worked out from the right answer: a number one or two out, a power
 * of ten or a sign wrong, a fraction upside down, or a term from the same
 * family. Each is marked wrong by the same marker that marks typed answers,
 * so no option a learner could defend as right is ever offered as wrong.
 *
 * Pure and deterministic for a seed: the same served question always shows
 * the same options in the same order.
 */
import "server-only";
import type { AnswerSpec, TypedSpec } from "./answers";
import { checkExpression } from "./expression";
import { seeded, type Rng } from "./variants/random";
import { checkWord, normaliseWord } from "./word";

/** Options in a System One question: the right one and three wrong. */
export const OPTIONS = 4;

type ChoiceSpec = Extract<AnswerSpec, { kind: "choice" }>;

export const isTyped = (spec: AnswerSpec): spec is TypedSpec =>
  spec.kind === "expression" || spec.kind === "word";

/** Whether an item of this mode and answer is served as a choice of four. */
export const servedAsChoice = (mode: "fluency" | "reasoning", spec: AnswerSpec) =>
  mode === "fluency" && isTyped(spec);

/**
 * Wrong, as the typed question's own marker sees it. A worked-out near miss
 * is compared by its value alone, so an answer equal to the right one in
 * another form is never offered as wrong. An item's own named mistakes
 * (`named`) are held to the form it asks for, so where it asks for a
 * fraction in lowest terms, the same fraction unsimplified is a mistake.
 * Either way the option must read as an answer: a formula that parses.
 */
export function isWrong(spec: TypedSpec, text: string, named = false): boolean {
  if (text.trim() === "") return false;
  try {
    if (spec.kind === "word") return checkWord(text, spec).verdict === "incorrect";
    const r = checkExpression(text, named ? spec : { ...spec, form: "any" });
    return r.verdict === "incorrect" || (named && r.verdict === "wrong-form");
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Near misses

const NUMBER = /^-?\d+(\.\d+)?$/;

const decimals = (v: number) => {
  const s = String(v);
  if (/e/i.test(s)) return 6;
  return s.includes(".") ? s.split(".")[1].length : 0;
};
const tidy = (v: number, places: number) => String(Number(v.toFixed(Math.min(places, 6))));

function numberMisses(v: number): string[] {
  if (Number.isInteger(v)) {
    const near = [v + 1, v - 1, v + 2, v - 2, v * 10, v + 10, v - 10, v * 2, -v];
    if (Math.abs(v) >= 20) near.push(Math.trunc(v / 10), v + 5, v - 5, v + 100, v - 100);
    // A count, a size or a digit is never negative: a negative option would give itself away.
    return near.filter((n) => v < 0 || n >= 0).map(String);
  }
  const p = Math.max(1, decimals(v));
  const step = 10 ** -p;
  const near = [v + step, v - step, v * 10, v / 10, Math.round(v), Math.trunc(v), v + 1, v - 1, -v];
  return near
    .filter((n) => v < 0 || n >= 0)
    .map((n) => (Number.isInteger(n) ? String(n) : tidy(n, p + 1)));
}

function expressionMisses(latex: string): string[] {
  const text = latex.trim();
  if (NUMBER.test(text)) return numberMisses(Number(text));
  const out: string[] = [];
  for (const m of text.matchAll(/\d+/g)) {
    const at = m.index ?? 0;
    const n = Number(m[0]);
    const put = (t: string) => text.slice(0, at) + t + text.slice(at + m[0].length);
    out.push(put(String(n + 1)));
    if (n > 1) out.push(put(String(n - 1)));
    out.push(put(String(n * 2)));
  }
  const frac = /\\frac\{([^{}]+)\}\{([^{}]+)\}/.exec(text);
  if (frac) out.push(text.replace(frac[0], `\\frac{${frac[2]}}{${frac[1]}}`));
  out.push(text.startsWith("-") ? text.slice(1) : `-${text}`);
  const sign = /(?<=.)([+-])/.exec(text);
  if (sign?.index !== undefined)
    out.push(
      text.slice(0, sign.index) + (sign[1] === "+" ? "-" : "+") + text.slice(sign.index + 1),
    );
  return out;
}

/**
 * Terms a learner mixes up, each a near miss for the others in its family.
 * Written as a learner would type them, in Indian English.
 */
export const TERM_FAMILIES: readonly (readonly string[])[] = [
  [
    "equivocation",
    "false dilemma",
    "begging the question",
    "slippery slope",
    "ad hominem",
    "appeal to authority",
    "appeal to popularity",
    "straw man",
    "false cause",
  ],
  ["valid", "invalid", "sound", "unsound"],
  ["strong", "weak", "cogent", "uncogent"],
  ["deduction", "induction", "inference to the best explanation", "analogy"],
  ["premise", "conclusion", "inference", "assumption"],
  ["conjunction", "disjunction", "negation", "conditional", "biconditional"],
  ["necessary", "sufficient", "necessary and sufficient", "neither"],
  ["true", "false", "neither", "both"],
  ["even", "odd", "prime", "composite"],
  ["factor", "multiple", "divisor", "quotient", "remainder"],
  ["sum", "difference", "product", "quotient"],
  ["commutative", "associative", "distributive", "identity"],
];

function wordMisses(spec: Extract<TypedSpec, { kind: "word" }>): string[] {
  const right = new Set([spec.expected, ...spec.accept].map(normaliseWord));
  return TERM_FAMILIES.filter((f) => f.some((t) => right.has(normaliseWord(t)))).flat();
}

/** Near misses of the right answer, nearest first. */
export function nearMisses(spec: TypedSpec): string[] {
  return spec.kind === "word" ? wordMisses(spec) : expressionMisses(spec.expected);
}

// ---------------------------------------------------------------------------

/** How two options are told apart: a word as it is compared, a formula without its spaces. */
const sameAs = (spec: TypedSpec, text: string) =>
  spec.kind === "word" ? normaliseWord(text) : text.trim().replace(/\s+/g, "");

/**
 * Three wrong answers for a typed question: its own named mistakes first,
 * then near misses in an order fixed by the seed, each one marked wrong and
 * none the same as another. Fewer than three means the item needs more
 * named mistakes.
 */
export function wrongAnswers(spec: TypedSpec, named: readonly string[], rng: Rng): string[] {
  const seen = new Set([sameAs(spec, spec.expected)]);
  const picked: string[] = [];
  const take = (candidates: readonly string[], asNamed: boolean) => {
    for (const text of candidates) {
      if (picked.length === OPTIONS - 1) return;
      const key = sameAs(spec, text);
      if (seen.has(key) || !isWrong(spec, text, asNamed)) continue;
      seen.add(key);
      picked.push(text.trim());
    }
  };
  take(named, true);
  // Nearest first, but in a fresh order within the nearest few, so where the right one sits says nothing.
  const near = nearMisses(spec);
  take([...rng.shuffle(near.slice(0, 6)), ...near.slice(6)], false);
  return picked;
}

/** How an option is shown: a formula in $…$, a word with a capital. */
export function optionText(spec: TypedSpec, text: string): string {
  if (spec.kind === "expression") return `$${text}$`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The question as System One serves it: a choice of four, the typed answer's
 * own among them, in an order fixed by the seed. Null when the item cannot
 * make four options; the content validator reports such items.
 */
export function asChoice(spec: TypedSpec, named: readonly string[], rng: Rng): ChoiceSpec | null {
  const wrong = wrongAnswers(spec, named, rng);
  if (wrong.length < OPTIONS - 1) return null;
  const order = rng.shuffle([spec.expected, ...wrong]);
  return {
    kind: "choice",
    options: order.map((text) => optionText(spec, text)),
    correct: [order.indexOf(spec.expected)],
  };
}

/** The seed a served question's options are shuffled by: from its fingerprint, so it is fixed. */
export const seedOf = (fingerprint: string) => parseInt(fingerprint.slice(0, 8), 16) || 1;

/**
 * What a question is served as. A System One question with a typed answer
 * becomes a choice of four, shuffled by its fingerprint, and keeps its typed
 * answer beside it. Anything else is served as it is.
 */
export function asServed(c: {
  mode: "fluency" | "reasoning";
  answer: AnswerSpec;
  /** The item's named mistakes, which fit only the question as written. */
  wrong?: readonly string[];
  fingerprint: string;
}): { answer: AnswerSpec; typed: TypedSpec | null } {
  if (!servedAsChoice(c.mode, c.answer)) return { answer: c.answer, typed: null };
  const typed = c.answer as TypedSpec;
  const choice = asChoice(typed, c.wrong ?? [], seeded(seedOf(c.fingerprint)));
  return choice ? { answer: choice, typed } : { answer: typed, typed: null };
}
