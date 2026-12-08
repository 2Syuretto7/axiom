/**
 * The rules behind Foundations 10's figures on size: the divisors of
 * 2^a × 3^b as a grid, listing pairs and fractions by diagonals, the
 * diagonal sequence of a list of sequences of 0s and 1s, and the diagonal
 * decimal of a list of decimals. Kept apart from the drawing so the tests
 * can check each rule against brute force.
 */

export const range = (a: number, b: number) =>
  Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

export const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// ---------------------------------------------------------------------------
// Finite sets: the divisors of 2^a × 3^b, one to each cell of a grid

export const MAX_TWOS = 4;
export const MAX_THREES = 3;

/** The divisor 2^i × 3^j in row i and column j, for i up to a and j up to b. */
export function divisorGrid(a: number, b: number): number[][] {
  return range(0, a).map((i) => range(0, b).map((j) => 2 ** i * 3 ** j));
}

/** The divisors of n, found by trying every number from 1 to n. */
export function divisorsByTrial(n: number): number[] {
  return range(1, n).filter((d) => n % d === 0);
}

/** The row and column of a divisor of 2^a × 3^b: how many 2s and how many 3s it has. */
export function cellOf(d: number): [number, number] {
  let i = 0;
  let j = 0;
  while (d % 2 === 0) {
    d /= 2;
    i++;
  }
  while (d % 3 === 0) {
    d /= 3;
    j++;
  }
  return [i, j];
}

// ---------------------------------------------------------------------------
// Countable sets: pairs and fractions listed by diagonals

export type Listed = { row: number; col: number; position: number };

/** The size of the grid drawn: rows and columns 0 to 5 for pairs, 1 to 6 for fractions. */
export const GRID = 6;

/**
 * The pairs (a, b) of natural numbers in the order of the diagonals: those
 * with a + b = 0, then 1, then 2, and so on, each diagonal in order of a.
 */
export function diagonalPairs(count: number): Listed[] {
  const out: Listed[] = [];
  for (let s = 0; out.length < count; s++) {
    for (let a = 0; a <= s && out.length < count; a++) {
      out.push({ row: a, col: s - a, position: out.length + 1 });
    }
  }
  return out;
}

/** The position of (a, b) in that list, counting (0, 0) as 1. */
export const pairPosition = (a: number, b: number) => ((a + b) * (a + b + 1)) / 2 + a + 1;

/**
 * The positive fractions p/q in the order of the diagonals p + q = 2, 3, 4,
 * and so on, each in order of p, skipping any not in lowest terms.
 */
export function diagonalFractions(count: number): Listed[] {
  const out: Listed[] = [];
  for (let s = 2; out.length < count; s++) {
    for (let p = 1; p < s && out.length < count; p++) {
      if (gcd(p, s - p) === 1) out.push({ row: p, col: s - p, position: out.length + 1 });
    }
  }
  return out;
}

/** How many entries fit in the grid drawn: every pair, or every fraction in lowest terms, with both parts at most 6 and on a diagonal that fits whole. */
export const LISTABLE = {
  pairs: (GRID * (GRID + 1)) / 2,
  fractions: diagonalFractions(64).filter((f) => f.row + f.col <= GRID + 1).length,
};

// ---------------------------------------------------------------------------
// Cantor's diagonal argument: sequences of 0s and 1s

/** A list of sequences: the digit at place k of sequence n, both from 1. */
export type SequenceList = (n: number, k: number) => number;

export const PLACES = 8;

export const isPrime = (n: number) =>
  n > 1 && range(2, Math.floor(Math.sqrt(n))).every((d) => n % d !== 0);

export const SEQUENCE_LISTS: Array<{ key: string; label: string; list: SequenceList }> = [
  { key: "divides", label: "n divides k", list: (n, k) => (k % n === 0 ? 1 : 0) },
  { key: "prime", label: "n + k prime", list: (n, k) => (isPrime(n + k) ? 1 : 0) },
  { key: "odd", label: "n + k odd", list: (n, k) => (n + k) % 2 },
];

/** The diagonal sequence: at place n, the opposite of the digit at place n of sequence n. */
export const diagonalOf =
  (list: SequenceList) =>
  (k: number): number =>
    1 - list(k, k);

/** The list with its diagonal sequence put first and every other sequence moved down one. */
export function withDiagonalFirst(list: SequenceList): SequenceList {
  const d = diagonalOf(list);
  return (n, k) => (n === 1 ? d(k) : list(n - 1, k));
}

/** The first `places` digits of sequence n. */
export const digitsOf = (list: SequenceList, n: number, places = PLACES) =>
  range(1, places).map((k) => list(n, k));

// ---------------------------------------------------------------------------
// The real numbers: the diagonal decimal of a list of decimals

export const DIGITS = 6;

/** Six decimals between 0 and 1, by their first six digits after the point. */
export const DECIMAL_LISTS: Array<{
  key: string;
  label: string;
  names: string[];
  digits: number[][];
}> = [
  {
    key: "fractions",
    label: "Fractions",
    names: ["1/7", "1/4", "2/3", "5/9", "1/2", "1/6"],
    digits: ["142857", "250000", "666666", "555555", "500000", "166666"].map(toDigits),
  },
  {
    key: "roots",
    label: "Square roots",
    names: ["√2 − 1", "√3 − 1", "√5 − 2", "√6 − 2", "√7 − 2", "√8 − 2"],
    digits: ["414213", "732050", "236067", "449489", "645751", "828427"].map(toDigits),
  },
  {
    key: "fives",
    label: "All fives",
    names: ["5/9", "5/9", "5/9", "5/9", "5/9", "5/9"],
    digits: Array.from({ length: DIGITS }, () => toDigits("555555")),
  },
];

function toDigits(s: string): number[] {
  return s.split("").map(Number);
}

/** The digit of y at place n: 5, unless the digit of x_n at place n is 5, when it is 4. */
export const yDigit = (diagonal: number) => (diagonal === 5 ? 4 : 5);

/** The first digits of y from a list of decimals, one place per decimal. */
export function diagonalDecimal(digits: readonly number[][]): number[] {
  return digits.map((row, n) => yDigit(row[n]));
}
