/**
 * The rules behind Foundations 9's figures on relations: a relation drawn as
 * a grid and turned round, the three properties checked with a
 * counterexample for each failure, equivalence classes, partitions, residue
 * classes and Hasse diagrams. Each is pure, so the unit tests check it
 * against brute force (tests/unit/viz-rules-9.test.ts).
 */
import { range } from "./sets";

export type Pair = readonly [number, number];
/** A relation on 1 to n, as a grid: grid[a - 1][b - 1] is whether a R b. */
export type Grid = boolean[][];

export const gridOf = (n: number, holds: (a: number, b: number) => boolean): Grid =>
  range(1, n).map((a) => range(1, n).map((b) => holds(a, b)));

export const pairsOf = (g: Grid): Pair[] =>
  g.flatMap((row, i) => row.flatMap((on, j) => (on ? [[i + 1, j + 1] as const] : [])));

/** The converse: every pair turned round, the grid reflected in its diagonal. */
export const converse = (g: Grid): Grid => g.map((row, i) => row.map((_, j) => g[j][i]));

export const showPairs = (ps: readonly Pair[]) =>
  ps.length === 0 ? "∅" : `{${ps.map(([a, b]) => `(${a}, ${b})`).join(", ")}}`;

// ---------------------------------------------------------------------------
// A relation as a grid

export const GRID_SIZE = 4;

export const GRID_PRESETS = [
  { key: "divides", label: "a divides b", holds: (a: number, b: number) => b % a === 0 },
  { key: "less", label: "a < b", holds: (a: number, b: number) => a < b },
  { key: "equal", label: "a = b", holds: (a: number, b: number) => a === b },
  { key: "empty", label: "Empty", holds: () => false },
] as const;

// ---------------------------------------------------------------------------
// The three properties

export type Relation = { key: string; label: string; holds: (a: number, b: number) => boolean };

export const PROPERTY_SET = range(1, 5);

export const PROPERTY_RELATIONS: Relation[] = [
  { key: "equal", label: "a = b", holds: (a, b) => a === b },
  { key: "at-most", label: "a ≤ b", holds: (a, b) => a <= b },
  { key: "less", label: "a < b", holds: (a, b) => a < b },
  { key: "divides", label: "a divides b", holds: (a, b) => b % a === 0 },
  { key: "parity", label: "Same parity", holds: (a, b) => (a - b) % 2 === 0 },
  { key: "near", label: "Differ by at most 1", holds: (a, b) => Math.abs(a - b) <= 1 },
  { key: "unequal", label: "a ≠ b", holds: (a, b) => a !== b },
];

export type Verdicts = {
  reflexive: { holds: boolean; witness?: number };
  symmetric: { holds: boolean; witness?: Pair };
  transitive: { holds: boolean; witness?: readonly [number, number, number] };
};

/** Each property, with the first counterexample found when it fails. */
export function properties(set: readonly number[], holds: Relation["holds"]): Verdicts {
  const notReflexive = set.find((a) => !holds(a, a));
  let notSymmetric: Pair | undefined;
  let notTransitive: readonly [number, number, number] | undefined;
  for (const a of set)
    for (const b of set) {
      if (!notSymmetric && holds(a, b) && !holds(b, a)) notSymmetric = [a, b];
      for (const c of set)
        if (!notTransitive && holds(a, b) && holds(b, c) && !holds(a, c)) notTransitive = [a, b, c];
    }
  return {
    reflexive: { holds: notReflexive === undefined, witness: notReflexive },
    symmetric: { holds: notSymmetric === undefined, witness: notSymmetric },
    transitive: { holds: notTransitive === undefined, witness: notTransitive },
  };
}

// ---------------------------------------------------------------------------
// Equivalence classes

export const CLASS_SET = range(1, 12);

const LETTERS_IN = [3, 3, 5, 4, 4, 3, 5, 5, 4, 3, 6, 6]; // one, two, ..., twelve

export const CLASS_RELATIONS: Array<Relation & { says: string }> = [
  {
    key: "parity",
    label: "Same parity",
    says: "has the same parity as",
    holds: (a, b) => (a - b) % 2 === 0,
  },
  {
    key: "three",
    label: "Same remainder by 3",
    says: "leaves the same remainder on division by 3 as",
    holds: (a, b) => (a - b) % 3 === 0,
  },
  {
    key: "digits",
    label: "Same number of digits",
    says: "has the same number of digits as",
    holds: (a, b) => String(a).length === String(b).length,
  },
  {
    key: "letters",
    label: "Same length of name",
    says: "has as many letters in its English name as",
    holds: (a, b) => LETTERS_IN[a - 1] === LETTERS_IN[b - 1],
  },
  {
    key: "near",
    label: "Differ by at most 1",
    says: "differs by at most 1 from",
    holds: (a, b) => Math.abs(a - b) <= 1,
  },
];

/** The members related to a: its class, when the relation is an equivalence. */
export const classOf = (set: readonly number[], holds: Relation["holds"], a: number) =>
  set.filter((x) => holds(x, a));

/** The different sets [a] for a in the set, in order of their least member. */
export function classesOf(set: readonly number[], holds: Relation["holds"]): number[][] {
  const seen = new Map<string, number[]>();
  for (const a of set) {
    const c = classOf(set, holds, a);
    seen.set(c.join(","), c);
  }
  return [...seen.values()].sort((x, y) => x[0] - y[0]);
}

/** Two of the sets [a] that share a member without being equal, if there are any. */
export function overlapping(set: readonly number[], holds: Relation["holds"]) {
  const cs = classesOf(set, holds);
  for (const x of cs)
    for (const y of cs) if (x !== y && x.some((m) => y.includes(m))) return [x, y] as const;
  return null;
}

// ---------------------------------------------------------------------------
// Partitions

export const PART_SET = range(1, 8);

export type Candidate = { key: string; label: string; blocks: number[][] };

export const CANDIDATES: Candidate[] = [
  {
    key: "three",
    label: "By remainder on division by 3",
    blocks: [
      [3, 6],
      [1, 4, 7],
      [2, 5, 8],
    ],
  },
  {
    key: "parity",
    label: "Odd and even",
    blocks: [
      [1, 3, 5, 7],
      [2, 4, 6, 8],
    ],
  },
  {
    key: "small-large",
    label: "Up to 4, and from 4",
    blocks: [
      [1, 2, 3, 4],
      [4, 5, 6, 7, 8],
    ],
  },
  {
    key: "primes-squares",
    label: "Primes and squares",
    blocks: [
      [2, 3, 5, 7],
      [1, 4],
    ],
  },
  { key: "with-empty", label: "Everything, and nothing", blocks: [range(1, 8), []] },
  { key: "singletons", label: "Each alone", blocks: range(1, 8).map((n) => [n]) },
];

export type PartitionVerdict = "partition" | "overlap" | "missing" | "empty-block";

/** How many blocks each member is in. */
export const coverCount = (set: readonly number[], blocks: number[][]) =>
  set.map((m) => blocks.filter((b) => b.includes(m)).length);

export function checkPartition(set: readonly number[], blocks: number[][]): PartitionVerdict {
  if (blocks.some((b) => b.length === 0)) return "empty-block";
  const counts = coverCount(set, blocks);
  if (counts.some((c) => c > 1)) return "overlap";
  if (counts.some((c) => c === 0)) return "missing";
  return "partition";
}

/** The pairs in "is in the same block as": a block of k members gives k × k pairs. */
export const sameBlockPairs = (blocks: number[][]) =>
  blocks.reduce((s, b) => s + b.length * b.length, 0);

// ---------------------------------------------------------------------------
// Residue classes

export const RESIDUE_RANGE = range(-10, 20);

/** The remainder of a on division by n, from 0 to n - 1, negatives included. */
export const remainder = (a: number, n: number) => ((a % n) + n) % n;

/** The integers from -10 to 20 in rows, one for each remainder. */
export const residueRows = (n: number) =>
  range(0, n - 1).map((r) => RESIDUE_RANGE.filter((a) => remainder(a, n) === r));

// ---------------------------------------------------------------------------
// Hasse diagrams

export type Order = {
  key: string;
  label: string;
  members: string[];
  /** Whether the first comes before the second, or is the same. */
  before: (x: string, y: string) => boolean;
  /** Height in the diagram. */
  rank: (x: string) => number;
};

const divisors = (n: number) => range(1, n).filter((d) => n % d === 0);
const primeFactors = (n: number): number => {
  let count = 0;
  for (let p = 2; n > 1; p++)
    while (n % p === 0) {
      n /= p;
      count++;
    }
  return count;
};

const byDivides = (n: number): Order => ({
  key: `divides-${n}`,
  label: `Divisors of ${n}, by divides`,
  members: divisors(n).map(String),
  before: (x, y) => Number(y) % Number(x) === 0,
  rank: (x) => primeFactors(Number(x)),
});

const SUBSETS_ABC = ["∅", "{a}", "{b}", "{c}", "{a, b}", "{a, c}", "{b, c}", "{a, b, c}"];
const lettersIn = (x: string) => x.replace(/[^abc]/g, "").split("");

export const ORDERS: Order[] = [
  byDivides(12),
  byDivides(30),
  {
    key: "subsets",
    label: "Subsets of {a, b, c}, by ⊆",
    members: SUBSETS_ABC,
    before: (x, y) => lettersIn(x).every((l) => lettersIn(y).includes(l)),
    rank: (x) => lettersIn(x).length,
  },
  {
    key: "at-most-12",
    label: "Divisors of 12, by ≤",
    members: divisors(12).map(String),
    before: (x, y) => Number(x) <= Number(y),
    rank: (x) => divisors(12).indexOf(Number(x)),
  },
];

/** The lines of the Hasse diagram: x below y with nothing in between. */
export function covers(o: Order): Array<readonly [string, string]> {
  const below = (x: string, y: string) => x !== y && o.before(x, y);
  return o.members.flatMap((x) =>
    o.members
      .filter((y) => below(x, y) && !o.members.some((z) => below(x, z) && below(z, y)))
      .map((y) => [x, y] as const),
  );
}

/** The pairs of different members, neither before the other. */
export function incomparable(o: Order): Array<readonly [string, string]> {
  return o.members.flatMap((x, i) =>
    o.members
      .slice(i + 1)
      .filter((y) => !o.before(x, y) && !o.before(y, x))
      .map((y) => [x, y] as const),
  );
}

export const minimal = (o: Order) =>
  o.members.filter((x) => !o.members.some((y) => y !== x && o.before(y, x)));
export const maximal = (o: Order) =>
  o.members.filter((x) => !o.members.some((y) => y !== x && o.before(x, y)));
