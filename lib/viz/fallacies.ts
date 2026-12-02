/**
 * The rules behind the Foundations 3 fallacy visualisations: conditionals
 * whose converse may fail, either-or claims that may leave a case out, and a
 * correlation that a common cause explains away.
 */
import { isPrime, isSquare } from "./numbers";

export type Conditional = {
  key: string;
  label: string;
  /** "If n is …" */
  p: string;
  /** "… then n is …" */
  q: string;
  ifP: (n: number) => boolean;
  ifQ: (n: number) => boolean;
};

export const CONDITIONALS: Conditional[] = [
  {
    key: "six",
    label: "Multiple of 6",
    p: "a multiple of 6",
    q: "a multiple of 3",
    ifP: (n) => n % 6 === 0,
    ifQ: (n) => n % 3 === 0,
  },
  {
    key: "four",
    label: "Multiple of 4",
    p: "a multiple of 4",
    q: "even",
    ifP: (n) => n % 4 === 0,
    ifQ: (n) => n % 2 === 0,
  },
  {
    key: "ends",
    label: "Ends in 0",
    p: "a number ending in 0",
    q: "a multiple of 5",
    ifP: (n) => n % 10 === 0,
    ifQ: (n) => n % 5 === 0,
  },
  {
    key: "ten",
    label: "Multiple of 10",
    p: "a multiple of 10",
    q: "a number ending in 0",
    ifP: (n) => n % 10 === 0,
    ifQ: (n) => n % 10 === 0,
  },
];

export type Case = "both" | "q-only" | "p-only" | "neither";

export function sortCase(c: Conditional, n: number): Case {
  const p = c.ifP(n);
  const q = c.ifQ(n);
  return p && q ? "both" : q ? "q-only" : p ? "p-only" : "neither";
}

/** The numbers in 1 to `upTo` where the conclusion holds and the premise does not. */
export const converseFails = (c: Conditional, upTo: number) =>
  Array.from({ length: upTo }, (_, i) => i + 1).filter((n) => sortCase(c, n) === "q-only");

export type Dilemma = {
  key: string;
  label: string;
  claim: string;
  sides: [string, string];
  fits: (n: number) => boolean;
  /** Why no number ever falls through, when that is proved. */
  proof?: string;
};

const isComposite = (n: number) => n > 1 && !isPrime(n);

export const DILEMMAS: Dilemma[] = [
  {
    key: "parity",
    label: "Even or odd",
    claim: "Every whole number is even or odd.",
    sides: ["even", "odd"],
    fits: (n) => n % 2 === 0 || n % 2 === 1,
    proof: "Dividing by 2 leaves a remainder of 0 or 1, and nothing else.",
  },
  {
    key: "prime",
    label: "Prime or composite",
    claim: "Every whole number is prime or composite.",
    sides: ["prime", "composite"],
    fits: (n) => isPrime(n) || isComposite(n),
  },
  {
    key: "three",
    label: "Threes",
    claim: "Every whole number is a multiple of 3 or one more than a multiple of 3.",
    sides: ["a multiple of 3", "one more than a multiple of 3"],
    fits: (n) => n % 3 === 0 || n % 3 === 1,
  },
  {
    key: "square",
    label: "Squares",
    claim: "Every whole number is a square or one more than a square.",
    sides: ["a square", "one more than a square"],
    fits: (n) => isSquare(n) || (n >= 1 && isSquare(n - 1)),
  },
];

/** The whole numbers from 0 to `upTo` that fall between the two sides. */
export const fallThrough = (d: Dilemma, upTo: number) =>
  Array.from({ length: upTo + 1 }, (_, n) => n).filter((n) => !d.fits(n));

export type Day = { sales: number; rescues: number; hot: boolean };

/**
 * Twelve days at a seaside town. Hot days bring both more ice-cream sales and
 * more rescues, but among hot days alone, or cool days alone, sales and
 * rescues do not go together at all.
 */
export const DAYS: Day[] = [
  { sales: 70, rescues: 5, hot: true },
  { sales: 25, rescues: 0, hot: false },
  { sales: 77, rescues: 7, hot: true },
  { sales: 18, rescues: 2, hot: false },
  { sales: 83, rescues: 6, hot: true },
  { sales: 31, rescues: 1, hot: false },
  { sales: 87, rescues: 6, hot: true },
  { sales: 35, rescues: 1, hot: false },
  { sales: 93, rescues: 7, hot: true },
  { sales: 41, rescues: 0, hot: false },
  { sales: 100, rescues: 5, hot: true },
  { sales: 48, rescues: 2, hot: false },
];

/** How strongly two lists rise together, from −1 to 1; 0 when either never changes. */
export function correlation(xs: number[], ys: number[]): number {
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  xs.forEach((x, i) => {
    sxy += (x - mx) * (ys[i] - my);
    sxx += (x - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  });
  return sxx === 0 || syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
}

export const daysCorrelation = (days: Day[]) =>
  correlation(
    days.map((d) => d.sales),
    days.map((d) => d.rescues),
  );
