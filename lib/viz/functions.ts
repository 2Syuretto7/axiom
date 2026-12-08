/**
 * The rules behind Foundations 10's figures on functions: checking a set of
 * pairs, finding a range, finding the inputs that share an output, the
 * targets an assignment hits, the shuffles of the remainders modulo n,
 * composing two rules in both orders, turning arrows round, and images and
 * preimages. Kept apart from the drawing so the tests can check each rule
 * against brute force.
 */

export const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

/** A number as the lessons print it, with a true minus sign. */
export const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** "{−1, 0, 4}", or "∅" for the empty set. */
export const roster = (xs: readonly (number | string)[]) =>
  xs.length === 0 ? "∅" : `{${xs.map((x) => (typeof x === "number" ? signed(x) : x)).join(", ")}}`;

/** "2, 3 and 5", for a sentence. */
export const listed = (xs: readonly (number | string)[]) => {
  const shown = xs.map((x) => (typeof x === "number" ? signed(x) : x));
  return shown.length === 0
    ? "none"
    : shown.length === 1
      ? shown[0]
      : `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}`;
};

const distinct = (xs: number[]) => [...new Set(xs)].sort((a, b) => a - b);

export type Rule = { key: string; label: string; f: (x: number) => number };

// ---------------------------------------------------------------------------
// Functions: is this set of pairs a function?

export const PAIR_INPUTS = [1, 2, 3, 4];
export const PAIR_OUTPUTS = ["p", "q", "r"];

/** A set of pairs as a grid of true and false: a row for each input, a column for each output. */
export type PairGrid = boolean[][];

const gridFrom = (outputs: Array<string[]>): PairGrid =>
  outputs.map((row) => PAIR_OUTPUTS.map((o) => row.includes(o)));

export const PAIR_PRESETS: Array<{ key: string; label: string; grid: PairGrid }> = [
  { key: "function", label: "A function", grid: gridFrom([["p"], ["q"], ["p"], ["r"]]) },
  { key: "gap", label: "A gap", grid: gridFrom([["q"], ["r"], [], ["q"]]) },
  { key: "two", label: "Two outputs", grid: gridFrom([["p"], ["q", "r"], ["r"], ["p"]]) },
  { key: "constant", label: "Constant", grid: gridFrom([["q"], ["q"], ["q"], ["q"]]) },
];

export type PairVerdict = {
  verdict: "function" | "missing" | "many";
  /** Inputs with no output. */
  missing: number[];
  /** Inputs with two or more outputs. */
  many: number[];
};

/** Whether a set of pairs is a function from the inputs to the outputs, and where it fails. */
export function checkPairs(grid: PairGrid): PairVerdict {
  const counts = grid.map((row) => row.filter(Boolean).length);
  const missing = PAIR_INPUTS.filter((_, i) => counts[i] === 0);
  const many = PAIR_INPUTS.filter((_, i) => counts[i] > 1);
  return {
    verdict: missing.length > 0 ? "missing" : many.length > 0 ? "many" : "function",
    missing,
    many,
  };
}

// ---------------------------------------------------------------------------
// Domain, codomain and range

export const RANGE_RULES: Rule[] = [
  { key: "square", label: "x²", f: (x) => x * x },
  { key: "double", label: "2x", f: (x) => 2 * x },
  { key: "abs", label: "|x|", f: (x) => Math.abs(x) },
  { key: "shift", label: "x + 3", f: (x) => x + 3 },
  { key: "flip", label: "1 − x", f: (x) => 1 - x },
  { key: "square-less", label: "x² − 4", f: (x) => x * x - 4 },
];

export const RANGE_DOMAINS = [
  { key: "all", label: "−3 to 3", members: range(-3, 3) },
  { key: "positive", label: "0 to 3", members: range(0, 3) },
];

/** The part of the codomain, the integers, that the figure shows. */
export const RANGE_STRIP = range(-6, 9);

/** The range of a rule on a domain, in order. */
export function rangeOf(rule: Rule, domain: readonly number[]): number[] {
  return distinct(domain.map(rule.f));
}

// ---------------------------------------------------------------------------
// Injective: inputs that share an output

export const COLLISION_RULES: Rule[] = [
  { key: "square", label: "x²", f: (x) => x * x },
  { key: "odd", label: "2x + 1", f: (x) => 2 * x + 1 },
  { key: "square-plus", label: "x² + x", f: (x) => x * x + x },
  { key: "distance", label: "|x − 1|", f: (x) => Math.abs(x - 1) },
  { key: "cube", label: "x³", f: (x) => x * x * x },
];

export const COLLISION_DOMAINS = RANGE_DOMAINS;

/** The outputs of a rule on a domain, each with the inputs that give it, in order of output. */
export function preimagesOf(rule: Rule, domain: readonly number[]) {
  return rangeOf(rule, domain).map((y) => ({
    output: y,
    inputs: domain.filter((x) => rule.f(x) === y),
  }));
}

/** The outputs shared by two or more inputs, with those inputs. */
export function collisions(rule: Rule, domain: readonly number[]) {
  return preimagesOf(rule, domain).filter((p) => p.inputs.length > 1);
}

// ---------------------------------------------------------------------------
// Surjective: which targets an assignment hits

export const TARGETS = ["a", "b", "c", "d", "e"];

/** How many inputs go to each of the first n targets. */
export function hits(assigned: readonly number[], n: number): number[] {
  return range(0, n - 1).map((t) => assigned.filter((a) => a === t).length);
}

/** The targets no input goes to. */
export function missed(assigned: readonly number[], n: number): string[] {
  return hits(assigned, n).flatMap((h, t) => (h === 0 ? [TARGETS[t]] : []));
}

/** An assignment of m inputs into n targets, kept from an earlier one where it fits. */
export function refit(assigned: readonly number[], m: number, n: number): number[] {
  return range(0, m - 1).map((i) => (assigned[i] ?? i) % n);
}

// ---------------------------------------------------------------------------
// Bijective: x goes to the remainder of ax + b on division by n

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export function shuffle(n: number, a: number, b: number): number[] {
  return range(0, n - 1).map((x) => (a * x + b) % n);
}

export type ShuffleVerdict = {
  bijective: boolean;
  /** The two smallest inputs that share an output, if any. */
  shared: [number, number] | null;
  /** The remainders no input reaches. */
  unreached: number[];
};

export function checkShuffle(outputs: readonly number[]): ShuffleVerdict {
  const n = outputs.length;
  let shared: [number, number] | null = null;
  for (let j = 0; j < n && !shared; j++) {
    const i = outputs.indexOf(outputs[j]);
    if (i !== j) shared = [i, j];
  }
  const unreached = range(0, n - 1).filter((v) => !outputs.includes(v));
  return { bijective: shared === null, shared, unreached };
}

// ---------------------------------------------------------------------------
// Composition: two rules, in both orders

export const STEPS: Rule[] = [
  { key: "add", label: "x + 1", f: (x) => x + 1 },
  { key: "double", label: "2x", f: (x) => 2 * x },
  { key: "square", label: "x²", f: (x) => x * x },
  { key: "less", label: "x − 3", f: (x) => x - 3 },
  { key: "negate", label: "−x", f: (x) => -x },
];

export const COMPOSE_INPUTS = range(-5, 5);

/** The inputs from −5 to 5 at which g ∘ f and f ∘ g agree. */
export function agreements(f: Rule, g: Rule): number[] {
  return COMPOSE_INPUTS.filter((x) => g.f(f.f(x)) === f.f(g.f(x)));
}

// ---------------------------------------------------------------------------
// Inverses: turning the arrows round

export type ArrowSet = {
  key: string;
  label: string;
  inputs: number[];
  outputs: string[];
  /** The output of each input, in order. */
  sends: string[];
};

export const ARROW_SETS: ArrowSet[] = [
  {
    key: "bijection",
    label: "A bijection",
    inputs: [1, 2, 3, 4],
    outputs: ["a", "b", "c", "d"],
    sends: ["c", "a", "d", "b"],
  },
  {
    key: "shared",
    label: "Not injective",
    inputs: [1, 2, 3, 4],
    outputs: ["a", "b", "c"],
    sends: ["a", "c", "a", "b"],
  },
  {
    key: "short",
    label: "Not surjective",
    inputs: [1, 2, 3],
    outputs: ["a", "b", "c", "d"],
    sends: ["b", "d", "a"],
  },
];

/** For each output, the inputs its arrows go back to once they are turned round. */
export function turnedRound(s: ArrowSet): Array<{ output: string; back: number[] }> {
  return s.outputs.map((o) => ({
    output: o,
    back: s.inputs.filter((_, i) => s.sends[i] === o),
  }));
}

/** Whether the arrows turned round make a function from the outputs back to the inputs. */
export const reversible = (s: ArrowSet) => turnedRound(s).every((r) => r.back.length === 1);

// ---------------------------------------------------------------------------
// Images and preimages, for x ↦ x² on {−3, ..., 3}

export const IMAGE_DOMAIN = range(-3, 3);
export const IMAGE_CODOMAIN = range(0, 9);
export const square = (x: number) => x * x;

export const imageOf = (S: readonly number[]) => distinct(S.map(square));

export const preimageOf = (T: readonly number[]) =>
  IMAGE_DOMAIN.filter((x) => T.includes(square(x)));
