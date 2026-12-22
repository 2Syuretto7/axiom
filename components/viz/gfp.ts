/** Polynomials over F_p for the C3.1 visualisations, stored from the constant term up with entries in 0..p−1. The zero polynomial is []. */
import { sup } from "./poly";

export type P = number[];

export const mod = (a: number, p: number) => ((a % p) + p) % p;

export const trim = (f: P): P => {
  const g = [...f];
  while (g.length && g[g.length - 1] === 0) g.pop();
  return g;
};
export const red = (f: number[], p: number): P => trim(f.map((a) => mod(a, p)));
export const deg = (f: P) => f.length - 1;
export const add = (f: P, g: P, p: number): P => red(Array.from({ length: Math.max(f.length, g.length) }, (_, i) => (f[i] ?? 0) + (g[i] ?? 0)), p);
export const sub = (f: P, g: P, p: number): P => red(Array.from({ length: Math.max(f.length, g.length) }, (_, i) => (f[i] ?? 0) - (g[i] ?? 0)), p);
export const mul = (f: P, g: P, p: number): P => {
  if (!f.length || !g.length) return [];
  const out = Array(f.length + g.length - 1).fill(0);
  f.forEach((a, i) => g.forEach((b, j) => (out[i + j] = (out[i + j] + a * b) % p)));
  return trim(out);
};
export const inv = (a: number, p: number): number => {
  let r = 1;
  let b = mod(a, p);
  for (let e = p - 2; e > 0; e >>= 1) {
    if (e & 1) r = (r * b) % p;
    b = (b * b) % p;
  }
  return r;
};
export const divmod = (f: P, g: P, p: number): [P, P] => {
  let r = [...f];
  const q: P = Array(Math.max(0, f.length - g.length + 1)).fill(0);
  const c = inv(g[g.length - 1], p);
  while (r.length >= g.length) {
    const k = r.length - g.length;
    const t = (r[r.length - 1] * c) % p;
    q[k] = t;
    r = trim(r.map((a, i) => (i >= k ? mod(a - t * g[i - k], p) : a)));
  }
  return [trim(q), r];
};
export const rem = (f: P, g: P, p: number) => divmod(f, g, p)[1];
export const monic = (f: P, p: number): P => (f.length ? f.map((a) => (a * inv(f[f.length - 1], p)) % p) : []);
export const gcdP = (f: P, g: P, p: number): P => {
  let [a, b] = [f, g];
  while (b.length) [a, b] = [b, rem(a, b, p)];
  return monic(a, p);
};
export const deriv = (f: P, p: number): P => red(f.slice(1).map((a, i) => a * (i + 1)), p);
export const powmod = (f: P, e: number, m: P, p: number): P => {
  let r: P = rem([1], m, p);
  let b = rem(f, m, p);
  for (let k = e; k > 0; k = Math.floor(k / 2)) {
    if (k % 2) r = rem(mul(r, b, p), m, p);
    b = rem(mul(b, b, p), m, p);
  }
  return r;
};

/** Degrees of the irreducible factors of a squarefree polynomial, by distinct-degree factorisation. */
export function factorDegrees(f: P, p: number): number[] {
  const out: number[] = [];
  let g = monic(f, p);
  let h: P = [0, 1];
  for (let d = 1; deg(g) >= 2 * d; d++) {
    h = powmod(h, p, g, p);
    const w = gcdP(g, sub(h, [0, 1], p), p);
    for (let k = 0; k < deg(w) / d; k++) out.push(d);
    if (deg(w) > 0) {
      g = divmod(g, w, p)[0];
      h = rem(h, g, p);
    }
  }
  if (deg(g) > 0) out.push(deg(g));
  return out.sort((a, b) => a - b);
}

/** Factorisation into monic irreducibles by trial division, for small p and small degree. */
export function factorSmall(f: P, p: number): { f: P; e: number }[] {
  const out: { f: P; e: number }[] = [];
  let g = monic(f, p);
  for (let d = 1; deg(g) >= 2 * d; d++) {
    for (let n = 0; n < p ** d && deg(g) >= 2 * d; n++) {
      const h = [...Array.from({ length: d }, (_, i) => Math.floor(n / p ** i) % p), 1];
      let e = 0;
      for (;;) {
        const [q, r] = divmod(g, h, p);
        if (r.length) break;
        g = q;
        e++;
      }
      if (e) out.push({ f: h, e });
    }
  }
  if (deg(g) > 0) {
    const same = out.find((x) => x.f.join() === g.join());
    if (same) same.e++;
    else out.push({ f: g, e: 1 });
  }
  return out;
}

export function show(f: P, v = "x"): string {
  if (!f.length) return "0";
  return f
    .map((a, k) => (a === 0 ? "" : k === 0 ? String(a) : `${a === 1 ? "" : a}${v}${k > 1 ? sup(k) : ""}`))
    .filter(Boolean)
    .reverse()
    .join(" + ");
}
export const showFactors = (fs: { f: P; e: number }[], v = "x") =>
  fs.map((x) => (fs.length === 1 && x.e === 1 ? show(x.f, v) : `${x.f.length === 2 && x.f[0] === 0 ? v : `(${show(x.f, v)})`}${x.e > 1 ? sup(x.e) : ""}`)).join("");

export const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
