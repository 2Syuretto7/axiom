/** Small complex arithmetic for the unit 9 visualisations. */
export type C = { re: number; im: number };

export const c = (re: number, im = 0): C => ({ re, im });
export const add = (p: C, q: C): C => c(p.re + q.re, p.im + q.im);
export const sub = (p: C, q: C): C => c(p.re - q.re, p.im - q.im);
export const mul = (p: C, q: C): C =>
  c(p.re * q.re - p.im * q.im, p.re * q.im + p.im * q.re);
export const conj = (p: C): C => c(p.re, -p.im);
export const abs = (p: C): number => Math.hypot(p.re, p.im);
export const scale = (p: C, t: number): C => c(p.re * t, p.im * t);
export const div = (p: C, q: C): C => {
  const d = q.re * q.re + q.im * q.im;
  return c((p.re * q.re + p.im * q.im) / d, (p.im * q.re - p.re * q.im) / d);
};
export const csqrt = (p: C): C => {
  const r = abs(p);
  const re = Math.sqrt(Math.max(0, (r + p.re) / 2));
  const im = Math.sqrt(Math.max(0, (r - p.re) / 2));
  return c(re, p.im < 0 ? -im : im);
};
export const expi = (theta: number): C => c(Math.cos(theta), Math.sin(theta));

/** x^H y for complex vectors. */
export const dotH = (x: C[], y: C[]): C =>
  x.reduce((s, xi, i) => add(s, mul(conj(xi), y[i])), c(0));

/** Write a complex number for a reader: 3, −2i, 1.5 − 0.5i. */
export function cfmt(p: C, places = 3): string {
  const r = (n: number) => Math.round(n * 10 ** places) / 10 ** places;
  const a = r(p.re);
  const b = r(p.im);
  const num = (n: number) => String(Math.abs(n));
  if (b === 0) return (a < 0 ? "−" : "") + num(a);
  const ib = (Math.abs(b) === 1 ? "" : num(b)) + "i";
  if (a === 0) return (b < 0 ? "−" : "") + ib;
  return `${a < 0 ? "−" : ""}${num(a)} ${b < 0 ? "−" : "+"} ${ib}`;
}

/** Eigenvalues of the 2 by 2 complex matrix [a b; e d]. */
export function eig2(a: C, b: C, e: C, d: C): [C, C] {
  const half = scale(add(a, d), 0.5);
  const diff = scale(sub(a, d), 0.5);
  const root = csqrt(add(mul(diff, diff), mul(b, e)));
  return [add(half, root), sub(half, root)];
}

/** A unit eigenvector of [a b; e d] for the eigenvalue l. */
export function evec2(a: C, b: C, e: C, d: C, l: C): [C, C] {
  let v: [C, C] = [b, sub(l, a)];
  if (abs(v[0]) + abs(v[1]) < 1e-9) v = [sub(l, d), e];
  if (abs(v[0]) + abs(v[1]) < 1e-9) v = [c(1), c(0)];
  const n = Math.hypot(abs(v[0]), abs(v[1]));
  return [scale(v[0], 1 / n), scale(v[1], 1 / n)];
}
