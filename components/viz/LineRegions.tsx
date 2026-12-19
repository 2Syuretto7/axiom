"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Mode = "general" | "parallel" | "pencil";
type Line = { a: number; b: number; c: number }; // a x + b y = c, with a² + b² = 1

function makeLines(n: number, mode: Mode): Line[] {
  const out: Line[] = [];
  for (let i = 0; i < n; i++) {
    if (mode === "general") {
      const t = (i * 0.9 * Math.PI) / Math.max(n, 1) + 0.3;
      out.push({ a: Math.cos(t), b: Math.sin(t), c: 1 });
    } else if (mode === "parallel") {
      const k = Math.floor(i / 2);
      const t = (k * 0.9 * Math.PI) / Math.max(Math.ceil(n / 2), 1) + 0.3;
      out.push({ a: Math.cos(t), b: Math.sin(t), c: i % 2 === 0 ? 1 : -1 });
    } else {
      const t = (i * Math.PI) / Math.max(n, 1) + 0.3;
      out.push({ a: Math.cos(t), b: Math.sin(t), c: 0 });
    }
  }
  return out;
}

/** Intersection points with the number of lines through each. */
function crossings(ls: Line[]): { x: number; y: number; k: number }[] {
  const pts: { x: number; y: number; set: Set<number> }[] = [];
  for (let i = 0; i < ls.length; i++)
    for (let j = i + 1; j < ls.length; j++) {
      const p = ls[i];
      const q = ls[j];
      const det = p.a * q.b - p.b * q.a;
      if (Math.abs(det) < 1e-9) continue;
      const x = (p.c * q.b - p.b * q.c) / det;
      const y = (p.a * q.c - p.c * q.a) / det;
      const hit = pts.find((r) => Math.hypot(r.x - x, r.y - y) < 1e-6);
      if (hit) {
        hit.set.add(i);
        hit.set.add(j);
      } else pts.push({ x, y, set: new Set([i, j]) });
    }
  return pts.map((p) => ({ x: p.x, y: p.y, k: p.set.size }));
}

/** n lines cut the plane; regions = 1 + n + Σ (lines through a crossing − 1). General position gives n(n+1)/2 + 1. */
export function LineRegions() {
  const [n, setN] = useState(4);
  const [mode, setMode] = useState<Mode>("general");
  const ls = makeLines(n, mode);
  const pts = crossings(ls);
  const regions = 1 + n + pts.reduce((s, p) => s + p.k - 1, 0);
  const best = (n * (n + 1)) / 2 + 1;
  const R = Math.max(3, ...pts.map((p) => Math.max(Math.abs(p.x), Math.abs(p.y)) * 1.15));
  const S = 360;
  const sx = (x: number) => S / 2 + (x / R) * (S / 2);
  const sy = (y: number) => S / 2 - (y / R) * (S / 2);
  const seg = (l: Line) => {
    // a point on the line and its direction, extended past the window
    const px = l.a * l.c;
    const py = l.b * l.c;
    const dx = -l.b;
    const dy = l.a;
    const L = 3 * R;
    return { x1: sx(px - dx * L), y1: sy(py - dy * L), x2: sx(px + dx * L), y2: sy(py + dy * L) };
  };
  return (
    <Viz label="lines in the plane">
      <Controls>
        <Stepper label="lines n" value={n} min={0} max={10} onChange={setN} />
        <Choice
          label="arrangement"
          value={mode}
          onChange={setMode}
          options={[
            { value: "general", label: "general position" },
            { value: "parallel", label: "parallel pairs" },
            { value: "pencil", label: "all through one point" },
          ]}
        />
      </Controls>
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${n} lines dividing the plane into ${regions} regions`} style={{ width: "100%", maxWidth: S }}>
        <defs>
          <clipPath id="line-regions-clip">
            <rect x={0} y={0} width={S} height={S} />
          </clipPath>
        </defs>
        <rect x={0.5} y={0.5} width={S - 1} height={S - 1} fill="none" stroke="currentColor" opacity={0.2} />
        <g clipPath="url(#line-regions-clip)">
          {ls.map((l, i) => {
            const s = seg(l);
            return <line key={i} {...s} stroke={i === n - 1 ? "var(--link)" : "currentColor"} strokeWidth={i === n - 1 ? 2 : 1} opacity={0.85} />;
          })}
          {pts.map((p, i) => (
            <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={p.k > 2 ? 5 : 3} fill="currentColor" />
          ))}
        </g>
      </svg>
      <Readout>
        {n === 0
          ? "No lines: one region, the whole plane."
          : `${n} line${n === 1 ? "" : "s"} meet in ${pts.length} crossing point${pts.length === 1 ? "" : "s"} and cut the plane into ${regions} regions. The newest line (highlighted) is split into ${1 + crossingsOn(ls, n - 1)} pieces, and each piece splits one old region in two. The most n lines can make is n(n+1)/2 + 1 = ${best}${regions === best ? ", reached here." : `; this arrangement falls short by ${best - regions}.`}`}
      </Readout>
    </Viz>
  );
}

function crossingsOn(ls: Line[], idx: number): number {
  if (idx < 0) return 0;
  const prior = ls.slice(0, idx + 1);
  const pts = crossings(prior);
  // points on the newest line among the earlier lines: count distinct ones
  const l = ls[idx];
  return pts.filter((p) => Math.abs(l.a * p.x + l.b * p.y - l.c) < 1e-6).length;
}
