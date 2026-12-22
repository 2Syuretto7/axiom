import { type C, by, c, exp, inv, log, minus, over, plus, sin, times } from "./complex";

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];

/** The gamma function of a complex variable: Lanczos's approximation, with the reflection formula on the left. */
export function gammaC(s: C): C {
  if (s.x < 0.5) return over(c(Math.PI), times(sin(by(s, Math.PI)), gammaC(minus(c(1), s))));
  const z = c(s.x - 1, s.y);
  let a = c(LANCZOS[0]);
  for (let i = 1; i < LANCZOS.length; i++) a = plus(a, over(c(LANCZOS[i]), c(z.x + i, z.y)));
  const t = c(z.x + 7.5, z.y);
  return times(by(exp(minus(times(c(z.x + 0.5, z.y), log(t)), t)), Math.sqrt(2 * Math.PI)), a);
}

/** b^(−s) for a positive base b. */
export const npow = (b: number, s: C): C => {
  const l = Math.log(b);
  const r = Math.exp(-s.x * l);
  return c(r * Math.cos(s.y * l), -r * Math.sin(s.y * l));
};

/** B_2k/(2k)! for k = 1, 2, … */
const BERNOULLI = [1 / 12, -1 / 720, 1 / 30240, -1 / 1209600, 1 / 47900160, -691 / 1307674368000];

/** Riemann's zeta function by Euler–Maclaurin summation, for Re s > −10. */
export function zetaC(s: C): C {
  const n = 8 + Math.ceil(Math.abs(s.y) / 2);
  let z = c(0);
  for (let m = 1; m < n; m++) z = plus(z, npow(m, s));
  const last = npow(n, s);
  z = plus(plus(z, over(by(last, n), c(s.x - 1, s.y))), by(last, 0.5));
  let term = by(times(s, last), 1 / n);
  BERNOULLI.forEach((b, k) => {
    z = plus(z, by(term, b));
    term = by(times(term, times(c(s.x + 2 * k + 1, s.y), c(s.x + 2 * k + 2, s.y))), 1 / (n * n));
  });
  return z;
}

/** π^(−s/2) Γ(s/2) ζ(s), the symmetric form of zeta. */
export const xiC = (s: C): C => times(times(npow(Math.PI, by(s, 0.5)), gammaC(by(s, 0.5))), zetaC(s));

/** 1/Γ, also at the poles of Γ. */
export const recipGamma = (s: C): C => (s.y === 0 && s.x <= 0 && Number.isInteger(s.x) ? c(0) : inv(gammaC(s)));

/** Heights of the first zeros of zeta on the line Re s = 1/2. */
export const ZEROS = [14.134725, 21.02204, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832, 52.970321, 56.446248, 59.347044, 60.831779, 65.112544, 67.079811, 69.546402, 72.067158, 75.704691, 77.14484, 79.337375, 82.910381, 84.735493, 87.425275, 88.809111, 92.491899, 94.651344, 95.870634, 98.831194, 101.317851];

/** The primes up to n. */
export function primesTo(n: number): number[] {
  const out: number[] = [];
  for (let k = 2; k <= n; k++) if (out.every((p) => p * p > k || k % p !== 0)) out.push(k);
  return out;
}
