"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const TONE = ["tone-a", "tone-b", "tone-c", "tone-e", "tone-d"];
const mod = (k: number, n: number) => ((k % n) + n) % n;
/** The part of a convex polygon where g is not negative. */
function cut(poly: Pt[], g: (p: Pt) => number): Pt[] {
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const [u, v] = [g(p), g(q)];
    const out = u >= 0 ? [p] : [];
    if (u * v < 0) out.push({ x: p.x + ((q.x - p.x) * u) / (u - v), y: p.y + ((q.y - p.y) * u) / (u - v) });
    return out;
  });
}
const area = (p: Pt[]) => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a.x * b.y - a.y * b.x; }, 0)) / 2;
const SQUARE: Pt[] = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
/** Lifting (x, y) -> exp 2 pi i (ax + by) from the torus through z -> z^n. */
export function LiftOnTorus() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [n, setN] = useState(2);
  const bands = Array.from({ length: 21 }, (_, i) => i - 10).map((k) => ({ k, p: cut(cut(SQUARE, (q) => a * q.x + b * q.y - k), (q) => k + 1 - a * q.x - b * q.y) })).filter((c) => c.p.length > 2 && area(c.p) > 1e-9);
  const okA = mod(a, n) === 0;
  const okB = mod(b, n) === 0;
  const m = (k: number) => String(k).replace("-", "−");
  return (
    <Viz label="does the map lift?">
      <Controls>
        <Stepper label="a" value={a} min={-4} max={4} onChange={setA} />
        <Stepper label="b" value={b} min={-4} max={4} onChange={setB} />
        <Stepper label="sheets n" value={n} min={1} max={5} onChange={setN} />
      </Controls>
      <Stage xmin={-0.2} xmax={1.2} ymin={-0.14} ymax={1.14} width={440} label="The unit square, coloured by the sheet on which the lifting lies">
        {(s) => (
          <>
            {bands.map(({ k, p }) => <Poly key={k} pts={p} s={s} cls={TONE[mod(k, n)]} fill="currentColor" opacity={0.32} width={1} />)}
            {bands.filter((c) => area(c.p) > 0.012).map(({ k, p }) => <Label key={k} p={{ x: p.reduce((t, q) => t + q.x, 0) / p.length, y: p.reduce((t, q) => t + q.y, 0) / p.length }} s={s}>{mod(k, n) + 1}</Label>)}
            {[0, 1].map((x) => <Seg key={`v${x}`} a={{ x, y: 0 }} b={{ x, y: 1 }} s={s} cls={okA ? "tone-b" : "tone-c"} width={4} />)}
            {[0, 1].map((y) => <Seg key={`h${y}`} a={{ x: 0, y }} b={{ x: 1, y }} s={s} cls={okB ? "tone-b" : "tone-c"} width={4} dash="9 5" />)}
            <circle cx={s.x(0)} cy={s.y(0)} r={6} fill="currentColor" />
          </>
        )}
      </Stage>
      <Readout>{`The loop along the bottom goes ${m(a)} times round the circle, the loop up the side ${m(b)} times. ${okA ? "Left and right sides fit." : `From left to right the sheet moves by ${mod(a, n)}: no fit.`} ${okB ? "Bottom and top fit." : `From bottom to top it moves by ${mod(b, n)}: no fit.`} ${okA && okB ? `The map lifts through z^${n}, since ${n} divides ${m(a)} and ${m(b)}.` : `There is no lifting through z^${n}.`}`}</Readout>
    </Viz>
  );
}
