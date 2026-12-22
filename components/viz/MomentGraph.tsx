"use client";

import { useState } from "react";
import { Dot, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

type P3 = [number, number, number];
/** Points on the curve (t, t², t³), all joined by segments, seen from any side. */
export function MomentGraph() {
  const [n, setN] = useState(5);
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const pts = Array.from({ length: n }, (_, i) => { const t = -1 + (2 * i) / (n - 1); return [t, t * t - 0.5, t * t * t] as P3; });
  const A = (a * Math.PI) / 12;
  const B = (b * Math.PI) / 12;
  const see = ([x, y, z]: P3): Pt => { const u = x * Math.cos(A) - y * Math.sin(A); const v = x * Math.sin(A) + y * Math.cos(A); return { x: u, y: z * Math.cos(B) + v * Math.sin(B) }; };
  const q = pts.map(see);
  const edges = q.flatMap((_, i) => q.slice(i + 1).map((__, j) => [i, i + 1 + j]));
  const cr: Pt[] = [];
  edges.forEach(([i, j], k) => edges.slice(k + 1).forEach(([u, v]) => {
    if (i === u || i === v || j === u || j === v) return;
    const [p, r, o, w] = [q[i], q[j], q[u], q[v]];
    const d = (r.x - p.x) * (w.y - o.y) - (r.y - p.y) * (w.x - o.x);
    if (Math.abs(d) < 1e-9) return;
    const s = ((o.x - p.x) * (w.y - o.y) - (o.y - p.y) * (w.x - o.x)) / d;
    const t = ((o.x - p.x) * (r.y - p.y) - (o.y - p.y) * (r.x - p.x)) / d;
    if (s > 0.001 && s < 0.999 && t > 0.001 && t < 0.999) cr.push({ x: p.x + s * (r.x - p.x), y: p.y + s * (r.y - p.y) });
  }));
  const curvePts = Array.from({ length: 81 }, (_, i) => { const t = -1 + i / 40; return see([t, t * t - 0.5, t * t * t]); });
  return (
    <Viz label="all edges between points of a space curve">
      <Controls>
        <Stepper label="points" value={n} min={3} max={8} onChange={setN} />
        <Stepper label="turn" value={a} min={0} max={24} onChange={setA} format={(v) => `${v * 15}°`} />
        <Stepper label="tilt" value={b} min={-6} max={6} onChange={setB} format={(v) => `${v * 15}°`} />
      </Controls>
      <Stage xmin={-1.6} xmax={1.6} ymin={-1.75} ymax={1.75} width={500} label="The points and edges, seen from one side">
        {(s) => (
          <>
            <Trace pts={curvePts} s={s} width={1} />
            {edges.map(([i, j]) => <Seg key={`${i}-${j}`} a={q[i]} b={q[j]} s={s} cls="tone-a" width={2.2} />)}
            {cr.map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={6} fill="none" stroke="var(--error)" strokeWidth={1.8} />)}
            {q.map((p, i) => <Dot key={i} p={p} s={s} name={`${i + 1}`} />)}
          </>
        )}
      </Stage>
      <Readout>{`${edges.length} edges. In this view ${cr.length} pair${cr.length === 1 ? "" : "s"} of edges seem${cr.length === 1 ? "s" : ""} to cross; in space none of them meet, since no plane contains four points of the curve.`}</Readout>
    </Viz>
  );
}
