"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const A1: Pt[] = [{ x: -3, y: -1.2 }, { x: -0.9, y: -1.6 }, { x: -0.6, y: 0.4 }, { x: -2, y: 0.2 }, { x: -2.3, y: 1.5 }, { x: -3.2, y: 1 }];
const A2: Pt[] = [{ x: 0.7, y: 0.3 }, { x: 2.9, y: -0.9 }, { x: 3.3, y: 0.9 }, { x: 1.7, y: 1.8 }];
const area = (P: Pt[]) => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p.x * q.y - q.x * p.y; }, 0)) / 2;
/** The part of P where the point times n is at least c. */
const cut = (P: Pt[], n: Pt, c: number): Pt[] => P.flatMap((p, i) => {
  const q = P[(i + 1) % P.length];
  const [u, v] = [p.x * n.x + p.y * n.y - c, q.x * n.x + q.y * n.y - c];
  const w = u / (u - v);
  const m = { x: p.x + (q.x - p.x) * w, y: p.y + (q.y - p.y) * w };
  return u >= 0 ? (v >= 0 ? [p] : [p, m]) : v >= 0 ? [m] : [];
});
/** For each direction one line halves the left region. Turn it until it halves the right one too. */
export function TwoHalves() {
  const [deg, setDeg] = useState(60);
  const n = { x: Math.cos((deg * Math.PI) / 180), y: Math.sin((deg * Math.PI) / 180) };
  let [lo, hi] = [-6, 6];
  for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (area(cut(A1, n, c)) > area(A1) / 2) lo = c; else hi = c; }
  const [h1, h2] = [cut(A1, n, lo), cut(A2, n, lo)];
  const share = area(h2) / area(A2);
  const foot = { x: n.x * lo, y: n.y * lo };
  const end = (k: number): Pt => ({ x: foot.x - n.y * k, y: foot.y + n.x * k });
  return (
    <Viz label="one line for two regions">
      <Controls>
        <Stepper label="direction in degrees" value={deg} min={0} max={180} step={5} onChange={setDeg} />
      </Controls>
      <Stage xmin={-3.9} xmax={3.9} ymin={-2.2} ymax={2.3} width={580} label="Two regions and a line that halves the left one">
        {(s) => (
          <>
            {[A1, A2].map((P, i) => <Poly key={i} pts={P} s={s} width={1.8} />)}
            {[h1, h2].map((P, i) => P.length > 2 && <Poly key={`h${i}`} pts={P} s={s} cls="tone-a" fill="currentColor" opacity={0.28} width={0} />)}
            <Seg a={end(-9)} b={end(9)} s={s} cls="tone-c" width={2.6} />
            <Seg a={foot} b={{ x: foot.x + 0.5 * n.x, y: foot.y + 0.5 * n.y }} s={s} cls="tone-a" width={2.6} />
            <Label p={{ x: -3.4, y: -1.5 }} s={s}>A₁</Label>
            <Label p={{ x: 3.3, y: -1.1 }} s={s}>A₂</Label>
          </>
        )}
      </Stage>
      <Readout>{`Blue side: 50.0 per cent of A₁ and ${(100 * share).toFixed(1)} per cent of A₂. ${Math.abs(share - 0.5) < 0.03 ? "Almost fair for both." : deg === 0 || deg === 180 ? "At 0 and at 180 degrees the line is the same and the sides are exchanged." : "Keep turning until the second number is 50."}`}</Readout>
    </Viz>
  );
}
