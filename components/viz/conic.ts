import type { Scale } from "./plot";

/**
 * SVG path strings for the level set λ₁y₁² + λ₂y₂² = k, where y₁ and y₂ are coordinates along the
 * orthonormal axes q and q⊥ (q a unit vector). Covers ellipses, hyperbolas, line pairs and the empty set.
 * R is the half-width of the visible window, used to decide how far to draw unbounded branches.
 */
export function levelPaths(
  l1: number,
  l2: number,
  k: number,
  q: [number, number],
  s: Scale,
  R: number,
  tol = 1e-9,
): string[] {
  const toX = (y1: number, y2: number): [number, number] => [
    y1 * q[0] - y2 * q[1],
    y1 * q[1] + y2 * q[0],
  ];
  const path = (pts: [number, number][]) =>
    pts
      .map(([y1, y2], i) => {
        const [x, y] = toX(y1, y2);
        return `${i ? "L" : "M"}${s.x(x).toFixed(2)} ${s.y(y).toFixed(2)}`;
      })
      .join(" ");
  const line = (d1: number, d2: number, o1: number, o2: number) =>
    path([
      [o1 - 3 * R * d1, o2 - 3 * R * d2],
      [o1 + 3 * R * d1, o2 + 3 * R * d2],
    ]);
  const z1 = Math.abs(l1) < tol;
  const z2 = Math.abs(l2) < tol;
  const n = 160;
  if (Math.abs(k) < tol) {
    if (!z1 && !z2 && l1 * l2 < 0) {
      const m = Math.sqrt(-l1 / l2);
      const h = Math.hypot(1, m);
      return [line(1 / h, m / h, 0, 0), line(1 / h, -m / h, 0, 0)];
    }
    if (z1 && !z2) return [line(1, 0, 0, 0)];
    if (z2 && !z1) return [line(0, 1, 0, 0)];
    return [];
  }
  if (z1 && z2) return [];
  if (z2) {
    const a = k / l1;
    if (a <= 0) return [];
    const r = Math.sqrt(a);
    return [line(0, 1, r, 0), line(0, 1, -r, 0)];
  }
  if (z1) {
    const b = k / l2;
    if (b <= 0) return [];
    const r = Math.sqrt(b);
    return [line(1, 0, 0, r), line(1, 0, 0, -r)];
  }
  const a = k / l1;
  const b = k / l2;
  if (a > 0 && b > 0) {
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const t = (2 * Math.PI * i) / n;
      pts.push([Math.sqrt(a) * Math.cos(t), Math.sqrt(b) * Math.sin(t)]);
    }
    return [path(pts)];
  }
  if (a < 0 && b < 0) return [];
  // Hyperbola: the axis with the positive ratio carries the vertices.
  const swap = a < 0;
  const p = Math.sqrt(swap ? b : a);
  const r = Math.sqrt(-(swap ? a : b));
  const T = Math.acosh(Math.max(1.5, (3 * R) / Math.min(p, r)));
  const branch = (sgn: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= n; i++) {
      const t = -T + (2 * T * i) / n;
      const u = sgn * p * Math.cosh(t);
      const v = r * Math.sinh(t);
      pts.push(swap ? [v, u] : [u, v]);
    }
    return path(pts);
  };
  return [branch(1), branch(-1)];
}

/** Eigen-decomposition of [a b; b c]: eigenvalues l1 ≥ l2 and the unit eigenvector q for l1. */
export function sym2(a: number, b: number, c: number) {
  const disc = Math.sqrt((a - c) * (a - c) + 4 * b * b);
  const l1 = (a + c + disc) / 2;
  const l2 = (a + c - disc) / 2;
  let q: [number, number] =
    Math.abs(b) > 1e-12 ? [b, l1 - a] : a >= c ? [1, 0] : [0, 1];
  const h = Math.hypot(q[0], q[1]);
  q = [q[0] / h, q[1] / h];
  return { l1, l2, q };
}

/** A sum like 9y₁² − y₂² for display, skipping zero coefficients and writing 1 and −1 without the digit. */
export function formSum(
  terms: [number, string][],
  fmt: (n: number) => string,
): string {
  let out = "";
  for (const [k, m] of terms) {
    if (Math.abs(k) < 1e-12) continue;
    const mag = Math.abs(k) === 1 ? m : `${fmt(Math.abs(k))}${m}`;
    out +=
      out === ""
        ? k < 0
          ? `−${mag}`
          : mag
        : k < 0
          ? ` − ${mag}`
          : ` + ${mag}`;
  }
  return out || "0";
}
