"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Six lines in general position: a point on each line and its angle (screen coordinates, y downwards). */
const LINES: [number, number, number][] = [
  [138, 110, 82],
  [170, 157, 140],
  [139, 166, 120],
  [175, 159, 100],
  [169, 111, 42],
  [147, 129, 62],
];
const TOP = 10;
const BOTTOM_Y = 290;
const TILT = 0.04;
type Pt = { x: number; y: number };

function dir(i: number): Pt {
  const a = (LINES[i][2] * Math.PI) / 180;
  return { x: Math.cos(a), y: Math.sin(a) };
}

function meet(i: number, j: number): Pt {
  const [x1, y1] = LINES[i];
  const [x2, y2] = LINES[j];
  const d1 = dir(i);
  const d2 = dir(j);
  const den = d1.x * d2.y - d1.y * d2.x;
  const t = ((x2 - x1) * d2.y - (y2 - y1) * d2.x) / den;
  return { x: x1 + t * d1.x, y: y1 + t * d1.y };
}

/** Where a line meets the horizontal y = c. */
function atY(i: number, c: number): Pt {
  const [x, y] = LINES[i];
  const d = dir(i);
  const t = (c - y) / d.y;
  return { x: x + t * d.x, y: c };
}

const hits0 = LINES.map((_, i) => atY(i, BOTTOM_Y).x);
const LEFT = Math.min(...hits0) - 30;
const RIGHT = Math.max(...hits0) + 30;
/** The bottom edge tilts: its left end is lowest. */
const bottomAt = (x: number) => BOTTOM_Y + TILT * (RIGHT - x);

/** Where a line meets the tilted bottom edge. */
function bottomHit(i: number): Pt {
  let p = atY(i, BOTTOM_Y);
  for (let k = 0; k < 20; k++) p = atY(i, bottomAt(p.x));
  return p;
}

/** Lovász 11.2, second proof: every region has one lowest point, and the lowest points are easy to count. */
export function LowestPoints() {
  const [n, setN] = useState(3);
  const cross: Pt[] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) cross.push(meet(i, j));
  const hits = Array.from({ length: n }, (_, i) => bottomHit(i));
  const corner = { x: LEFT, y: bottomAt(LEFT) };
  const h = bottomAt(LEFT) + 12;
  const total = cross.length + hits.length + 1;
  return (
    <Viz label="Lowest points of the regions">
      <Controls>
        <Stepper label="lines" value={n} min={0} max={6} onChange={setN} />
      </Controls>
      <svg viewBox={`${LEFT - 8} 0 ${RIGHT - LEFT + 16} ${h}`} style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }} role="img" aria-label="lines on a blackboard with the lowest point of each region marked">
        <polygon
          points={`${LEFT},${TOP} ${RIGHT},${TOP} ${RIGHT},${bottomAt(RIGHT)} ${LEFT},${bottomAt(LEFT)}`}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.5}
        />
        {Array.from({ length: n }, (_, i) => {
          const a = atY(i, TOP);
          const b = hits[i];
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={i === n - 1 ? "var(--link)" : "currentColor"} strokeWidth={i === n - 1 ? 2.2 : 1.3} />;
        })}
        {cross.map((p, k) => (
          <circle key={`c${k}`} cx={p.x} cy={p.y} r={4.5} fill="var(--error)" />
        ))}
        {hits.map((p, k) => (
          <circle key={`h${k}`} cx={p.x} cy={p.y} r={4.5} fill="var(--link)" />
        ))}
        <circle cx={corner.x} cy={corner.y} r={5} fill="currentColor" />
      </svg>
      <Readout>
        {n} lines: {cross.length} crossing points (red) + {hits.length} points on the bottom edge (blue) + 1 corner = {total} regions, and 1 + n + n(n − 1)/2 = {1 + n + (n * (n - 1)) / 2}
        {n > 0 ? `. The newest line (blue) crosses ${n - 1} others, so it passes through ${n} regions and cuts each in two.` : "."}
      </Readout>
    </Viz>
  );
}
