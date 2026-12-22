"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { GeoScale, Pt } from "./geo";

/** Complex numbers are points of the plane: x is the real part, y the imaginary part. */
export type C = Pt;

export const c = (x: number, y = 0): C => ({ x, y });
export const I: C = { x: 0, y: 1 };
export const polar = (r: number, t: number): C => ({ x: r * Math.cos(t), y: r * Math.sin(t) });
export const plus = (a: C, b: C): C => ({ x: a.x + b.x, y: a.y + b.y });
export const minus = (a: C, b: C): C => ({ x: a.x - b.x, y: a.y - b.y });
export const times = (a: C, b: C): C => ({ x: a.x * b.x - a.y * b.y, y: a.x * b.y + a.y * b.x });
export const by = (a: C, t: number): C => ({ x: a.x * t, y: a.y * t });
export const conj = (a: C): C => ({ x: a.x, y: -a.y });
export const abs = (a: C) => Math.hypot(a.x, a.y);
export const arg = (a: C) => Math.atan2(a.y, a.x);
export const over = (a: C, b: C): C => {
  const n = b.x * b.x + b.y * b.y;
  return { x: (a.x * b.x + a.y * b.y) / n, y: (a.y * b.x - a.x * b.y) / n };
};
export const inv = (a: C) => over(c(1), a);
export const exp = (a: C) => polar(Math.exp(a.x), a.y);
export const log = (a: C): C => ({ x: Math.log(abs(a)), y: arg(a) });
export const sqrt = (a: C) => polar(Math.sqrt(abs(a)), arg(a) / 2);
/** Principal power with a real exponent. */
export const pow = (a: C, n: number) => polar(abs(a) ** n, arg(a) * n);
/** Whole power by repeated multiplication, also at 0. */
export const ipow = (a: C, n: number): C => {
  let r = c(1);
  for (let k = 0; k < Math.abs(n); k++) r = times(r, a);
  return n < 0 ? inv(r) : r;
};
export const cos = (a: C): C => ({ x: Math.cos(a.x) * Math.cosh(a.y), y: -Math.sin(a.x) * Math.sinh(a.y) });
export const sin = (a: C): C => ({ x: Math.sin(a.x) * Math.cosh(a.y), y: Math.cos(a.x) * Math.sinh(a.y) });

/** A complex number written for a reader: 1.2 − 0.5i. */
export function show(z: C, places = 2): string {
  const n = (v: number) => {
    const t = Math.abs(v) >= 1e4 ? v.toPrecision(3) : String(Math.round(v * 10 ** places) / 10 ** places);
    return (t === "-0" ? "0" : t).replace("-", "−");
  };
  if (!Number.isFinite(z.x) || !Number.isFinite(z.y)) return "∞";
  const re = n(z.x);
  const im = n(Math.abs(z.y));
  if (im === "0") return re;
  const tail = im === "1" ? "i" : `${im}i`;
  if (re === "0") return z.y < 0 ? `−${tail}` : tail;
  return `${re} ${z.y < 0 ? "−" : "+"} ${tail}`;
}

/** Zeros of a polynomial with complex coefficients a[0] + a[1] z + …, all at once (Durand and Kerner). */
export function zeros(a: C[]): C[] {
  const n = a.length - 1;
  const m = a.map((k) => over(k, a[n]));
  let z = Array.from({ length: n }, (_, k) => polar(1.1, 0.4 + (2 * Math.PI * k) / n));
  for (let i = 0; i < 120; i++) {
    z = z.map((w, k) => {
      const p = m.reduceRight((s, b) => plus(times(s, w), b), c(0));
      const q = z.reduce((s, v, j) => (j === k ? s : times(s, minus(w, v))), c(1));
      return minus(w, over(p, abs(q) < 1e-14 ? c(1e-14) : q));
    });
  }
  return z;
}

/** Coefficients (lowest first) of the product of (z − r) over the given zeros. */
export function fromZeros(r: C[]): C[] {
  return r.reduce<C[]>((p, w) => {
    const q: C[] = [...p.map(() => c(0)), c(0)];
    p.forEach((k, j) => {
      q[j + 1] = plus(q[j + 1], k);
      q[j] = minus(q[j], times(k, w));
    });
    return q;
  }, [c(1)]);
}

/** Integral of f along a finely sampled polygon (midpoint rule). */
export function integral(f: (z: C) => C, pts: C[]): C {
  let s = c(0);
  for (let k = 1; k < pts.length; k++) s = plus(s, times(f(by(plus(pts[k], pts[k - 1]), 0.5)), minus(pts[k], pts[k - 1])));
  return s;
}

export const sample = (f: (t: number) => C, a: number, b: number, n = 160): C[] =>
  Array.from({ length: n + 1 }, (_, k) => f(a + ((b - a) * k) / n));

/** A curve through sampled points; it is broken where a point is undefined or far outside the drawing. */
export function Curve({ pts, s, cls = "", width = 2, dash, closed = false, fill = "none", opacity = 1, reach = 6 }: { pts: C[]; s: GeoScale; cls?: string; width?: number; dash?: string; closed?: boolean; fill?: string; opacity?: number; reach?: number }) {
  const w = s.xmax - s.xmin;
  let d = "";
  let pen = false;
  let last: C | null = null;
  for (const p of pts) {
    const ok = Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x) < reach * w && Math.abs(p.y) < reach * w;
    if (!ok || (last && Math.hypot(p.x - last.x, p.y - last.y) > 0.9 * reach * w)) pen = false;
    if (ok) {
      d += `${pen ? "L" : "M"}${s.x(p.x).toFixed(1)} ${s.y(p.y).toFixed(1)}`;
      pen = true;
      last = p;
    } else last = null;
  }
  return <path d={d + (closed ? "Z" : "")} fill={fill} fillOpacity={fill === "none" ? undefined : 0.25} stroke="currentColor" strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" opacity={opacity} className={cls} />;
}

/** An arrow from a to b. */
export function Arrow({ a, b, s, cls = "", width = 2, opacity = 1 }: { a: C; b: C; s: GeoScale; cls?: string; width?: number; opacity?: number }) {
  const x1 = s.x(a.x);
  const y1 = s.y(a.y);
  const x2 = s.x(b.x);
  const y2 = s.y(b.y);
  const n = Math.hypot(x2 - x1, y2 - y1);
  if (!(n > 0.5) || !Number.isFinite(n)) return null;
  const h = Math.min(9, n * 0.45);
  const ux = (x2 - x1) / n;
  const uy = (y2 - y1) / n;
  const p = (t: number, w: number) => `${(x2 - ux * t - uy * w).toFixed(1)} ${(y2 - uy * t + ux * w).toFixed(1)}`;
  return (
    <g className={cls} opacity={opacity}>
      <line x1={x1} y1={y1} x2={x2 - ux * h * 0.8} y2={y2 - uy * h * 0.8} stroke="currentColor" strokeWidth={width} />
      <path d={`M${x2.toFixed(1)} ${y2.toFixed(1)}L${p(h, h * 0.45)}L${p(h, -h * 0.45)}Z`} fill="currentColor" />
    </g>
  );
}

/** Two planes side by side, z on the left and w = f(z) on the right; below each other on a phone. */
export function Pair({ left, right, names = ["z", "w"] }: { left: ReactNode; right: ReactNode; names?: [string, string] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
      {[left, right].map((n, k) => (
        <div key={k} style={{ flex: "1 1 240px", maxWidth: 380, textAlign: "center" }}>
          {n}
          <div className="geo-label" style={{ color: "var(--ink)", opacity: 0.7 }}>{names[k]}</div>
        </div>
      ))}
    </div>
  );
}

const hue = (h: number, l: number): [number, number, number] => {
  const g = (n: number) => {
    const k = (n + h * 12) % 12;
    return 255 * (l - 0.62 * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [g(0), g(8), g(4)];
};

/** Colour for a value w: the hue is its argument, and the light rings are doublings of its modulus. */
export function shade(w: C): [number, number, number] {
  const r = abs(w);
  if (!Number.isFinite(r)) return [255, 255, 255];
  if (r === 0) return [0, 0, 0];
  const l = Math.log2(r);
  return hue((arg(w) / (2 * Math.PI) + 1) % 1, 0.45 + 0.22 * (l - Math.floor(l)));
}

/** Paints the whole stage: `at` gives the colour of each point as red, green, blue (and opacity from 0 to 255). */
export function Paint({ s, at, n = 150, opacity = 0.75 }: { s: GeoScale; at: (z: C) => number[]; n?: number; opacity?: number }) {
  const ref = useRef<SVGImageElement>(null);
  const w = (s.xmax - s.xmin) * s.k;
  const h = (s.ymax - s.ymin) * s.k;
  const m = Math.round((n * h) / w);
  useEffect(() => {
    const cv = document.createElement("canvas");
    cv.width = n;
    cv.height = m;
    const g = cv.getContext("2d");
    if (!g || !ref.current) return;
    const im = g.createImageData(n, m);
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q = at(s.fromPx(((i + 0.5) * w) / n, ((j + 0.5) * h) / m));
        const k = 4 * (j * n + i);
        im.data[k] = q[0];
        im.data[k + 1] = q[1];
        im.data[k + 2] = q[2];
        im.data[k + 3] = q[3] ?? 255;
      }
    g.putImageData(im, 0, 0);
    ref.current.setAttribute("href", cv.toDataURL());
  });
  return <image ref={ref} x={0} y={0} width={w} height={h} preserveAspectRatio="none" opacity={opacity} />;
}

/** Level curves g = level, found square by square. */
export function levels(g: (z: C) => number, at: number[], s: GeoScale, n = 90): string[] {
  const m = Math.round((n * (s.ymax - s.ymin)) / (s.xmax - s.xmin));
  const X = (i: number) => s.xmin + ((s.xmax - s.xmin) * i) / n;
  const Y = (j: number) => s.ymin + ((s.ymax - s.ymin) * j) / m;
  const v = Array.from({ length: m + 1 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => g({ x: X(i), y: Y(j) })));
  return at.map((l) => {
    let d = "";
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const q: [number, number, number][] = [
          [i, j, v[j][i]],
          [i + 1, j, v[j][i + 1]],
          [i + 1, j + 1, v[j + 1][i + 1]],
          [i, j + 1, v[j + 1][i]],
        ];
        const cut: string[] = [];
        for (let e = 0; e < 4; e++) {
          const [ai, aj, av] = q[e];
          const [bi, bj, bv] = q[(e + 1) % 4];
          if (!Number.isFinite(av) || !Number.isFinite(bv) || av < l === bv < l) continue;
          const t = (l - av) / (bv - av);
          cut.push(`${s.x(X(ai + (bi - ai) * t)).toFixed(1)} ${s.y(Y(aj + (bj - aj) * t)).toFixed(1)}`);
        }
        if (cut.length >= 2) d += `M${cut[0]}L${cut[1]}`;
        if (cut.length === 4) d += `M${cut[2]}L${cut[3]}`;
      }
    return d;
  });
}
