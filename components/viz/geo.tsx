"use client";

import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

/** A point of the plane in mathematical coordinates (y grows upwards). */
export type Pt = { x: number; y: number };

export type GeoScale = {
  x: (v: number) => number;
  y: (v: number) => number;
  /** Pixels per unit, the same on both axes so that angles and circles are true. */
  k: number;
  /** From screen pixels of the drawing back to mathematical coordinates. */
  fromPx: (px: number, py: number) => Pt;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
};

/**
 * A drawing surface with equal scales on both axes, so that what looks like a right angle is one.
 * Children draw through the scale; draggable points use <Handle>.
 */
export function Stage({
  xmin,
  xmax,
  ymin,
  ymax,
  width = 480,
  label,
  grid = false,
  axes = false,
  children,
}: {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  width?: number;
  label: string;
  grid?: boolean;
  axes?: boolean;
  children: (s: GeoScale) => ReactNode;
}) {
  const k = width / (xmax - xmin);
  const height = Math.round((ymax - ymin) * k);
  const s: GeoScale = {
    x: (v) => (v - xmin) * k,
    y: (v) => height - (v - ymin) * k,
    k,
    fromPx: (px, py) => ({ x: xmin + px / k, y: ymin + (height - py) / k }),
    xmin,
    xmax,
    ymin,
    ymax,
  };
  const xs: number[] = [];
  const ys: number[] = [];
  if (grid || axes) {
    for (let v = Math.ceil(xmin); v <= xmax; v++) xs.push(v);
    for (let v = Math.ceil(ymin); v <= ymax; v++) ys.push(v);
  }
  const every = xmax - xmin > 14 ? 2 : 1;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="geo" style={{ width: "100%", maxWidth: width }}>
      {grid
        ? xs.map((v) => <line key={`gx${v}`} x1={s.x(v)} x2={s.x(v)} y1={0} y2={height} stroke="currentColor" opacity={0.08} />)
        : null}
      {grid
        ? ys.map((v) => <line key={`gy${v}`} x1={0} x2={width} y1={s.y(v)} y2={s.y(v)} stroke="currentColor" opacity={0.08} />)
        : null}
      {axes && ymin <= 0 && ymax >= 0 ? <line x1={0} x2={width} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" opacity={0.5} /> : null}
      {axes && xmin <= 0 && xmax >= 0 ? <line x1={s.x(0)} x2={s.x(0)} y1={0} y2={height} stroke="currentColor" opacity={0.5} /> : null}
      {axes
        ? xs
            .filter((v) => v !== 0 && v % every === 0)
            .map((v) => (
              <text key={`lx${v}`} x={s.x(v)} y={Math.min(height - 4, Math.max(12, s.y(0) + 15))} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.55}>
                {v < 0 ? `−${-v}` : v}
              </text>
            ))
        : null}
      {axes
        ? ys
            .filter((v) => v !== 0 && v % every === 0)
            .map((v) => (
              <text key={`ly${v}`} x={Math.max(14, Math.min(width - 4, s.x(0) - 6))} y={s.y(v) + 4} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.55}>
                {v < 0 ? `−${-v}` : v}
              </text>
            ))
        : null}
      {children(s)}
    </svg>
  );
}

/**
 * A point the reader can drag with a mouse or finger, or move with the arrow keys once focused
 * (Shift moves further). `constrain` maps any wished-for position to an allowed one.
 */
export function Handle({
  p,
  s,
  name,
  onMove,
  constrain,
  step = 0.25,
  snap = 0.05,
  labelOffset = { x: 10, y: -10 },
  r = 7,
}: {
  p: Pt;
  s: GeoScale;
  name: string;
  onMove: (p: Pt) => void;
  constrain?: (p: Pt) => Pt;
  step?: number;
  snap?: number;
  labelOffset?: { x: number; y: number };
  r?: number;
}) {
  const dragging = useRef(false);
  const round = (v: number) => Math.round(v / snap) * snap;
  const clampBox = (q: Pt): Pt => ({
    x: Math.min(s.xmax, Math.max(s.xmin, q.x)),
    y: Math.min(s.ymax, Math.max(s.ymin, q.y)),
  });
  const set = (q: Pt) => {
    const boxed = clampBox(q);
    const c = constrain ? constrain(boxed) : boxed;
    onMove({ x: round(c.x), y: round(c.y) });
  };
  const toMath = (e: PointerEvent<SVGGElement>) => {
    const svg = (e.currentTarget as SVGGElement).ownerSVGElement;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return p;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const local = pt.matrixTransform(m.inverse());
    return s.fromPx(local.x, local.y);
  };
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    const d = e.shiftKey ? step * 4 : step;
    const moves: Record<string, Pt> = {
      ArrowLeft: { x: -d, y: 0 },
      ArrowRight: { x: d, y: 0 },
      ArrowUp: { x: 0, y: d },
      ArrowDown: { x: 0, y: -d },
    };
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    set({ x: p.x + m.x, y: p.y + m.y });
  };
  return (
    <g
      className="geo-handle"
      tabIndex={0}
      role="button"
      aria-label={`Point ${name}, at (${fmtPt(p)}). Drag it, or move it with the arrow keys.`}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
      }}
      onPointerMove={(e) => {
        if (dragging.current) set(toMath(e));
      }}
      onPointerUp={(e) => {
        dragging.current = false;
        e.currentTarget.releasePointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <circle cx={s.x(p.x)} cy={s.y(p.y)} r={r + 11} fill="transparent" />
      <circle className="geo-handle-dot" cx={s.x(p.x)} cy={s.y(p.y)} r={r} />
      <text x={s.x(p.x) + labelOffset.x} y={s.y(p.y) + labelOffset.y} className="geo-label" textAnchor="middle">
        {name}
      </text>
    </g>
  );
}

/** A fixed, labelled point. */
export function Dot({ p, s, name, offset = { x: 10, y: -10 }, cls = "" }: { p: Pt; s: GeoScale; name?: string; offset?: { x: number; y: number }; cls?: string }) {
  return (
    <g className={cls}>
      <circle cx={s.x(p.x)} cy={s.y(p.y)} r={4} fill="currentColor" />
      {name ? (
        <text x={s.x(p.x) + offset.x} y={s.y(p.y) + offset.y} className="geo-label" textAnchor="middle">
          {name}
        </text>
      ) : null}
    </g>
  );
}

export function Seg({ a, b, s, cls = "", width = 2, dash }: { a: Pt; b: Pt; s: GeoScale; cls?: string; width?: number; dash?: string }) {
  return <line x1={s.x(a.x)} y1={s.y(a.y)} x2={s.x(b.x)} y2={s.y(b.y)} stroke="currentColor" strokeWidth={width} strokeDasharray={dash} className={cls} />;
}

/** The whole line through a and b, drawn across the stage. */
export function FullLine({ a, b, s, cls = "", width = 1.5, dash }: { a: Pt; b: Pt; s: GeoScale; cls?: string; width?: number; dash?: string }) {
  const d = sub(b, a);
  const n = Math.hypot(d.x, d.y);
  if (n < 1e-9) return null;
  const big = 4 * (s.xmax - s.xmin + s.ymax - s.ymin);
  const u = { x: (d.x / n) * big, y: (d.y / n) * big };
  return <Seg a={sub(a, u)} b={add(a, u)} s={s} cls={cls} width={width} dash={dash} />;
}

/** Points of the graph of f over [a, b], for drawing with Trace. */
export function sampled(f: (x: number) => number, a: number, b: number, n = 240): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return { x, y: f(x) };
  });
}

/** An open path through points. */
export function Trace({ pts, s, cls = "", width = 2 }: { pts: Pt[]; s: GeoScale; cls?: string; width?: number }) {
  return <polyline points={pts.map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={width} strokeLinejoin="round" className={cls} />;
}

export function Poly({ pts, s, cls = "", fill = "none", opacity = 1, width = 2 }: { pts: Pt[]; s: GeoScale; cls?: string; fill?: string; opacity?: number; width?: number }) {
  return (
    <polygon
      points={pts.map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")}
      fill={fill}
      fillOpacity={opacity}
      stroke="currentColor"
      strokeWidth={width}
      strokeLinejoin="round"
      className={cls}
    />
  );
}

export function Circ({ c, r, s, cls = "", width = 1.5, dash }: { c: Pt; r: number; s: GeoScale; cls?: string; width?: number; dash?: string }) {
  return <circle cx={s.x(c.x)} cy={s.y(c.y)} r={Math.max(0, r * s.k)} fill="none" stroke="currentColor" strokeWidth={width} strokeDasharray={dash} className={cls} />;
}

/** An arc marking the angle at vertex v from ray v→a to ray v→b (the one under 180°), with an optional label. */
export function AngleMark({ v, a, b, s, r = 26, cls = "", label, right = false }: { v: Pt; a: Pt; b: Pt; s: GeoScale; r?: number; cls?: string; label?: string; right?: boolean }) {
  const ta = Math.atan2(a.y - v.y, a.x - v.x);
  const tb = Math.atan2(b.y - v.y, b.x - v.x);
  let d = tb - ta;
  while (d <= -Math.PI) d += 2 * Math.PI;
  while (d > Math.PI) d -= 2 * Math.PI;
  const rr = r / s.k;
  const p0 = { x: v.x + rr * Math.cos(ta), y: v.y + rr * Math.sin(ta) };
  const p1 = { x: v.x + rr * Math.cos(ta + d), y: v.y + rr * Math.sin(ta + d) };
  const mid = ta + d / 2;
  const lp = { x: v.x + (rr + 16 / s.k) * Math.cos(mid), y: v.y + (rr + 16 / s.k) * Math.sin(mid) };
  if (right) {
    const q = 12 / s.k;
    const ua = { x: Math.cos(ta) * q, y: Math.sin(ta) * q };
    const ub = { x: Math.cos(tb) * q, y: Math.sin(tb) * q };
    const c1 = add(v, ua);
    const c2 = add(add(v, ua), ub);
    const c3 = add(v, ub);
    return (
      <polyline
        points={[c1, c2, c3].map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        className={cls}
      />
    );
  }
  // In screen space y is flipped, so a positive mathematical turn is a negative sweep on screen.
  const sweep = d > 0 ? 0 : 1;
  return (
    <g className={cls}>
      <path d={`M ${s.x(p0.x)} ${s.y(p0.y)} A ${r} ${r} 0 0 ${sweep} ${s.x(p1.x)} ${s.y(p1.y)}`} fill="none" stroke="currentColor" strokeWidth={1.5} />
      {label ? (
        <text x={s.x(lp.x)} y={s.y(lp.y) + 4} className="geo-small" textAnchor="middle">
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function Label({ p, s, children, cls = "", dx = 0, dy = 0, anchor = "middle" }: { p: Pt; s: GeoScale; children: ReactNode; cls?: string; dx?: number; dy?: number; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={s.x(p.x) + dx} y={s.y(p.y) + dy} className={`geo-small ${cls}`} textAnchor={anchor}>
      {children}
    </text>
  );
}

/** A unique id for SVG definitions such as clip paths. */
export function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

// Vector arithmetic and measurement.
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (a: Pt, t: number): Pt => ({ x: a.x * t, y: a.y * t });
export const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
export const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;

/** The measure in degrees of the angle at v between rays v→a and v→b, from 0 to 180. */
export function angleAt(v: Pt, a: Pt, b: Pt): number {
  const u = sub(a, v);
  const w = sub(b, v);
  const c = dot(u, w) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

/** Twice the signed area of triangle abc: positive when a, b, c turn anticlockwise. */
export const orient = (a: Pt, b: Pt, c: Pt) => cross(sub(b, a), sub(c, a));

export function triangleArea(a: Pt, b: Pt, c: Pt) {
  return Math.abs(orient(a, b, c)) / 2;
}

/** Where line a1a2 meets line b1b2, or null if they are parallel. */
export function meet(a1: Pt, a2: Pt, b1: Pt, b2: Pt): Pt | null {
  const d1 = sub(a2, a1);
  const d2 = sub(b2, b1);
  const den = cross(d1, d2);
  if (Math.abs(den) < 1e-9) return null;
  const t = cross(sub(b1, a1), d2) / den;
  return add(a1, scale(d1, t));
}

/** The foot of the perpendicular from p to line ab. */
export function foot(p: Pt, a: Pt, b: Pt): Pt {
  const d = sub(b, a);
  const t = dot(sub(p, a), d) / dot(d, d);
  return add(a, scale(d, t));
}

/** Rotate p about c by t degrees anticlockwise. */
export function rotate(p: Pt, c: Pt, t: number): Pt {
  const r = (t * Math.PI) / 180;
  const d = sub(p, c);
  return { x: c.x + d.x * Math.cos(r) - d.y * Math.sin(r), y: c.y + d.x * Math.sin(r) + d.y * Math.cos(r) };
}

export function circumcentre(a: Pt, b: Pt, c: Pt): Pt | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-9) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  return {
    x: (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d,
    y: (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d,
  };
}

/** A number for a reader: at most `places` decimals, minus written as −. */
export function f(n: number, places = 2): string {
  const r = Math.round(n * 10 ** places) / 10 ** places;
  const t = Object.is(r, -0) ? "0" : String(r);
  return t.replace("-", "−");
}

export function fmtPt(p: Pt, places = 2) {
  return `${f(p.x, places)}, ${f(p.y, places)}`;
}

/** Keep a point at least `gap` units from each of the others, so a figure never collapses. */
export function apart(q: Pt, others: Pt[], gap = 0.5): Pt {
  for (const o of others) {
    const d = dist(q, o);
    if (d < gap) {
      const u = d < 1e-9 ? { x: 1, y: 0 } : scale(sub(q, o), 1 / d);
      q = add(o, scale(u, gap));
    }
  }
  return q;
}
