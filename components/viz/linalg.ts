// Small exact linear algebra for the C2.1 visualisations: rationals, matrices and row operations.

export type Q = { n: number; d: number };

function g(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function q(n: number, d = 1): Q {
  if (d === 0) throw new Error("zero denominator");
  if (d < 0) [n, d] = [-n, -d];
  const k = g(n, d);
  return { n: n / k, d: d / k };
}

export const qadd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qsub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const qmul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const qdiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const qneg = (a: Q) => q(-a.n, a.d);
export const qzero = (a: Q) => a.n === 0;
export const qeq = (a: Q, b: Q) => a.n === b.n && a.d === b.d;
export const qval = (a: Q) => a.n / a.d;

/** A rational as text: 3, −2, 5/3, −1/2 (with a true minus sign). */
export function qstr(a: Q): string {
  const s = a.d === 1 ? String(Math.abs(a.n)) : `${Math.abs(a.n)}/${a.d}`;
  return a.n < 0 ? `−${s}` : s;
}

export type QMatrix = Q[][];

export const toQ = (m: number[][]): QMatrix => m.map((r) => r.map((x) => q(x)));

/** One step of elimination recorded for display. */
export type Step = { text: string; matrix: QMatrix; pivot?: [number, number] };

/**
 * Forward elimination with row exchanges only when a pivot is zero (Strang 1.3 and 1.5).
 * Works on an m by n array (an augmented matrix if the last column is b). Stops at `cols` columns.
 */
export function eliminate(start: QMatrix, cols = start[0].length): { steps: Step[]; U: QMatrix; pivots: [number, number][]; swaps: number } {
  const A = start.map((r) => r.slice());
  const m = A.length;
  const steps: Step[] = [{ text: "Start", matrix: A.map((r) => r.slice()) }];
  const pivots: [number, number][] = [];
  let row = 0;
  let swaps = 0;
  for (let col = 0; col < cols && row < m; col++) {
    let p = row;
    while (p < m && qzero(A[p][col])) p++;
    if (p === m) continue;
    if (p !== row) {
      [A[p], A[row]] = [A[row], A[p]];
      swaps++;
      steps.push({ text: `Exchange rows ${row + 1} and ${p + 1}`, matrix: A.map((r) => r.slice()), pivot: [row, col] });
    }
    pivots.push([row, col]);
    for (let i = row + 1; i < m; i++) {
      if (qzero(A[i][col])) continue;
      const l = qdiv(A[i][col], A[row][col]);
      A[i] = A[i].map((x, j) => qsub(x, qmul(l, A[row][j])));
      steps.push({ text: `Subtract ${qstr(l)} × row ${row + 1} from row ${i + 1}`, matrix: A.map((r) => r.slice()), pivot: [row, col] });
    }
    row++;
  }
  return { steps, U: A, pivots, swaps };
}

/** Reduced row echelon form (Lay 1.2), with the pivot columns. */
export function rref(start: QMatrix, cols = start[0].length): { R: QMatrix; pivotCols: number[] } {
  const { U, pivots } = eliminate(start, cols);
  const R = U.map((r) => r.slice());
  for (let k = pivots.length - 1; k >= 0; k--) {
    const [i, j] = pivots[k];
    const p = R[i][j];
    R[i] = R[i].map((x) => qdiv(x, p));
    for (let r = 0; r < i; r++) {
      if (qzero(R[r][j])) continue;
      const l = R[r][j];
      R[r] = R[r].map((x, c) => qsub(x, qmul(l, R[i][c])));
    }
  }
  return { R, pivotCols: pivots.map(([, j]) => j) };
}

export function matmul(A: number[][], B: number[][]): number[][] {
  return A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
}

export function matvec(A: number[][], x: number[]): number[] {
  return A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0));
}

export function det(A: number[][]): number {
  const n = A.length;
  if (n === 1) return A[0][0];
  if (n === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
  let s = 0;
  for (let j = 0; j < n; j++) {
    const minor = A.slice(1).map((r) => r.filter((_, c) => c !== j));
    s += (j % 2 ? -1 : 1) * A[0][j] * det(minor);
  }
  return s;
}

export const dot = (u: number[], v: number[]) => u.reduce((s, x, i) => s + x * v[i], 0);
export const norm = (u: number[]) => Math.sqrt(dot(u, u));
export const cross = (u: number[], v: number[]) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

/** A number for display: integers as they are, others to `digits` places, with a true minus sign. */
export function num(x: number, digits = 2): string {
  if (Math.abs(x) < 1e-9) return "0";
  const r = Math.round(x);
  const s = Math.abs(x - r) < 1e-9 ? String(Math.abs(r)) : Math.abs(x).toFixed(digits).replace(/0+$/, "").replace(/\.$/, "");
  return x < 0 ? `−${s}` : s;
}

/** A vector as text: (1, −2, 3). */
export const vstr = (v: number[], digits = 2) => `(${v.map((x) => num(x, digits)).join(", ")})`;

/** A linear expression as text: eqn([2, -1, 0], ["x", "y", "z"]) is "2x − y". */
export function eqn(c: number[], names: string[]): string {
  let s = "";
  c.forEach((a, i) => {
    if (a === 0) return;
    const mag = Math.abs(a) === 1 ? "" : num(Math.abs(a));
    if (!s) s = `${a < 0 ? "−" : ""}${mag}${names[i]}`;
    else s += ` ${a < 0 ? "−" : "+"} ${mag}${names[i]}`;
  });
  return s || "0";
}
