/**
 * The rules behind Foundations 9's figures on sets: building a set by a
 * rule, checking one set against another member by member, the operations
 * on two sets in a small universe, shading three-circle Venn diagrams, the
 * subsets of a small set in two columns, pairs in a grid, and the outsider
 * list that no list of lists contains. Kept apart from the drawing so the
 * tests can check each rule against brute force.
 */

export const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const isPrime = (n: number) => n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d);
const isSquare = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;

/** "{2, 3, 5, 7}", or "∅" for the empty set. */
export const roster = (xs: readonly (number | string)[]) =>
  xs.length === 0 ? "∅" : `{${xs.join(", ")}}`;

/** "2, 3 and 5", for a sentence. */
export const listed = (xs: readonly (number | string)[]) =>
  xs.length === 0
    ? "none"
    : xs.length === 1
      ? String(xs[0])
      : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`;

// ---------------------------------------------------------------------------
// Sets and elements: a set built by a rule

export type Rule = { key: string; label: string; says: string; test: (n: number) => boolean };

export const BUILD_RULES: Rule[] = [
  { key: "even", label: "Even", says: "n is even", test: (n) => n % 2 === 0 },
  { key: "three", label: "Multiple of 3", says: "n is a multiple of 3", test: (n) => n % 3 === 0 },
  { key: "prime", label: "Prime", says: "n is prime", test: isPrime },
  { key: "square", label: "Square", says: "n is a square", test: isSquare },
  { key: "divides", label: "Divides 24", says: "n divides 24", test: (n) => 24 % n === 0 },
  { key: "negative", label: "Below 0", says: "n is below 0", test: (n) => n < 0 },
];

export const BUILD_TOPS = [10, 20, 30] as const;

/** The members of {n : 1 ≤ n ≤ top, rule}, in order. */
export function build(rule: Rule, top: number): number[] {
  return range(1, top).filter(rule.test);
}

// ---------------------------------------------------------------------------
// Subsets: checking one set against another, member by member

export type NamedSet = { key: string; label: string; members: number[] };

const upTo30 = (test: (n: number) => boolean) => range(1, 30).filter(test);

export const SUBSET_PAIRS: Array<{ key: string; label: string; a: NamedSet; b: NamedSet }> = [
  {
    key: "six-two",
    label: "Multiples of 6, even numbers",
    a: { key: "six", label: "multiples of 6", members: upTo30((n) => n % 6 === 0) },
    b: { key: "even", label: "even numbers", members: upTo30((n) => n % 2 === 0) },
  },
  {
    key: "four-eight",
    label: "Multiples of 4, multiples of 8",
    a: { key: "four", label: "multiples of 4", members: upTo30((n) => n % 4 === 0) },
    b: { key: "eight", label: "multiples of 8", members: upTo30((n) => n % 8 === 0) },
  },
  {
    key: "primes-odd",
    label: "Primes, odd numbers",
    a: { key: "primes", label: "primes", members: upTo30(isPrime) },
    b: { key: "odd", label: "odd numbers", members: upTo30((n) => n % 2 === 1) },
  },
  {
    key: "twelve-eighteen",
    label: "Divisors of 12, divisors of 18",
    a: { key: "d12", label: "divisors of 12", members: upTo30((n) => 12 % n === 0) },
    b: { key: "d18", label: "divisors of 18", members: upTo30((n) => 18 % n === 0) },
  },
  {
    key: "twelve-thirty-six",
    label: "Divisors of 12, divisors of 36",
    a: { key: "d12", label: "divisors of 12", members: upTo30((n) => 12 % n === 0) },
    b: { key: "d36", label: "divisors of 36", members: upTo30((n) => 36 % n === 0) },
  },
  {
    key: "empty-primes",
    label: "Empty set, primes",
    a: { key: "empty", label: "empty set", members: [] },
    b: { key: "primes", label: "primes", members: upTo30(isPrime) },
  },
];

export type SubsetCheck = {
  verdict: "subset" | "not-subset" | "empty";
  /** The members of the first set checked, in order, up to and including the first missing one. */
  checked: Array<{ n: number; inside: boolean }>;
  /** The first member of the first set that is not in the second. */
  witness: number | null;
};

/** Goes through the members of a in order and stops at the first that is not in b. */
export function checkSubset(a: readonly number[], b: readonly number[]): SubsetCheck {
  if (a.length === 0) return { verdict: "empty", checked: [], witness: null };
  const checked: SubsetCheck["checked"] = [];
  for (const n of a) {
    const inside = b.includes(n);
    checked.push({ n, inside });
    if (!inside) return { verdict: "not-subset", checked, witness: n };
  }
  return { verdict: "subset", checked, witness: null };
}

// ---------------------------------------------------------------------------
// Set operations in the universe {1, ..., 12}

export const OP_UNIVERSE = range(1, 12);
export const OP_A: NamedSet = {
  key: "even",
  label: "even numbers",
  members: OP_UNIVERSE.filter((n) => n % 2 === 0),
};
export const OP_BS: NamedSet[] = [
  { key: "three", label: "Multiples of 3", members: OP_UNIVERSE.filter((n) => n % 3 === 0) },
  { key: "four", label: "Multiples of 4", members: OP_UNIVERSE.filter((n) => n % 4 === 0) },
  { key: "prime", label: "Primes", members: OP_UNIVERSE.filter(isPrime) },
];

export type Operation = {
  key: string;
  label: string;
  /** What a member of the result must be, in words. */
  says: string;
  test: (inA: boolean, inB: boolean) => boolean;
};

export const OPERATIONS: Operation[] = [
  { key: "union", label: "A ∪ B", says: "in A or in B", test: (a, b) => a || b },
  { key: "intersection", label: "A ∩ B", says: "in A and in B", test: (a, b) => a && b },
  { key: "a-minus-b", label: "A \\ B", says: "in A and not in B", test: (a, b) => a && !b },
  { key: "b-minus-a", label: "B \\ A", says: "in B and not in A", test: (a, b) => b && !a },
  { key: "complement", label: "Aᶜ", says: "not in A", test: (a) => !a },
  {
    key: "not-union",
    label: "(A ∪ B)ᶜ",
    says: "not in A ∪ B",
    test: (a, b) => !(a || b),
  },
  {
    key: "both-not",
    label: "Aᶜ ∩ Bᶜ",
    says: "not in A and not in B",
    test: (a, b) => !a && !b,
  },
];

/** The members of the universe that an operation keeps. */
export function operate(op: Operation, a: readonly number[], b: readonly number[]): number[] {
  return OP_UNIVERSE.filter((n) => op.test(a.includes(n), b.includes(n)));
}

/** Pairs of operations that always give the same set, and why. */
export const OP_TWINS: Record<string, { twin: string; law: string }> = {
  "not-union": { twin: "both-not", law: "De Morgan's law" },
  "both-not": { twin: "not-union", law: "De Morgan's law" },
};

// ---------------------------------------------------------------------------
// Venn diagrams: shading three circles

/** A region of the three-circle diagram, by which circles it is inside: A = 4, B = 2, C = 1. */
export type VennRegion = number;
export const VENN_REGIONS: VennRegion[] = [7, 6, 5, 3, 4, 2, 1, 0];

const SET_BIT = { A: 4, B: 2, C: 1 } as const;
export type SetName = keyof typeof SET_BIT;
export const SET_NAMES: SetName[] = ["A", "B", "C"];

export const inRegion = (r: VennRegion, s: SetName) => (r & SET_BIT[s]) !== 0;

/** "A and B, not C", "outside all three". */
export function vennRegionName(r: VennRegion): string {
  const ins = SET_NAMES.filter((s) => inRegion(r, s));
  const outs = SET_NAMES.filter((s) => !inRegion(r, s));
  if (ins.length === 0) return "outside all three";
  if (outs.length === 0) return "in all three";
  return `in ${listed(ins)} only`;
}

export type Shading = {
  key: string;
  label: string;
  test: (m: Record<SetName, boolean>) => boolean;
};

export const SHADINGS: Shading[] = [
  { key: "union", label: "A ∪ B", test: (m) => m.A || m.B },
  { key: "all-three", label: "A ∩ B ∩ C", test: (m) => m.A && m.B && m.C },
  { key: "union-minus", label: "(A ∪ B) \\ C", test: (m) => (m.A || m.B) && !m.C },
  { key: "over-union", label: "A ∩ (B ∪ C)", test: (m) => m.A && (m.B || m.C) },
  { key: "union-of", label: "(A ∩ B) ∪ (A ∩ C)", test: (m) => (m.A && m.B) || (m.A && m.C) },
  { key: "not-union", label: "(A ∪ B)ᶜ", test: (m) => !(m.A || m.B) },
  { key: "both-not", label: "Aᶜ ∩ Bᶜ", test: (m) => !m.A && !m.B },
  {
    key: "exactly-one",
    label: "In exactly one",
    test: (m) => Number(m.A) + Number(m.B) + Number(m.C) === 1,
  },
];

const membership = (r: VennRegion) =>
  Object.fromEntries(SET_NAMES.map((s) => [s, inRegion(r, s)])) as Record<SetName, boolean>;

/** The regions a formula shades, in the order VENN_REGIONS lists them. */
export function shade(s: Shading): VennRegion[] {
  return VENN_REGIONS.filter((r) => s.test(membership(r)));
}

/** Other formulas in the list that shade exactly the same regions. */
export function sameShading(s: Shading): Shading[] {
  const mine = shade(s).join();
  return SHADINGS.filter((t) => t.key !== s.key && shade(t).join() === mine);
}

// ---------------------------------------------------------------------------
// The power set: every subset, without the newest member and with it

export const LETTERS = ["a", "b", "c", "d"] as const;

/** Every subset of the first n letters, as sorted lists, in order of size then letters. */
export function subsetsOf(n: number): string[][] {
  const letters = LETTERS.slice(0, n);
  const all: string[][] = [];
  for (let mask = 0; mask < 1 << n; mask++)
    all.push(letters.filter((_, i) => (mask & (1 << i)) !== 0));
  return all.sort((x, y) => x.length - y.length || x.join().localeCompare(y.join()));
}

/** The subsets of the first n letters, split by whether they hold the nth. */
export function columns(n: number): {
  without: string[][];
  with: string[][];
  newest: string | null;
} {
  if (n === 0) return { without: [[]], with: [], newest: null };
  const newest = LETTERS[n - 1];
  const all = subsetsOf(n);
  return {
    newest,
    without: all.filter((s) => !s.includes(newest)),
    with: all.filter((s) => s.includes(newest)),
  };
}

// ---------------------------------------------------------------------------
// Cartesian products: pairs in a grid

export type PairCondition = {
  key: string;
  label: string;
  says: string;
  test: (a: number, b: number) => boolean;
};

export const PAIR_CONDITIONS: PairCondition[] = [
  { key: "all", label: "All pairs", says: "every pair", test: () => true },
  { key: "less", label: "a < b", says: "pairs with a < b", test: (a, b) => a < b },
  { key: "equal", label: "a = b", says: "pairs with a = b", test: (a, b) => a === b },
  { key: "sum", label: "a + b = 7", says: "pairs with a + b = 7", test: (a, b) => a + b === 7 },
  {
    key: "divides",
    label: "a divides b",
    says: "pairs where a divides b",
    test: (a, b) => b % a === 0,
  },
];

/** The pairs of {1..m} × {1..n} that meet a condition, row by row. */
export function pairs(m: number, n: number, c: PairCondition): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const a of range(1, m)) for (const b of range(1, n)) if (c.test(a, b)) out.push([a, b]);
  return out;
}

// ---------------------------------------------------------------------------
// Russell's paradox: the outsider list

export const CLUB = [1, 2, 3, 4] as const;

/** lists[i][j] is true when member j + 1 is on member i + 1's list. */
export type Lists = boolean[][];

export const START_LISTS: Lists = [
  [false, true, true, false],
  [false, true, false, false],
  [true, false, false, true],
  [true, true, false, true],
];

/** The members who are not on their own list. */
export function outsiders(lists: Lists): number[] {
  return CLUB.filter((m) => !lists[m - 1][m - 1]);
}

/** Whether the outsider list and member m's list disagree about m, as they always do. */
export function disagreesAt(lists: Lists, m: number): boolean {
  return outsiders(lists).includes(m) !== lists[m - 1][m - 1];
}

/** The members on one list, in order. */
export const listOf = (lists: Lists, m: number) => CLUB.filter((k) => lists[m - 1][k - 1]);
