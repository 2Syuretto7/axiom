/** Helpers shared by the C2.8 visualisations: a seeded random number generator, and the common distributions. */

/** A repeatable stream of uniform numbers in (0, 1) from a whole-number seed (mulberry32). */
export function rng(seed: number): () => number {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296;
  };
}

/** log Γ(x) for x > 0, by Lanczos's approximation. */
export function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  const g = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  const y = x - 1;
  let s = g[0];
  for (let i = 1; i < 9; i++) s += g[i] / (y + i);
  const t = y + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (y + 0.5) * Math.log(t) - t + Math.log(s);
}

/** The binomial coefficient C(n, k), as a real number; 0 outside 0 ≤ k ≤ n. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - Math.min(k, n - k) + i)) / i;
  return r;
}

export function binomialPmf(n: number, p: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function poissonPmf(l: number, k: number): number {
  return k < 0 ? 0 : l === 0 ? (k === 0 ? 1 : 0) : Math.exp(k * Math.log(l) - l - lgamma(k + 1));
}

/** The standard normal density. */
export function phi(z: number): number {
  return Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
}

/** The standard normal distribution function Φ, by a series near 0 and a continued fraction in the tails. */
export function Phi(z: number): number {
  if (z < 0) return 1 - Phi(-z);
  if (z < 3.5) {
    let term = z;
    let sum = z;
    for (let k = 1; k < 200 && term > 1e-17; k++) {
      term *= (z * z) / (2 * k + 1);
      sum += term;
    }
    return 0.5 + sum * phi(z);
  }
  let c = 0;
  for (let k = 60; k >= 1; k--) c = k / (z + c);
  return 1 - phi(z) / (z + c);
}

/** One draw from the standard normal, by the Box–Muller transformation. */
export function normalDraw(u: () => number): number {
  return Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
}

/** One draw from the exponential distribution with the given rate. */
export function expDraw(u: () => number, rate = 1): number {
  return -Math.log(u()) / rate;
}

/** One draw from the Poisson distribution, by counting exponential arrivals in [0, l]. */
export function poissonDraw(u: () => number, l: number): number {
  let k = 0;
  let t = expDraw(u);
  while (t < l) {
    k++;
    t += expDraw(u);
  }
  return k;
}
