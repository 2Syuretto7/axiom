import { sym2 } from "./conic";

export type V2 = [number, number];

/** SVD of the 2 × 2 matrix [a b; c d]: σ₁ ≥ σ₂ ≥ 0 with unit v₁, v₂ (right) and u₁, u₂ (left), Avᵢ = σᵢuᵢ. */
export function svd2(a: number, b: number, c: number, d: number) {
  // AᵀA = [a² + c², ab + cd; ab + cd, b² + d²]
  const { l1, l2, q } = sym2(a * a + c * c, a * b + c * d, b * b + d * d);
  const s1 = Math.sqrt(Math.max(0, l1));
  const s2 = Math.sqrt(Math.max(0, l2));
  const v1: V2 = q;
  const v2: V2 = [-q[1], q[0]];
  const A = (v: V2): V2 => [a * v[0] + b * v[1], c * v[0] + d * v[1]];
  let u1: V2;
  if (s1 > 1e-12) {
    const w = A(v1);
    u1 = [w[0] / s1, w[1] / s1];
  } else u1 = [1, 0];
  let u2: V2;
  if (s2 > 1e-12) {
    const w = A(v2);
    u2 = [w[0] / s2, w[1] / s2];
  } else u2 = [-u1[1], u1[0]];
  return { s1, s2, v1, v2, u1, u2 };
}

/**
 * Thin SVD of a small m × n matrix by one-sided Jacobi rotations on the columns.
 * Returns singular values in decreasing order with matching columns of U (m × k) and V (n × k), k = min(m, n) when m ≥ n.
 * For m < n it works on the transpose.
 */
export function svdSmall(A: number[][]): {
  s: number[];
  U: number[][];
  V: number[][];
} {
  const m = A.length;
  const n = A[0].length;
  if (m < n) {
    const t = svdSmall(A[0].map((_, j) => A.map((row) => row[j])));
    return { s: t.s, U: t.V, V: t.U };
  }
  const W = A.map((row) => row.slice());
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n - 1; p++)
      for (let q = p + 1; q < n; q++) {
        let alpha = 0;
        let beta = 0;
        let gamma = 0;
        for (let i = 0; i < m; i++) {
          alpha += W[i][p] * W[i][p];
          beta += W[i][q] * W[i][q];
          gamma += W[i][p] * W[i][q];
        }
        if (
          Math.abs(gamma) < 1e-15 * Math.sqrt(alpha * beta) ||
          Math.abs(gamma) < 1e-300
        )
          continue;
        off = Math.max(off, Math.abs(gamma) / Math.sqrt(alpha * beta));
        const zeta = (beta - alpha) / (2 * gamma);
        const t =
          Math.sign(zeta || 1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = c * t;
        for (let i = 0; i < m; i++) {
          const x = W[i][p];
          const y = W[i][q];
          W[i][p] = c * x - s * y;
          W[i][q] = s * x + c * y;
        }
        for (let i = 0; i < n; i++) {
          const x = V[i][p];
          const y = V[i][q];
          V[i][p] = c * x - s * y;
          V[i][q] = s * x + c * y;
        }
      }
    if (off < 1e-13) break;
  }
  const sv = Array.from({ length: n }, (_, j) =>
    Math.sqrt(W.reduce((acc, row) => acc + row[j] * row[j], 0)),
  );
  const order = sv.map((_, j) => j).sort((x, y) => sv[y] - sv[x]);
  const s = order.map((j) => sv[j]);
  const U = W.map((row) =>
    order.map((j) => (sv[j] > 1e-14 ? row[j] / sv[j] : 0)),
  );
  const Vs = V.map((row) => order.map((j) => row[j]));
  return { s, U, V: Vs };
}
