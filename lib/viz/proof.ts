/**
 * The rules behind the Foundations 8 figures on proof: parities combined in
 * letters, the boundary of a claim proved by contrapositive, Euclid's
 * construction, remainders case by case, claims run until they break,
 * equations and their solutions, boxes filled as evenly as possible, and a
 * chain of dominoes. The unit tests check each against brute force
 * (tests/unit/viz-rules-8.test.ts).
 */

// ---------------------------------------------------------------------------
// Parity in letters

export type Parity = "odd" | "even";
export type Operation = "sum" | "product";

export type ParityProof = {
  /** The two numbers in letters, as "m = 2a + 1". */
  setup: [string, string];
  /** The working, line by line, ending in 2(...) or 2(...) + 1. */
  working: string[];
  result: Parity;
  /** With one letter for both: how the second number is tied to the first. */
  tie?: string;
};

const form = (p: Parity, letter: string) => (p === "odd" ? `2${letter} + 1` : `2${letter}`);

/**
 * The parity of m + n or mn, worked out in letters. With two letters the
 * proof covers every pair; with one letter for both it covers only the
 * pairs where the second number is tied to the first.
 */
export function parityProof(op: Operation, p: Parity, q: Parity, oneLetter: boolean): ParityProof {
  const b = oneLetter ? "a" : "b";
  const setup: [string, string] = [`m = ${form(p, "a")}`, `n = ${form(q, b)}`];
  const key = `${op}:${p}:${q}`;
  const lines: Record<string, string[]> = {
    "sum:odd:odd": [`(2a + 1) + (2${b} + 1)`, `2a + 2${b} + 2`, `2(a + ${b} + 1)`],
    "sum:odd:even": [`(2a + 1) + 2${b}`, `2a + 2${b} + 1`, `2(a + ${b}) + 1`],
    "sum:even:odd": [`2a + (2${b} + 1)`, `2a + 2${b} + 1`, `2(a + ${b}) + 1`],
    "sum:even:even": [`2a + 2${b}`, `2(a + ${b})`],
    "product:odd:odd": [
      `(2a + 1)(2${b} + 1)`,
      `4a${b} + 2a + 2${b} + 1`,
      `2(2a${b} + a + ${b}) + 1`,
    ],
    "product:odd:even": [`(2a + 1)(2${b})`, `4a${b} + 2${b}`, `2(2a${b} + ${b})`],
    "product:even:odd": [`2a(2${b} + 1)`, `4a${b} + 2a`, `2(2a${b} + a)`],
    "product:even:even": [`(2a)(2${b})`, `2(2a${b})`],
  };
  const result: Parity =
    op === "sum" ? (p === q ? "even" : "odd") : p === "odd" && q === "odd" ? "odd" : "even";
  const tie = !oneLetter ? undefined : p === q ? "n = m" : p === "odd" ? "n = m − 1" : "n = m + 1";
  return {
    setup,
    working: lines[key].map((l) => l.replace(/aa/g, "a²")),
    result,
    tie,
  };
}

/** The value of the second number, from the letter values, in the proof's own setup. */
export function parityValues(p: Parity, q: Parity, a: number, b: number, oneLetter: boolean) {
  const m = p === "odd" ? 2 * a + 1 : 2 * a;
  const bb = oneLetter ? a : b;
  const n = q === "odd" ? 2 * bb + 1 : 2 * bb;
  return { m, n };
}

// ---------------------------------------------------------------------------
// The boundary of a claim proved by contrapositive

/**
 * "For whole numbers a and b, if a + b ≥ s, then a ≥ t or b ≥ t." Its
 * contrapositive is "if a < t and b < t, then a + b < s": both parts small
 * keeps the sum at most 2t − 2, so the claim holds exactly when s > 2t − 2.
 */
export function boundCheck(t: number, s: number) {
  const counterexamples: Array<[number, number]> = [];
  for (let a = 0; a < t; a++)
    for (let b = 0; b < t; b++) if (a + b >= s) counterexamples.push([a, b]);
  return { holds: counterexamples.length === 0, largestSmall: 2 * t - 2, counterexamples };
}

// ---------------------------------------------------------------------------
// Euclid's construction

export const EUCLID_PRIMES = [2, 3, 5, 7, 11, 13];

/** The prime factors of n, smallest first, with repeats. */
export function primeFactors(n: number): number[] {
  const out: number[] = [];
  let m = n;
  for (let d = 2; d * d <= m; d++) {
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  }
  if (m > 1) out.push(m);
  return out;
}

/** The product of a list of primes, plus one, and its prime factors, none of them on the list. */
export function euclid(list: number[]) {
  const product = list.reduce((x, y) => x * y, 1);
  const n = product + 1;
  const factors = primeFactors(n);
  return {
    product,
    n,
    factors,
    prime: factors.length === 1,
    fresh: factors.every((f) => !list.includes(f)),
  };
}

// ---------------------------------------------------------------------------
// Cases by remainder

export type Expression = { key: string; label: string; at: (n: number) => number };

export const EXPRESSIONS: Expression[] = [
  { key: "square", label: "n²", at: (n) => n * n },
  { key: "square-plus-one", label: "n² + 1", at: (n) => n * n + 1 },
  { key: "square-plus-n", label: "n² + n", at: (n) => n * n + n },
  { key: "cube", label: "n³", at: (n) => n * n * n },
  { key: "cube-minus-n", label: "n³ − n", at: (n) => n * n * n - n },
];

const mod = (x: number, m: number) => ((x % m) + m) % m;

/**
 * One row for each remainder r of n on division by m: the remainder the
 * expression leaves when n = mk + r. Every term of the expression with a
 * factor of mk is a multiple of m, so only r matters.
 */
export function caseRows(e: Expression, m: number) {
  return Array.from({ length: m }, (_, r) => ({ r, left: mod(e.at(r), m) }));
}

/** The remainders the expression can leave, smallest first. */
export function remaindersLeft(e: Expression, m: number) {
  return [...new Set(caseRows(e, m).map((row) => row.left))].sort((x, y) => x - y);
}

// ---------------------------------------------------------------------------
// Claims that hold for a while

export const isPrime = (n: number) => n > 1 && primeFactors(n).length === 1;

export type RunClaim = {
  key: string;
  label: string;
  /** The claim, in words. */
  text: string;
  /** The values the claim is about, in order. */
  values: number[];
  at: (n: number) => number;
  /** The expression, written out for one value. */
  shown: (n: number) => string;
};

const primesTo = (max: number) => Array.from({ length: max + 1 }, (_, i) => i).filter(isPrime);

export const RUN_CLAIMS: RunClaim[] = [
  {
    key: "euler",
    label: "n² + n + 41",
    text: "For every whole number n, n² + n + 41 is prime.",
    values: Array.from({ length: 45 }, (_, i) => i),
    at: (n) => n * n + n + 41,
    shown: (n) => `${n}² + ${n} + 41`,
  },
  {
    key: "fermat",
    label: "Fermat",
    text: "For every whole number n, 2 to the power 2ⁿ, plus 1, is prime.",
    values: [0, 1, 2, 3, 4, 5],
    at: (n) => 2 ** (2 ** n) + 1,
    shown: (n) => `2^${2 ** n} + 1`,
  },
  {
    key: "mersenne",
    label: "2ᵖ − 1",
    text: "For every prime p, 2ᵖ − 1 is prime.",
    values: primesTo(13),
    at: (p) => 2 ** p - 1,
    shown: (p) => `2^${p} − 1`,
  },
];

/** The claim at the i-th value, and the first value at which it fails. */
export function runClaim(c: RunClaim) {
  const results = c.values.map((n) => {
    const v = c.at(n);
    return { n, value: v, prime: isPrime(v), factors: primeFactors(v) };
  });
  const firstFailure = results.findIndex((r) => !r.prime);
  return { results, firstFailure };
}

// ---------------------------------------------------------------------------
// Equations and how many solutions they have

export type SolutionCount = "none" | "one" | "two" | "infinitely many";

export type Equation = {
  key: string;
  label: string;
  holds: (x: number) => boolean;
  count: SolutionCount;
  /** Why the count is right, in a sentence: the proof, not the search. */
  reason: string;
};

export const EQUATIONS: Equation[] = [
  {
    key: "linear",
    label: "2x + 3 = 11",
    holds: (x) => 2 * x + 3 === 11,
    count: "one",
    reason:
      "x = 4 works, and an equation ax + b = c with a ≠ 0 has at most one solution, so exactly one.",
  },
  {
    key: "parity",
    label: "2x = 7",
    holds: (x) => 2 * x === 7,
    count: "none",
    reason: "2x is even for every integer x and 7 is odd, so no integer works.",
  },
  {
    key: "square",
    label: "x² = 2x",
    holds: (x) => x * x === 2 * x,
    count: "two",
    reason: "x² − 2x = x(x − 2), which is 0 only when x = 0 or x = 2, so exactly two.",
  },
  {
    key: "root",
    label: "x² = 9",
    holds: (x) => x * x === 9,
    count: "two",
    reason: "3 and −3 both square to 9, and x² − 9 = (x − 3)(x + 3), so no other integer does.",
  },
  {
    key: "identity",
    label: "2(x + 3) = 2x + 6",
    holds: (x) => 2 * (x + 3) === 2 * x + 6,
    count: "infinitely many",
    reason: "2(x + 3) = 2x + 6 for every x, by the distributive law, so every integer works.",
  },
  {
    key: "positive",
    label: "x² + 1 = 0",
    holds: (x) => x * x + 1 === 0,
    count: "none",
    reason: "x² is never negative, so x² + 1 is at least 1 and never 0.",
  },
];

/** The integers shown in the search, from −10 to 10. */
export const SEARCH = Array.from({ length: 21 }, (_, i) => i - 10);

export const COUNT_WORDS: Record<SolutionCount, string> = {
  none: "None",
  one: "Exactly one",
  two: "Exactly two",
  "infinitely many": "Infinitely many",
};

// ---------------------------------------------------------------------------
// The pigeonhole principle

/** N objects put one at a time into the emptiest of k boxes, the first such box each time. */
export function fillEvenly(k: number, n: number): number[] {
  const boxes = Array<number>(k).fill(0);
  for (let i = 0; i < n; i++) {
    const least = Math.min(...boxes);
    boxes[boxes.indexOf(least)]++;
  }
  return boxes;
}

/** The fewest any arrangement of n objects in k boxes can put in its fullest box: n / k, rounded up. */
export const forcedFullest = (k: number, n: number) => Math.ceil(n / k);

// ---------------------------------------------------------------------------
// Induction as a chain

export const CHAIN = Array.from({ length: 21 }, (_, i) => i);

/**
 * The numbers from 0 to 20 that follow from P(b) and "P(k) implies P(k + s)
 * for every k ≥ b". Without the base case, nothing follows.
 */
export function chainReach(b: number, s: number, base: boolean) {
  if (!base) return [];
  return CHAIN.filter((n) => n >= b && (n - b) % s === 0);
}
