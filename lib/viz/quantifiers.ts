/**
 * The rules behind the Foundations 7 figures on predicates and quantifiers:
 * truth sets on the numbers from 1 to 30, quantified claims checked over a
 * few small domains, two-place predicates laid out as grids, and negations
 * pushed through quantifiers. The unit tests check each against the facts
 * the lessons state (tests/unit/viz-rules-7.test.ts).
 */
import { CONDITIONS, NUMBERS, type Condition } from "./logic";

// ---------------------------------------------------------------------------
// Truth sets

export type Predicate = { text: string; holds: (x: number) => boolean };

const asPredicate = (c: Condition): Predicate => ({
  text: c.text.replace(/^n /, "x "),
  holds: c.holds,
});

/** Pairs of predicates, P(x) and Q(x), on the whole numbers from 1 to 30. */
export const PREDICATE_PAIRS: Array<{ label: string; p: Predicate; q: Predicate }> = [
  {
    label: "Even, multiple of 3",
    p: asPredicate(CONDITIONS.even),
    q: asPredicate(CONDITIONS.multipleOf3),
  },
  { label: "Prime, odd", p: asPredicate(CONDITIONS.prime), q: asPredicate(CONDITIONS.odd) },
  {
    label: "Multiple of 4, even",
    p: asPredicate(CONDITIONS.multipleOf4),
    q: asPredicate(CONDITIONS.even),
  },
];

export type Compound = "p" | "and" | "or" | "not" | "implies";

export const COMPOUNDS: Array<{ key: Compound; label: string }> = [
  { key: "p", label: "P(x)" },
  { key: "and", label: "P(x) ∧ Q(x)" },
  { key: "or", label: "P(x) ∨ Q(x)" },
  { key: "not", label: "¬P(x)" },
  { key: "implies", label: "P(x) → Q(x)" },
];

/** Whether a value is in the truth set of the compound, by the table of its connective. */
export function inTruthSet(p: Predicate, q: Predicate, c: Compound, x: number): boolean {
  const [a, b] = [p.holds(x), q.holds(x)];
  switch (c) {
    case "p":
      return a;
    case "and":
      return a && b;
    case "or":
      return a || b;
    case "not":
      return !a;
    case "implies":
      return !a || b;
  }
}

export const truthSet = (p: Predicate, q: Predicate, c: Compound) =>
  NUMBERS.filter((x) => inTruthSet(p, q, c, x));

// ---------------------------------------------------------------------------
// Quantified claims over small domains

export type Domain = { key: string; label: string; words: string; values: number[] };

const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);

export const DOMAINS: Domain[] = [
  {
    key: "whole",
    label: "Whole numbers",
    words: "the whole numbers from 0 to 10",
    values: range(0, 10),
  },
  { key: "integers", label: "Integers", words: "the integers from −5 to 5", values: range(-5, 5) },
  { key: "halves", label: "Halves", words: "the halves from 0 to 3", values: range(0, 3, 0.5) },
];

export type QuantifiedClaim = {
  label: string;
  quantifier: "all" | "some";
  holds: (x: number) => boolean;
};

export const QUANTIFIED_CLAIMS: QuantifiedClaim[] = [
  { label: "∀x (x² ≥ x)", quantifier: "all", holds: (x) => x * x >= x },
  { label: "∃x (2x = 3)", quantifier: "some", holds: (x) => 2 * x === 3 },
  { label: "∀x (2x ≥ x)", quantifier: "all", holds: (x) => 2 * x >= x },
  { label: "∃x (x < −2)", quantifier: "some", holds: (x) => x < -2 },
];

/**
 * A claim's truth over a domain, and the values that settle it: the
 * counterexamples to a universal claim, or the witnesses to an existential one.
 */
export function checkClaim(claim: QuantifiedClaim, domain: Domain) {
  if (claim.quantifier === "all") {
    const counterexamples = domain.values.filter((x) => !claim.holds(x));
    return { truth: counterexamples.length === 0, settling: counterexamples };
  }
  const witnesses = domain.values.filter((x) => claim.holds(x));
  return { truth: witnesses.length > 0, settling: witnesses };
}

/** A number as the figures write it: −3 with a true minus sign, and halves as decimals. */
export const numeral = (x: number) => (x < 0 ? `−${Math.abs(x)}` : String(x));

// ---------------------------------------------------------------------------
// Two quantifiers on a grid

export const GRID_VALUES = [1, 2, 3, 4, 5];

export type Relation = { label: string; holds: (x: number, y: number) => boolean };

export const RELATIONS: Relation[] = [
  { label: "x ≤ y", holds: (x, y) => x <= y },
  { label: "x < y", holds: (x, y) => x < y },
  { label: "x + y = 6", holds: (x, y) => x + y === 6 },
  { label: "x divides y", holds: (x, y) => y % x === 0 },
];

export type Prefix = "AxEy" | "EyAx" | "AyEx" | "ExAy";

export const PREFIXES: Array<{ key: Prefix; label: string }> = [
  { key: "AxEy", label: "∀x ∃y" },
  { key: "EyAx", label: "∃y ∀x" },
  { key: "AyEx", label: "∀y ∃x" },
  { key: "ExAy", label: "∃x ∀y" },
];

/**
 * A statement with two quantifiers, read off the grid with a row for each x
 * and a column for each y. Each kind is settled by whole rows or whole
 * columns: "for every x some y" fails at a row with no mark, and "some y for
 * every x" holds at a column marked all the way down.
 */
export function readGrid(r: Relation, prefix: Prefix) {
  const V = GRID_VALUES;
  switch (prefix) {
    case "AxEy": {
      const failing = V.filter((x) => !V.some((y) => r.holds(x, y)));
      return { truth: failing.length === 0, line: "row" as const, failing, full: [] as number[] };
    }
    case "EyAx": {
      const full = V.filter((y) => V.every((x) => r.holds(x, y)));
      return { truth: full.length > 0, line: "column" as const, failing: [] as number[], full };
    }
    case "AyEx": {
      const failing = V.filter((y) => !V.some((x) => r.holds(x, y)));
      return {
        truth: failing.length === 0,
        line: "column" as const,
        failing,
        full: [] as number[],
      };
    }
    case "ExAy": {
      const full = V.filter((x) => V.every((y) => r.holds(x, y)));
      return { truth: full.length > 0, line: "row" as const, failing: [] as number[], full };
    }
  }
}

// ---------------------------------------------------------------------------
// Pushing a negation through quantifiers

/** A small world to test the lines on: a domain of integers and three predicates. */
export type World = {
  domain: number[];
  A: (x: number) => boolean;
  B: (x: number) => boolean;
  H: (x: number) => boolean;
};

export type QuantifierStep = {
  text: string;
  law?: string;
  /** The line's truth in a world, so the tests can check each step against the last. */
  holds: (w: World) => boolean;
};

const ALL_TO_SOME =
  "A negation passing ∀ turns it into ∃: not every case works exactly when some case fails.";
const SOME_TO_ALL =
  "A negation passing ∃ turns it into ∀: no case works exactly when every case fails.";

export const QUANTIFIER_NEGATIONS: Array<{ name: string; steps: QuantifierStep[] }> = [
  {
    name: "Every number has a bigger one",
    steps: [
      { text: "¬∀x ∃y (x < y)", holds: (w) => !w.domain.every((x) => w.domain.some((y) => x < y)) },
      {
        text: "∃x ¬∃y (x < y)",
        law: ALL_TO_SOME,
        holds: (w) => w.domain.some((x) => !w.domain.some((y) => x < y)),
      },
      {
        text: "∃x ∀y ¬(x < y)",
        law: SOME_TO_ALL,
        holds: (w) => w.domain.some((x) => w.domain.every((y) => !(x < y))),
      },
      {
        text: "∃x ∀y (x ≥ y)",
        law: "The negation of an inequality: not x < y is x ≥ y.",
        holds: (w) => w.domain.some((x) => w.domain.every((y) => x >= y)),
      },
    ],
  },
  {
    name: "A universal conditional",
    steps: [
      { text: "¬∀x (A(x) → B(x))", holds: (w) => !w.domain.every((x) => !w.A(x) || w.B(x)) },
      {
        text: "∃x ¬(A(x) → B(x))",
        law: ALL_TO_SOME,
        holds: (w) => w.domain.some((x) => !(!w.A(x) || w.B(x))),
      },
      {
        text: "∃x (A(x) ∧ ¬B(x))",
        law: "The negation of a conditional is its antecedent and the negation of its consequent.",
        holds: (w) => w.domain.some((x) => w.A(x) && !w.B(x)),
      },
    ],
  },
  {
    name: "Some number is below them all",
    steps: [
      {
        text: "¬∃x ∀y (x ≤ y)",
        holds: (w) => !w.domain.some((x) => w.domain.every((y) => x <= y)),
      },
      {
        text: "∀x ¬∀y (x ≤ y)",
        law: SOME_TO_ALL,
        holds: (w) => w.domain.every((x) => !w.domain.every((y) => x <= y)),
      },
      {
        text: "∀x ∃y ¬(x ≤ y)",
        law: ALL_TO_SOME,
        holds: (w) => w.domain.every((x) => w.domain.some((y) => !(x <= y))),
      },
      {
        text: "∀x ∃y (x > y)",
        law: "The negation of an inequality: not x ≤ y is x > y.",
        holds: (w) => w.domain.every((x) => w.domain.some((y) => x > y)),
      },
    ],
  },
  {
    name: "The sorites premise",
    steps: [
      {
        text: "¬∀n (¬H(n) → ¬H(n + 1))",
        holds: (w) => !w.domain.every((n) => w.H(n) || !w.H(n + 1)),
      },
      {
        text: "∃n ¬(¬H(n) → ¬H(n + 1))",
        law: ALL_TO_SOME,
        holds: (w) => w.domain.some((n) => !(w.H(n) || !w.H(n + 1))),
      },
      {
        text: "∃n (¬H(n) ∧ ¬¬H(n + 1))",
        law: "The negation of a conditional is its antecedent and the negation of its consequent.",
        holds: (w) => w.domain.some((n) => !w.H(n) && !!w.H(n + 1)),
      },
      {
        text: "∃n (¬H(n) ∧ H(n + 1))",
        law: "Double negation: ¬¬H(n + 1) is H(n + 1).",
        holds: (w) => w.domain.some((n) => !w.H(n) && w.H(n + 1)),
      },
    ],
  },
];
