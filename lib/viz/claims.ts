/**
 * Claims about every whole number from 1 upwards, for the counterexample
 * hunter. Each can be tested on one number at a time. Some fail early, one
 * fails surprisingly late, and one holds for every number tested, which
 * still does not prove it.
 */

export type Claim = {
  id: string;
  /** The claim in words, as the learner reads it. */
  text: string;
  holds: (n: number) => boolean;
  /** What the test of one number found, in a few words. */
  show: (n: number) => string;
};

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

function smallestFactor(n: number): number {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

/** Whether n is a sum of at most three square numbers (0 counts as a square). */
export function sumOfThreeSquares(n: number): boolean {
  for (let a = 0; a * a <= n; a++)
    for (let b = a; a * a + b * b <= n; b++) {
      const r = n - a * a - b * b;
      const c = Math.round(Math.sqrt(r));
      if (c * c === r && c >= b) return true;
    }
  return false;
}

const primeShow = (value: number) =>
  isPrime(value)
    ? `${value} is prime`
    : `${value} = ${smallestFactor(value)} × ${value / smallestFactor(value)}`;

export const CLAIMS: Claim[] = [
  {
    id: "odd-prime",
    text: "Every odd number greater than 1 is prime.",
    holds: (n) => n <= 1 || n % 2 === 0 || isPrime(n),
    show: (n) =>
      n <= 1 || n % 2 === 0 ? "not odd and greater than 1, so not tested" : primeShow(n),
  },
  {
    id: "euler",
    text: "n × n + n + 41 is prime, for every n.",
    holds: (n) => isPrime(n * n + n + 41),
    show: (n) => primeShow(n * n + n + 41),
  },
  {
    id: "three-squares",
    text: "Every number is a sum of at most three square numbers.",
    holds: sumOfThreeSquares,
    show: (n) =>
      sumOfThreeSquares(n) ? "a sum of at most three squares" : "not a sum of three squares",
  },
  {
    id: "n-squared-plus-n",
    text: "n × n + n is even, for every n.",
    holds: (n) => (n * n + n) % 2 === 0,
    show: (n) => `${n * n + n} is ${(n * n + n) % 2 === 0 ? "even" : "odd"}`,
  },
];

/** The first number from 1 to `upTo` that the claim fails for, or null. */
export function firstCounterexample(claim: Claim, upTo = 100): number | null {
  for (let n = 1; n <= upTo; n++) if (!claim.holds(n)) return n;
  return null;
}
