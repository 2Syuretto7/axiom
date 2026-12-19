"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const F = [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55];

type Pt = [number, number];

/** Lovász, exercise 4.2.9: cut an F_k × F_k square into four pieces and rearrange them into an F_(k−1) × F_(k+1) rectangle. */
export function FibonacciParadox() {
  const [k, setK] = useState(6);
  const n = F[k];
  const a = F[k - 1];
  const b = F[k - 2];
  const W = n + a;
  // square pieces (y up)
  const sq: { pts: Pt[]; c: number }[] = [
    { pts: [[0, a], [n, a], [0, n]], c: 0 },
    { pts: [[n, a], [n, n], [0, n]], c: 1 },
    { pts: [[0, 0], [a, 0], [b, a], [0, a]], c: 2 },
    { pts: [[a, 0], [n, 0], [n, a], [b, a]], c: 3 },
  ];
  const rot = (p: Pt): Pt => [W - p[0], a - p[1]];
  const lowTri: Pt[] = [[0, 0], [n, 0], [n, b]];
  const lowTrap: Pt[] = [[n, 0], [W, 0], [W, a], [n, b]];
  const rect: { pts: Pt[]; c: number }[] = [
    { pts: lowTri, c: 0 },
    { pts: lowTrap, c: 2 },
    { pts: lowTri.map(rot), c: 1 },
    { pts: lowTrap.map(rot), c: 3 },
  ];
  const sliver: Pt[] = [[0, 0], [n, b], [W, a], [a, a - b]];
  const s = Math.min(200 / n, 300 / W);
  const draw = (pts: Pt[], ox: number, h: number) => pts.map(([x, y]) => `${ox + x * s},${10 + (h - y) * s}`).join(" ");
  const fills = ["var(--link)", "var(--link)", "var(--error)", "var(--error)"];
  const ops = [0.25, 0.45, 0.25, 0.45];
  const diff = a * W - n * n;
  return (
    <Viz label="64 = 65?">
      <Controls>
        <Stepper label="square side" value={k} min={4} max={9} onChange={setK} format={(v) => String(F[v])} />
      </Controls>
      <svg viewBox={`0 0 ${n * s + W * s + 50} ${n * s + 20}`} style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto" }}>
        {sq.map((p, i) => (
          <polygon key={`s${i}`} points={draw(p.pts, 10, n)} fill={fills[p.c]} fillOpacity={ops[p.c]} stroke="currentColor" strokeWidth={1} />
        ))}
        {rect.map((p, i) => (
          <polygon key={`r${i}`} points={draw(p.pts, n * s + 40, a)} fill={fills[p.c]} fillOpacity={ops[p.c]} stroke="currentColor" strokeWidth={1} />
        ))}
        <polygon points={draw(sliver, n * s + 40, a)} fill="currentColor" fillOpacity={0.6} stroke="none" />
      </svg>
      <Readout>
        {`The ${n} × ${n} square has area ${n * n}. Its four pieces seem to fill a ${a} × ${W} rectangle of area ${a * W}. The "diagonal" of the rectangle is really two segments, of slopes ${b}/${n} ≈ ${(b / n).toFixed(4)} and ${a - b}/${a} ≈ ${((a - b) / a).toFixed(4)}, which differ slightly, so the pieces ${diff > 0 ? "leave a thin gap" : "overlap in a thin sliver"} (dark) of area 1. Indeed F(k−1)F(k+1) − F(k)² = ${a}·${W} − ${n}² = ${diff > 0 ? "+" : ""}${diff}, which is ±1 for every k.`}
      </Readout>
    </Viz>
  );
}
