"use client";

import { useState, type ReactNode } from "react";
import { Controls, Stepper } from "./parts";

export type P3 = [number, number, number];
export type Proj = {
  /** Screen position of a point in space. */
  at: (p: P3) => { x: number; y: number };
  /** Distance towards the viewer, for ordering what is drawn on top. */
  depth: (p: P3) => number;
  /** An SVG path through points in space. */
  path: (ps: P3[], close?: boolean) => string;
  /** Pixels per unit. */
  scale: number;
};

/** A rotatable view of three-dimensional space (orthographic projection), with labelled axes. Children draw in space coordinates through the projection. */
export function SpaceView({
  R,
  label,
  size = 420,
  axes = true,
  initialTurn = 30,
  initialTilt = 20,
  children,
}: {
  R: number;
  label: string;
  size?: number;
  axes?: boolean;
  initialTurn?: number;
  initialTilt?: number;
  children: (p: Proj) => ReactNode;
}) {
  const [turn, setTurn] = useState(initialTurn);
  const [tilt, setTilt] = useState(initialTilt);
  const az = (turn * Math.PI) / 180;
  const el = (tilt * Math.PI) / 180;
  const e1: P3 = [-Math.sin(az), Math.cos(az), 0];
  const e2: P3 = [-Math.sin(el) * Math.cos(az), -Math.sin(el) * Math.sin(az), Math.cos(el)];
  const e3: P3 = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
  const scale = size / (2.5 * R);
  const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const at = (p: P3) => ({ x: size / 2 + scale * dot(p, e1), y: size / 2 - scale * dot(p, e2) });
  const depth = (p: P3) => dot(p, e3);
  const path = (ps: P3[], close = false) => {
    let d = "";
    let pen = false;
    for (const p of ps) {
      if (!p.every(Number.isFinite)) { pen = false; continue; }
      const q = at(p);
      d += `${pen ? "L" : "M"}${q.x.toFixed(1)},${q.y.toFixed(1)}`;
      pen = true;
    }
    return close && d ? d + "Z" : d;
  };
  const proj: Proj = { at, depth, path, scale };
  const ends: { p: P3; name: string }[] = [
    { p: [R, 0, 0], name: "x" },
    { p: [0, R, 0], name: "y" },
    { p: [0, 0, R], name: "z" },
  ];
  return (
    <>
      <Controls>
        <Stepper label="turn" value={turn} min={-180} max={180} step={15} onChange={setTurn} format={(v) => `${v}°`} />
        <Stepper label="tilt" value={tilt} min={-30} max={90} step={10} onChange={setTilt} format={(v) => `${v}°`} />
      </Controls>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} style={{ width: "100%", maxWidth: size }}>
        {axes
          ? ends.map(({ p, name }) => {
              const a = at([-p[0], -p[1], -p[2]]);
              const b = at(p);
              const t = at([p[0] * 1.08, p[1] * 1.08, p[2] * 1.08]);
              return (
                <g key={name}>
                  <line x1={a.x} y1={a.y} x2={at([0, 0, 0]).x} y2={at([0, 0, 0]).y} stroke="currentColor" opacity={0.25} strokeDasharray="3 4" />
                  <line x1={at([0, 0, 0]).x} y1={at([0, 0, 0]).y} x2={b.x} y2={b.y} stroke="currentColor" opacity={0.55} />
                  <text x={t.x} y={t.y + 4} fontSize={13} textAnchor="middle" fill="currentColor" opacity={0.8} fontStyle="italic">
                    {name}
                  </text>
                </g>
              );
            })
          : null}
        {children(proj)}
      </svg>
    </>
  );
}

/** An arrow in space from a to b. */
export function Arrow3({ p, a, b, color, width = 2.4, dash }: { p: Proj; a: P3; b: P3; color: string; width?: number; dash?: string }) {
  const A = p.at(a);
  const B = p.at(b);
  const L = Math.hypot(B.x - A.x, B.y - A.y);
  if (L < 1) return <circle cx={B.x} cy={B.y} r={3} fill={color} />;
  const ux = (B.x - A.x) / L;
  const uy = (B.y - A.y) / L;
  const h = Math.min(10, L / 2);
  const p1 = `${B.x - h * ux + 0.5 * h * uy},${B.y - h * uy - 0.5 * h * ux}`;
  const p2 = `${B.x - h * ux - 0.5 * h * uy},${B.y - h * uy + 0.5 * h * ux}`;
  return (
    <g>
      <line x1={A.x} y1={A.y} x2={B.x - 0.8 * h * ux} y2={B.y - 0.8 * h * uy} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={`${B.x},${B.y} ${p1} ${p2}`} fill={color} />
    </g>
  );
}
