/** Helpers for 2 × 2 matrix exponentials, stored row by row as [a, b, c, d]. */
export type M2 = [number, number, number, number];

export const I2: M2 = [1, 0, 0, 1];

export const mul2 = (p: M2, q: M2): M2 => [
  p[0] * q[0] + p[1] * q[2],
  p[0] * q[1] + p[1] * q[3],
  p[2] * q[0] + p[3] * q[2],
  p[2] * q[1] + p[3] * q[3],
];

/** The partial sums I + At + … + (At)^n/n! for n = 0, 1, …, terms. */
export function partialSums(A: M2, t: number, terms: number): M2[] {
  const sums: M2[] = [I2];
  let term: M2 = I2;
  let sum: M2 = I2;
  const At = A.map((v) => v * t) as M2;
  for (let k = 1; k <= terms; k++) {
    term = mul2(term, At).map((v) => v / k) as M2;
    sum = sum.map((v, i) => v + term[i]) as M2;
    sums.push(sum);
  }
  return sums;
}

/** e^(At), by the series after scaling At down and squaring back up. */
export function expm2(A: M2, t: number): M2 {
  const norm = Math.max(...A.map((v) => Math.abs(v * t)));
  const s = norm > 0.5 ? Math.ceil(Math.log2(norm / 0.5)) : 0;
  let E = partialSums(A, t / 2 ** s, 20)[20];
  for (let i = 0; i < s; i++) E = mul2(E, E);
  return E;
}
