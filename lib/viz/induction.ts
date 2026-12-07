/**
 * The rules behind the figures of Foundations 8's second half on induction:
 * sequences built from recursive definitions, the splitting of a number into
 * primes that strong induction proves possible, the search for a least
 * member, and the overlap in the horse step. Pure functions, so the unit
 * tests can check them against brute force.
 */

export type SequenceKey = "factorial" | "power" | "sum" | "fibonacci";

export type SequenceRow = {
  n: number;
  value: number;
  /** How the value is got: the base, or the rule applied to earlier rows. */
  from: string;
};

export type Sequence = {
  key: SequenceKey;
  label: string;
  /** The definition, in words, as the lesson gives it. */
  definition: string;
  /** The first n the sequence has. */
  first: number;
  rows: (count: number) => SequenceRow[];
};

/** Rows of a sequence with one first value and a rule from each value to the next. */
function oneBack(
  first: number,
  base: number,
  rule: (n: number, prev: number) => { value: number; from: string },
) {
  return (count: number): SequenceRow[] => {
    const rows: SequenceRow[] = [{ n: first, value: base, from: "the base" }];
    while (rows.length < count) {
      const prev = rows[rows.length - 1];
      rows.push({ n: prev.n + 1, ...rule(prev.n + 1, prev.value) });
    }
    return rows;
  };
}

export const SEQUENCES: Sequence[] = [
  {
    key: "factorial",
    label: "Factorials",
    definition: "0! = 1, and (n + 1)! = (n + 1) × n!",
    first: 0,
    rows: oneBack(0, 1, (n, prev) => ({ value: n * prev, from: `${n} × ${prev}` })),
  },
  {
    key: "power",
    label: "Powers of 2",
    definition: "2⁰ = 1, and 2ⁿ⁺¹ = 2 × 2ⁿ",
    first: 0,
    rows: oneBack(0, 1, (_n, prev) => ({ value: 2 * prev, from: `2 × ${prev}` })),
  },
  {
    key: "sum",
    label: "Sums",
    definition: "S₀ = 0, and Sₙ₊₁ = Sₙ + (n + 1)",
    first: 0,
    rows: oneBack(0, 0, (n, prev) => ({ value: prev + n, from: `${prev} + ${n}` })),
  },
  {
    key: "fibonacci",
    label: "Fibonacci",
    definition: "F₁ = 1, F₂ = 1, and Fₙ₊₂ = Fₙ₊₁ + Fₙ",
    first: 1,
    rows: (count) => {
      const rows: SequenceRow[] = [
        { n: 1, value: 1, from: "the first base" },
        { n: 2, value: 1, from: "the second base" },
      ];
      while (rows.length < count) {
        const [a, b] = rows.slice(-2);
        rows.push({ n: b.n + 1, value: a.value + b.value, from: `${b.value} + ${a.value}` });
      }
      return rows.slice(0, count);
    },
  },
];

export const sequence = (key: SequenceKey) => SEQUENCES.find((s) => s.key === key)!;

// ---------------------------------------------------------------------------
// Splitting into primes

export type Split = { n: number; parts: [Split, Split] | null };

/** The least factor of n above 1: n itself when n is prime. */
export function leastFactor(n: number) {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

/** Splits n as the proof does: a number that is not prime into two smaller factors, until only primes are left. */
export function split(n: number): Split {
  const a = leastFactor(n);
  return a === n ? { n, parts: null } : { n, parts: [split(a), split(n / a)] };
}

/** The primes at the leaves of a split, in order. */
export function leaves(s: Split): number[] {
  return s.parts ? [...leaves(s.parts[0]), ...leaves(s.parts[1])] : [s.n];
}

/** How many splits were made. */
export function splitCount(s: Split): number {
  return s.parts ? 1 + splitCount(s.parts[0]) + splitCount(s.parts[1]) : 0;
}

export const SPLIT_NUMBERS = [60, 84, 96, 97, 360, 1001];

// ---------------------------------------------------------------------------
// Searching for a least member

export type SearchSet = {
  key: string;
  label: string;
  /** What the set's members are. */
  kind: "whole" | "integers" | "fractions";
  /** For a set of whole numbers: is n a member? */
  has?: (n: number) => boolean;
  /** A set of whole numbers that is empty, with the reason. */
  empty?: string;
};

const isPrimeNumber = (n: number) => n > 1 && leastFactor(n) === n;

export const SEARCH_SETS: SearchSet[] = [
  {
    key: "sevens",
    label: "Multiples of 7 above 100",
    kind: "whole",
    has: (n) => n > 100 && n % 7 === 0,
  },
  { key: "squares", label: "n with n² > 50", kind: "whole", has: (n) => n * n > 50 },
  {
    key: "primes",
    label: "Primes above 90",
    kind: "whole",
    has: (n) => n > 90 && isPrimeNumber(n),
  },
  {
    key: "none",
    label: "n with n² < 0",
    kind: "whole",
    has: () => false,
    empty: "No whole number squares to less than 0",
  },
  { key: "negative", label: "Negative integers", kind: "integers" },
  { key: "fractions", label: "Fractions above 0", kind: "fractions" },
];

export const SEARCH_LIMIT = 200;

export type SearchResult =
  | { verdict: "found"; checked: number[]; least: number }
  | { verdict: "empty"; reason: string }
  | { verdict: "unbounded"; trail: number[] }
  | { verdict: "no-least"; trail: Array<[number, number]> };

/** Counts up from 0 to the least member, or shows why there is none. */
export function search(set: SearchSet): SearchResult {
  if (set.kind === "integers") return { verdict: "unbounded", trail: [-1, -2, -3, -4, -5, -6] };
  if (set.kind === "fractions")
    return {
      verdict: "no-least",
      trail: [2, 4, 8, 16, 32, 64].map((d) => [1, d] as [number, number]),
    };
  if (set.empty) return { verdict: "empty", reason: set.empty };
  const checked: number[] = [];
  for (let n = 0; n <= SEARCH_LIMIT; n++) {
    checked.push(n);
    if (set.has!(n)) return { verdict: "found", checked, least: n };
  }
  throw new Error(`No member of ${set.label} up to ${SEARCH_LIMIT}`);
}

// ---------------------------------------------------------------------------
// The horse step

/** The two groups of k that the step takes from k + 1 horses, numbered from 1, and the horses they share. */
export function horseGroups(size: number) {
  const all = Array.from({ length: size }, (_, i) => i + 1);
  const first = all.slice(0, -1);
  const second = all.slice(1);
  const shared = first.filter((h) => second.includes(h));
  return { all, first, second, shared };
}
