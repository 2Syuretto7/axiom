"use client";

import { useState, type ReactNode } from "react";
import { Stepper } from "./parts";

/** Projects a point of space to the screen, with its depth (larger is nearer the viewer). */
export type Projector = (x: number, y: number, z: number) => [number, number, number];

/** The viewing angles of a 3D figure, in degrees, with the steppers that turn it. */
export function useView(az0 = 35, el0 = 20) {
  const [az, setAz] = useState(az0);
  const [el, setEl] = useState(el0);
  const controls = (
    <>
      <Stepper label="turn" value={az} min={-180} max={180} step={15} onChange={setAz} format={(n) => `${n}°`} />
      <Stepper label="tilt" value={el} min={-75} max={75} step={15} onChange={setEl} format={(n) => `${n}°`} />
    </>
  );
  return { az, el, controls };
}

/** Axes x, y, z (z up) seen from the angles az and el; children draw through the projector. */
export function Plot3D({
  range,
  az,
  el,
  width = 480,
  height = 400,
  label,
  axisNames = ["x", "y", "z"],
  children,
}: {
  range: number;
  az: number;
  el: number;
  width?: number;
  height?: number;
  label: string;
  axisNames?: [string, string, string];
  children: (p: Projector) => ReactNode;
}) {
  const a = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  const k = (0.3 * Math.min(width, height)) / range;
  const P: Projector = (x, y, z) => {
    // Turn about the vertical axis, then tip towards the viewer.
    const x1 = x * Math.cos(a) - y * Math.sin(a);
    const y1 = x * Math.sin(a) + y * Math.cos(a);
    const Y = z * Math.cos(e) - y1 * Math.sin(e);
    const depth = y1 * Math.cos(e) + z * Math.sin(e);
    return [width / 2 + k * x1, height / 2 - k * Y, -depth];
  };
  const axes: [number, number, number][] = [
    [range, 0, 0],
    [0, range, 0],
    [0, 0, range],
  ];
  const [ox, oy] = P(0, 0, 0);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: width }}>
      {axes.map((v, i) => {
        const [x0, y0] = P(-v[0], -v[1], -v[2]);
        const [x1, y1] = P(v[0], v[1], v[2]);
        return (
          <g key={i}>
            <line x1={x0} y1={y0} x2={ox} y2={oy} stroke="currentColor" opacity={0.2} strokeDasharray="3 3" />
            <line x1={ox} y1={oy} x2={x1} y2={y1} stroke="currentColor" opacity={0.5} />
            <text x={x1 + (x1 - ox) * 0.06} y={y1 + (y1 - oy) * 0.06 + 4} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.7}>
              {axisNames[i]}
            </text>
          </g>
        );
      })}
      {children(P)}
    </svg>
  );
}

/** An arrow from a to b in space. */
export function Arrow3({ p, a, b, color, width = 2.4, dash }: { p: Projector; a: number[]; b: number[]; color: string; width?: number; dash?: string }) {
  const [X0, Y0] = p(a[0], a[1], a[2]);
  const [X1, Y1] = p(b[0], b[1], b[2]);
  const L = Math.hypot(X1 - X0, Y1 - Y0);
  if (L < 1) return <circle cx={X1} cy={Y1} r={3} fill={color} />;
  const ux = (X1 - X0) / L;
  const uy = (Y1 - Y0) / L;
  const h = Math.min(10, L / 2);
  const p1 = `${X1 - h * ux + 0.5 * h * uy},${Y1 - h * uy - 0.5 * h * ux}`;
  const p2 = `${X1 - h * ux - 0.5 * h * uy},${Y1 - h * uy + 0.5 * h * ux}`;
  return (
    <g>
      <line x1={X0} y1={Y0} x2={X1 - 0.8 * h * ux} y2={Y1 - 0.8 * h * uy} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={`${X1},${Y1} ${p1} ${p2}`} fill={color} />
    </g>
  );
}

/** A filled polygon through points of space. */
export function Face({ p, pts, color, opacity = 0.18 }: { p: Projector; pts: number[][]; color: string; opacity?: number }) {
  const d = pts.map((v) => p(v[0], v[1], v[2]).slice(0, 2).join(",")).join(" ");
  return <polygon points={d} fill={color} fillOpacity={opacity} stroke={color} strokeOpacity={0.5} strokeWidth={1} />;
}

/**
 * The part of the plane n·x = c inside the cube |x|, |y|, |z| ≤ r, as a polygon (empty if it misses).
 * Used to draw the row picture of three equations.
 */
export function planePatch(n: number[], c: number, r: number): number[][] {
  const pts: number[][] = [];
  const corners = [-r, r];
  // Intersect the plane with the 12 edges of the cube.
  for (let axis = 0; axis < 3; axis++) {
    const [i, j] = [0, 1, 2].filter((t) => t !== axis);
    for (const u of corners)
      for (const v of corners) {
        if (Math.abs(n[axis]) < 1e-12) continue;
        const pt = [0, 0, 0];
        pt[i] = u;
        pt[j] = v;
        const t = (c - n[i] * u - n[j] * v) / n[axis];
        if (t >= -r - 1e-9 && t <= r + 1e-9) {
          pt[axis] = t;
          pts.push(pt);
        }
      }
  }
  if (pts.length < 3) return [];
  // Order the points around their centre, in the plane.
  const m = [0, 1, 2].map((k) => pts.reduce((s, v) => s + v[k], 0) / pts.length);
  const len = Math.hypot(n[0], n[1], n[2]);
  const nn = n.map((x) => x / len);
  const a = Math.abs(nn[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  const u = [nn[1] * a[2] - nn[2] * a[1], nn[2] * a[0] - nn[0] * a[2], nn[0] * a[1] - nn[1] * a[0]];
  const w = [nn[1] * u[2] - nn[2] * u[1], nn[2] * u[0] - nn[0] * u[2], nn[0] * u[1] - nn[1] * u[0]];
  const ang = (v: number[]) => {
    const d = v.map((x, k) => x - m[k]);
    return Math.atan2(d[0] * w[0] + d[1] * w[1] + d[2] * w[2], d[0] * u[0] + d[1] * u[1] + d[2] * u[2]);
  };
  const unique = pts.filter((v, k) => pts.findIndex((o) => Math.hypot(o[0] - v[0], o[1] - v[1], o[2] - v[2]) < 1e-6) === k);
  return unique.sort((x, y) => ang(x) - ang(y));
}
