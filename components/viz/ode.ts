/** Numerical helpers shared by the C2.7 visualisations: Runge–Kutta steps for equations on the line and in the plane, and the fixed points of a function of one variable. */

export type Pt = [number, number];

/** Classical fourth-order Runge–Kutta for x′ = f(t, x) from (t0, x0), n steps of size h (h may be negative). Stops early once |x| exceeds `limit`. Returns the points (t, x). */
export function rk1(f: (t: number, x: number) => number, t0: number, x0: number, h: number, n: number, limit = 1e6): Pt[] {
  const out: Pt[] = [[t0, x0]];
  let t = t0;
  let x = x0;
  for (let i = 0; i < n; i++) {
    const k1 = f(t, x);
    const k2 = f(t + h / 2, x + (h / 2) * k1);
    const k3 = f(t + h / 2, x + (h / 2) * k2);
    const k4 = f(t + h, x + h * k3);
    x += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    t += h;
    if (!Number.isFinite(x) || Math.abs(x) > limit) break;
    out.push([t, x]);
  }
  return out;
}

/** Fourth-order Runge–Kutta for the planar system (x, y)′ = F(x, y). Stops once the point leaves the box |x|, |y| ≤ `box`. */
export function rk2(F: (p: Pt) => Pt, p0: Pt, h: number, n: number, box = 1e3): Pt[] {
  const out: Pt[] = [p0];
  let p = p0;
  for (let i = 0; i < n; i++) {
    const k1 = F(p);
    const k2 = F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
    const k3 = F([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
    const k4 = F([p[0] + h * k3[0], p[1] + h * k3[1]]);
    p = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1]) || Math.abs(p[0]) > box || Math.abs(p[1]) > box) break;
    out.push(p);
  }
  return out;
}

/** The zeros of f on [a, b]: sign changes refined by bisection, and touching zeros (local minima of |f| below `tol`). */
export function zeros(f: (x: number) => number, a: number, b: number, n = 2000, tol = 1e-6): number[] {
  const out: number[] = [];
  const step = (b - a) / n;
  let x0 = a;
  let f0 = f(a);
  if (Math.abs(f0) < tol) out.push(a);
  for (let i = 1; i <= n; i++) {
    const x1 = a + i * step;
    const f1 = f(x1);
    if (f0 * f1 < 0) {
      let lo = x0;
      let hi = x1;
      for (let k = 0; k < 60; k++) {
        const m = (lo + hi) / 2;
        if (f(lo) * f(m) <= 0) hi = m;
        else lo = m;
      }
      out.push((lo + hi) / 2);
    } else if (Math.abs(f1) < tol && !(out.length && Math.abs(out[out.length - 1] - x1) < 3 * step)) {
      out.push(x1);
    }
    x0 = x1;
    f0 = f1;
  }
  // A touching zero, such as the double root of x(1 − x) − 1/4, shows as a small minimum of |f| with no sign change.
  for (let i = 1; i < n; i++) {
    const xm = a + i * step;
    const v = Math.abs(f(xm));
    if (v < 1e-3 && v <= Math.abs(f(xm - step)) && v <= Math.abs(f(xm + step)) && !out.some((z) => Math.abs(z - xm) < 5 * step)) {
      // refine by golden-section search on |f|
      let lo = xm - step;
      let hi = xm + step;
      for (let k = 0; k < 60; k++) {
        const m1 = lo + (hi - lo) / 3;
        const m2 = hi - (hi - lo) / 3;
        if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2;
        else lo = m1;
      }
      const z = (lo + hi) / 2;
      if (Math.abs(f(z)) < tol) out.push(z);
    }
  }
  return out.sort((p, q) => p - q);
}

/** The kind of a fixed point x* of x′ = f(x), read from the sign of f just either side. */
export function lineKind(f: (x: number) => number, z: number, d = 1e-4): "stable" | "unstable" | "half-stable" {
  const left = f(z - d);
  const right = f(z + d);
  if (left > 0 && right < 0) return "stable";
  if (left < 0 && right > 0) return "unstable";
  return "half-stable";
}

/** An SVG points list for a polyline through the given points. */
export function pts(list: Pt[], s: { x: (v: number) => number; y: (v: number) => number }): string {
  return list.map(([a, b]) => `${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}`).join(" ");
}

/** The Jacobian of a planar field at p, by central differences, as [a, b, c, d] for the matrix [[a, b], [c, d]]. */
export function jacobian(F: (p: Pt) => Pt, p: Pt, h = 1e-6): [number, number, number, number] {
  const fx1 = F([p[0] + h, p[1]]);
  const fx0 = F([p[0] - h, p[1]]);
  const fy1 = F([p[0], p[1] + h]);
  const fy0 = F([p[0], p[1] - h]);
  return [(fx1[0] - fx0[0]) / (2 * h), (fy1[0] - fy0[0]) / (2 * h), (fx1[1] - fx0[1]) / (2 * h), (fy1[1] - fy0[1]) / (2 * h)];
}

/** The type of the linearisation at an equilibrium, from the trace and determinant of the Jacobian. */
export function classify(F: (p: Pt) => Pt, p: Pt): string {
  const [a, b, c, d] = jacobian(F, p);
  const tr = a + d;
  const det = a * d - b * c;
  const disc = tr * tr - 4 * det;
  const eps = 1e-6;
  if (Math.abs(det) < eps) return "nonhyperbolic (zero eigenvalue)";
  if (det < 0) return "saddle";
  if (Math.abs(tr) < eps) return "linear centre (nonhyperbolic)";
  if (disc < -eps) return tr < 0 ? "spiral sink" : "spiral source";
  return tr < 0 ? "sink" : "source";
}

/** Segments of the level curve f = c inside the window [x0, x1] × [y0, y1], by marching squares on an N × N grid. Cells where f is not finite, or jumps by more than `jump` across an edge, are skipped. */
export function contour(f: (x: number, y: number) => number, [x0, x1, y0, y1]: [number, number, number, number], c: number, N = 90, jump = Infinity): [number, number, number, number][] {
  const segs: [number, number, number, number][] = [];
  const val = (i: number, j: number) => f(x0 + ((x1 - x0) * i) / N, y0 + ((y1 - y0) * j) / N) - c;
  const grid = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => val(i, j)));
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const xa = x0 + ((x1 - x0) * i) / N;
      const xb = x0 + ((x1 - x0) * (i + 1)) / N;
      const ya = y0 + ((y1 - y0) * j) / N;
      const yb = y0 + ((y1 - y0) * (j + 1)) / N;
      const corners: [number, number, number][] = [
        [xa, ya, grid[i][j]],
        [xb, ya, grid[i + 1][j]],
        [xb, yb, grid[i + 1][j + 1]],
        [xa, yb, grid[i][j + 1]],
      ];
      if (corners.some((q) => !Number.isFinite(q[2]))) continue;
      const cross: [number, number][] = [];
      for (let k = 0; k < 4; k++) {
        const [px, py, pv] = corners[k];
        const [qx, qy, qv] = corners[(k + 1) % 4];
        if (((pv < 0 && qv >= 0) || (pv >= 0 && qv < 0)) && Math.abs(pv - qv) < jump) {
          const u = pv / (pv - qv);
          cross.push([px + u * (qx - px), py + u * (qy - py)]);
        }
      }
      if (cross.length === 2) segs.push([cross[0][0], cross[0][1], cross[1][0], cross[1][1]]);
      if (cross.length === 4) segs.push([cross[0][0], cross[0][1], cross[1][0], cross[1][1]], [cross[2][0], cross[2][1], cross[3][0], cross[3][1]]);
    }
  return segs;
}

export type P3 = [number, number, number];

/** Fourth-order Runge–Kutta for a system in space, (x, y, z)′ = F(x, y, z), n steps of size h. Stops once a coordinate exceeds `box` in size. */
export function rk3(F: (p: P3) => P3, p0: P3, h: number, n: number, box = 1e4): P3[] {
  const out: P3[] = [p0];
  let p = p0;
  const add = (a: P3, b: P3, s: number): P3 => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
  for (let i = 0; i < n; i++) {
    const k1 = F(p);
    const k2 = F(add(p, k1, h / 2));
    const k3 = F(add(p, k2, h / 2));
    const k4 = F(add(p, k3, h));
    p = [0, 1, 2].map((j) => p[j] + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as P3;
    if (!p.every((v) => Number.isFinite(v) && Math.abs(v) < box)) break;
    out.push(p);
  }
  return out;
}

/** The Lorenz field x′ = σ(y − x), y′ = rx − y − xz, z′ = xy − bz. */
export function lorenz(sigma: number, r: number, b: number): (p: P3) => P3 {
  return ([x, y, z]) => [sigma * (y - x), r * x - y - x * z, x * y - b * z];
}
