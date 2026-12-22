/** a + b√D for D < 0, as pairs. */
export type Z2 = [number, number];
export const norm = ([a, b]: Z2, D: number) => a * a - D * b * b;
export const times = ([a, b]: Z2, [c, d]: Z2, D: number): Z2 => [a * c + D * b * d, a * d + b * c];
/** x/y when it lies in ℤ[√D], otherwise null. */
export function over(x: Z2, y: Z2, D: number): Z2 | null {
  const N = norm(y, D);
  const [p, q] = times(x, [y[0], -y[1]], D);
  return p % N === 0 && q % N === 0 ? [p / N + 0, q / N + 0] : null;
}
/** One element from each class of associates with norm m: the first in a fixed order. */
export function ofNorm(m: number, D: number): Z2[] {
  const out: Z2[] = [];
  for (let b = 0; -D * b * b <= m; b++) {
    const a = Math.round(Math.sqrt(m + D * b * b));
    if (a * a - D * b * b !== m) continue;
    const both: Z2[] = b && a ? [[a, b], [a, -b]] : [[a, b]];
    for (const x of both) if (!out.some((y) => over(x, y, D) !== null)) out.push(x);
  }
  return out;
}
export const irreducible = (x: Z2, D: number): boolean => {
  const N = norm(x, D);
  if (N <= 1) return false;
  for (let m = 2; m * m <= N; m++) if (N % m === 0 && ofNorm(m, D).some((y) => over(x, y, D))) return false;
  return true;
};
/** Every factorisation of x into irreducibles, up to order and units. */
export function factorisations(x: Z2, D: number): Z2[][] {
  const N = norm(x, D);
  if (N === 1) return [[]];
  const all: Z2[] = [];
  for (let m = 2; m <= N; m++) if (N % m === 0) all.push(...ofNorm(m, D).filter((y) => irreducible(y, D)));
  const go = (r: Z2, from: number): Z2[][] =>
    norm(r, D) === 1
      ? [[]]
      : all.flatMap((y, i) => {
          const q = i >= from ? over(r, y, D) : null;
          return q ? go(q, i).map((f) => [y, ...f]) : [];
        });
  return go(x, 0);
}
export function show([a, b]: Z2, root: string): string {
  const t = b === 0 ? "" : `${Math.abs(b) === 1 ? "" : Math.abs(b)}${root}`;
  const sign = (n: number) => (n < 0 ? "−" : "");
  return !t ? `${sign(a)}${Math.abs(a)}` : a === 0 ? `${sign(b)}${t}` : `${sign(a)}${Math.abs(a)} ${b < 0 ? "−" : "+"} ${t}`;
}
export const signed = (n: number) => String(n).replace("-", "−");
