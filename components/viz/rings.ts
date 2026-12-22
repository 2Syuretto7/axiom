/** Small finite rings with 1 for the visualisations of units 13 to 15: element 0 is zero. */
export type Ring = { label: string; n: number; one: number; names: string[]; add: number[][]; mul: number[][] };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
function build(label: string, names: string[], one: number, add: (a: number, b: number) => number, mul: (a: number, b: number) => number): Ring {
  const r = range(names.length);
  return { label, n: names.length, one, names, add: r.map((a) => r.map((b) => add(a, b))), mul: r.map((a) => r.map((b) => mul(a, b))) };
}
const zn = (n: number) => build(`ℤ/${n}`, range(n).map(String), 1, (a, b) => (a + b) % n, (a, b) => (a * b) % n);
const times = (R: Ring, S: Ring, label: string): Ring => {
  const at = (r: number, s: number) => r * S.n + s;
  return build(label, range(R.n * S.n).map((i) => `(${R.names[Math.floor(i / S.n)]},${S.names[i % S.n]})`), at(R.one, S.one), (a, b) => at(R.add[Math.floor(a / S.n)][Math.floor(b / S.n)], S.add[a % S.n][b % S.n]), (a, b) => at(R.mul[Math.floor(a / S.n)][Math.floor(b / S.n)], S.mul[a % S.n][b % S.n]));
};
/** 𝔽ₚ[t]/(t² − ut − v), with a + bt numbered a + pb. */
const quad = (p: number, u: number, v: number, t: string, label: string) => {
  const name = (i: number) => {
    const [a, b] = [i % p, Math.floor(i / p)];
    const s = b === 0 ? "" : b === 1 ? t : `${b}${t}`;
    return a && s ? `${a}+${s}` : s || String(a);
  };
  return build(label, range(p * p).map(name), 1, (x, y) => ((x + y) % p) % p + p * ((Math.floor(x / p) + Math.floor(y / p)) % p), (x, y) => {
    const [a, b, c, d] = [x % p, Math.floor(x / p), y % p, Math.floor(y / p)];
    return ((a * c + b * d * v) % p) + p * ((a * d + b * c + b * d * u) % p);
  });
};
const MAKE = {
  z5: () => zn(5),
  z6: () => zn(6),
  z7: () => zn(7),
  z8: () => zn(8),
  z9: () => zn(9),
  z12: () => zn(12),
  z2z2: () => times(zn(2), zn(2), "ℤ/2 × ℤ/2"),
  z2z4: () => times(zn(2), zn(4), "ℤ/2 × ℤ/4"),
  f4: () => quad(2, 1, 1, "ω", "𝔽₄"),
  dual: () => quad(2, 0, 0, "ε", "𝔽₂[ε], ε² = 0"),
  f9: () => quad(3, 0, 2, "i", "𝔽₃[i]"),
};
export type RingKey = keyof typeof MAKE;
const made = new Map<string, Ring>();
export function ring(key: RingKey): Ring {
  if (!made.has(key)) made.set(key, MAKE[key]());
  return made.get(key)!;
}
export const units = (R: Ring) => range(R.n).filter((a) => R.mul[a].includes(R.one));
export const zeroDivisors = (R: Ring) => range(R.n).filter((a) => a && R.mul[a].some((x, b) => b && x === 0));
export const idempotents = (R: Ring) => range(R.n).filter((a) => R.mul[a][a] === a);
export const nilpotents = (R: Ring) =>
  range(R.n).filter((a) => {
    let x = a;
    for (let i = 0; i < R.n; i++) x = R.mul[x][a];
    return x === 0;
  });
export function characteristic(R: Ring): number {
  let [c, x] = [1, R.one];
  while (x) {
    x = R.add[x][R.one];
    c++;
  }
  return c;
}
