/** Small planar geometry helpers for the unit 14 visualisations. */
export type P2 = [number, number];

export const cross = (o: P2, a: P2, b: P2) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Convex hull by the monotone chain method, anticlockwise, without repeated or collinear points. */
export function convexHull(points: P2[]): P2[] {
  const pts = [...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  if (pts.length < 3) return pts;
  const lower: P2[] = [];
  for (const p of pts) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    )
      lower.pop();
    lower.push(p);
  }
  const upper: P2[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    )
      upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

/** Barycentric coordinates of p with respect to the triangle a, b, c. */
export function bary(a: P2, b: P2, c: P2, p: P2): [number, number, number] {
  const T = cross(a, b, c);
  return [cross(p, b, c) / T, cross(a, p, c) / T, cross(a, b, p) / T];
}

/** Closest point to p on the segment ab. */
export function closestOnSegment(p: P2, a: P2, b: P2): P2 {
  const d: P2 = [b[0] - a[0], b[1] - a[1]];
  const L = d[0] * d[0] + d[1] * d[1];
  const t =
    L === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / L),
        );
  return [a[0] + t * d[0], a[1] + t * d[1]];
}

/** Whether a point lies in a convex polygon given anticlockwise (boundary included). */
export function inConvex(poly: P2[], p: P2): boolean {
  if (poly.length === 1) return poly[0][0] === p[0] && poly[0][1] === p[1];
  for (let i = 0; i < poly.length; i++) {
    if (cross(poly[i], poly[(i + 1) % poly.length], p) < -1e-12) return false;
  }
  return true;
}
