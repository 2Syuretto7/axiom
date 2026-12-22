"use client";

import { useState } from "react";
import { Circ, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const KIND: Record<string, { label: string; m: number; r: number }> = {
  eight: { label: "figure eight", m: 1, r: 1 },
  bar: { label: "two circles and a segment", m: 1.2, r: 0.8 },
  theta: { label: "theta", m: 1.05, r: 0 },
};
const BIG = 2.15;
/** The end position of a point under the squeeze. */
const goal = (p: Pt, kind: string): Pt => {
  const { m, r } = KIND[kind];
  const sx = p.x < 0 ? -1 : 1;
  const X = Math.abs(p.x);
  const back = (q: Pt): Pt => ({ x: sx * q.x, y: q.y });
  const v = { x: X - m, y: p.y };
  const d = Math.hypot(v.x, v.y) || 1;
  if (kind === "theta") {
    const [ux, uy] = [v.x / d, v.y / d];
    const b = m * ux;
    const out = -b + Math.sqrt(b * b + BIG * BIG - m * m);
    const wall = ux < 0 ? -m / ux : Infinity;
    const k = Math.min(out, wall);
    return back({ x: m + ux * k, y: uy * k });
  }
  if (d <= r) return back({ x: m + (r * v.x) / d, y: (r * v.y) / d });
  if (X >= m + r) return back({ x: m + r, y: 0 });
  if (X <= m - r) return back({ x: X, y: 0 });
  return back({ x: X, y: Math.sign(p.y) * Math.sqrt(Math.max(0, r * r - v.x * v.x)) });
};
/** A disc with two holes squeezed onto three different graphs. */
export function ShrinkToGraph() {
  const [kind, setKind] = useState("eight");
  const [t, setT] = useState(0.4);
  const { m, r } = KIND[kind];
  const pts = Array.from({ length: 1521 }, (_, i) => ({ x: -2.1 + (i % 39) * 0.1105, y: -2.1 + Math.floor(i / 39) * 0.1105 })).filter((p) => Math.hypot(p.x, p.y) <= BIG && Math.hypot(Math.abs(p.x) - m, p.y) >= 0.3);
  return (
    <Viz label="squeezing a disc with two holes">
      <Controls>
        <Choice label="graph" options={Object.keys(KIND).map((v) => ({ value: v, label: KIND[v].label }))} value={kind} onChange={setKind} />
        <Stepper label="time t" value={t} min={0} max={1} step={0.1} onChange={setT} format={(v) => v.toFixed(1)} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.35} ymax={2.35} width={470} label="Points of a disc with two holes moving onto a graph">
        {(s) => (
          <>
            <g className="tone-c">
              {kind === "theta" ? <><Circ c={{ x: 0, y: 0 }} r={BIG} s={s} /><Seg a={{ x: 0, y: -BIG }} b={{ x: 0, y: BIG }} s={s} cls="tone-c" width={2} /></> : <><Circ c={{ x: -m, y: 0 }} r={r} s={s} /><Circ c={{ x: m, y: 0 }} r={r} s={s} />{kind === "bar" && <Seg a={{ x: -0.4, y: 0 }} b={{ x: 0.4, y: 0 }} s={s} cls="tone-c" width={2} />}</>}
            </g>
            {pts.map((p, i) => { const g = goal(p, kind); return <circle key={i} className="tone-a" cx={s.x(p.x + t * (g.x - p.x))} cy={s.y(p.y + t * (g.y - p.y))} r={2} fill="currentColor" />; })}
          </>
        )}
      </Stage>
      <Readout>{t === 0 ? "The disc with two holes. The red graph stands still during the whole motion." : t === 1 ? `All points have arrived on the ${KIND[kind].label === "theta" ? "theta space" : KIND[kind].label}. It is a deformation retract, so it has the same fundamental group as the disc with two holes.` : "Each point runs straight to its place on the red graph and never crosses a hole."}</Readout>
    </Viz>
  );
}
