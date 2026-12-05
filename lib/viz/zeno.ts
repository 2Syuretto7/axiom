/**
 * Zeno's races, worked exactly. The runner covers half of what is left at
 * each stage; Achilles, ten times as fast as the tortoise, runs to where it
 * was at each stage. Every number is built from whole numbers, so nothing is
 * lost to floating point however many stages are taken.
 */

/** Groups the digits of a whole number in threes, as in 1,048,576. */
export function grouped(n: number): string {
  return n.toLocaleString("en-GB");
}

export type Halving = {
  stages: number;
  /** 2^stages: the denominator of both fractions. */
  whole: number;
  /** The numerator of the part covered, whole - 1 (0 at the start). */
  covered: number;
  /** The largest k with 1/whole below 10^-k: how many powers of ten the part left has passed. */
  below: number;
};

/** Where the runner is after a number of halving stages. */
export function halving(stages: number): Halving {
  const whole = 2 ** stages;
  let below = 0;
  while (10 ** (below + 1) < whole) below++;
  return { stages, whole, covered: whole - 1, below };
}

export type Chase = {
  stages: number;
  /** How far Achilles has run, in metres, written exactly. */
  run: string;
  /** How far ahead the tortoise still is, in metres, written exactly. */
  gap: string;
  /** Both as numbers, for drawing. */
  runMetres: number;
  gapMetres: number;
};

/** A head start of 100 m, and Achilles ten times as fast. */
export const HEAD_START = 100;

/** Writes m / 10^k as a decimal, with no trailing zeros after the point. */
function shifted(m: string, k: number): string {
  if (k <= 0) return m + "0".repeat(-k);
  const padded = m.padStart(k + 1, "0");
  const whole = padded.slice(0, padded.length - k);
  const part = padded.slice(padded.length - k).replace(/0+$/, "");
  return part ? `${whole}.${part}` : whole;
}

/**
 * After n stages Achilles has run 100 + 10 + ... + 100/10^(n-1) metres,
 * which is n ones read as a number of hundreds, tens, units and tenths, and
 * the tortoise is 100/10^n metres ahead.
 */
export function chase(stages: number): Chase {
  const run = stages === 0 ? "0" : shifted("1".repeat(stages), stages - 3);
  const gap = shifted("1", stages - 2);
  return { stages, run, gap, runMetres: Number(run), gapMetres: Number(gap) };
}
