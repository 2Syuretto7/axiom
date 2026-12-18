"use client";

import type { P3 } from "./space";
import type { Scale } from "./plot";

/** A real function of two variables. */
export type F2 = (x: number, y: number) => number;

/** Segments of the level curve f = c over a rectangle, by marching squares. Each segment is [x0, y0, x1, y1]. */
export function levelSegments(f: F2, x0: number, x1: number, y0: number, y1: number, c: number, n = 90): [number, number, number, number][] {
  const hx = (x1 - x0) / n;
  const hy = (y1 - y0) / n;
  const val: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let j = 0; j <= n; j++) row.push(f(x0 + i * hx, y0 + j * hy) - c);
    val.push(row);
  }
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const cs: [number, number, number][] = [
        [i, j, val[i][j]],
        [i + 1, j, val[i + 1][j]],
        [i + 1, j + 1, val[i + 1][j + 1]],
        [i, j + 1, val[i][j + 1]],
      ];
      if (cs.some((q) => !Number.isFinite(q[2]))) continue;
      const cuts: [number, number][] = [];
      for (let e = 0; e < 4; e++) {
        const [i0, j0, f0] = cs[e];
        const [i1, j1, f1] = cs[(e + 1) % 4];
        if (f0 < 0 !== f1 < 0) {
          const s = f0 / (f0 - f1);
          cuts.push([x0 + (i0 + s * (i1 - i0)) * hx, y0 + (j0 + s * (j1 - j0)) * hy]);
        }
      }
      if (cuts.length >= 2) out.push([cuts[0][0], cuts[0][1], cuts[1][0], cuts[1][1]]);
      if (cuts.length === 4) out.push([cuts[2][0], cuts[2][1], cuts[3][0], cuts[3][1]]);
    }
  return out;
}

/** One SVG path for a set of plane segments drawn through a plot scale. */
export function segPath(segs: [number, number, number, number][], s: Scale): string {
  return segs.map(([a, b, c, d]) => `M${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}L${s.x(c).toFixed(1)},${s.y(d).toFixed(1)}`).join("");
}

/** Wire-mesh curves of the graph z = f(x, y): lines of constant x and of constant y. Points outside |z| <= zmax are dropped. */
export function graphMesh(f: F2, x0: number, x1: number, y0: number, y1: number, zmax: number, lines = 12, samples = 40): P3[][] {
  const out: P3[][] = [];
  const pt = (x: number, y: number): P3 => {
    const z = f(x, y);
    return Number.isFinite(z) && Math.abs(z) <= zmax ? [x, y, z] : [NaN, NaN, NaN];
  };
  for (let k = 0; k <= lines; k++) {
    const a = x0 + ((x1 - x0) * k) / lines;
    const b = y0 + ((y1 - y0) * k) / lines;
    const u: P3[] = [];
    const v: P3[] = [];
    for (let i = 0; i <= samples; i++) {
      u.push(pt(a, y0 + ((y1 - y0) * i) / samples));
      v.push(pt(x0 + ((x1 - x0) * i) / samples, b));
    }
    out.push(u, v);
  }
  return out;
}

/** Evenly spaced levels strictly between the minimum and maximum of f sampled on a grid. */
export function niceLevels(f: F2, x0: number, x1: number, y0: number, y1: number, count = 8): number[] {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 40; i++)
    for (let j = 0; j <= 40; j++) {
      const z = f(x0 + ((x1 - x0) * i) / 40, y0 + ((y1 - y0) * j) / 40);
      if (Number.isFinite(z)) {
        lo = Math.min(lo, z);
        hi = Math.max(hi, z);
      }
    }
  const out: number[] = [];
  for (let k = 1; k <= count; k++) out.push(lo + ((hi - lo) * k) / (count + 1));
  return out;
}

/** Partial derivatives by central differences. */
export function grad(f: F2, x: number, y: number, h = 1e-4): [number, number] {
  return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];
}

/** Second partial derivatives (fxx, fxy, fyy) by central differences. */
export function hessian(f: F2, x: number, y: number, h = 1e-3): [number, number, number] {
  const fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h * h);
  const fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h * h);
  const fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h * h);
  return [fxx, fxy, fyy];
}
