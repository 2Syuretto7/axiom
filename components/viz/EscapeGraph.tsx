"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, sampled, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The line without some points, lifted to the graph of 1/distance: the holes move to infinity. */
export function EscapeGraph() {
  const [n, setN] = useState(3);
  const [x, setX] = useState(1.62);
  const holes = Array.from({ length: n }, (_, i) => i + 1);
  const away = (t: number) => Math.min(...holes.map((h) => Math.abs(t - h)));
  const phi = (t: number) => 1 / away(t);
  const snap = (p: Pt): Pt => {
    const t = Math.min(6.4, Math.max(-0.4, p.x));
    const h = holes.reduce((u, v) => (Math.abs(t - v) < Math.abs(t - u) ? v : u));
    return { x: Math.abs(t - h) < 0.02 ? h + (t < h ? -0.02 : 0.02) : t, y: 0 };
  };
  const ends = [-0.5, ...holes, 6.5];
  const top = 7;
  const y = phi(x);
  return (
    <Viz label="moving the holes to infinity">
      <Controls>
        <Stepper label="points taken out" value={n} min={1} max={5} onChange={(v) => { setN(v); setX(1.62); }} />
      </Controls>
      <Stage xmin={-0.5} xmax={6.5} ymin={-0.7} ymax={top} width={560} label="The graph of one over the distance to the removed points">
        {(s) => (
          <>
            <Seg a={{ x: -0.5, y: 0 }} b={{ x: 6.5, y: 0 }} s={s} width={2} />
            {ends.slice(1).map((e, i) => {
              const l = i === 0 ? ends[0] : ends[i] + 1 / top;
              const r = i === ends.length - 2 ? e : e - 1 / top;
              return <Trace key={i} pts={sampled(phi, l, r, 120)} s={s} cls="tone-a" width={2.4} />;
            })}
            {holes.map((h) => (
              <g key={h}>
                <Seg a={{ x: h, y: 0 }} b={{ x: h, y: top }} s={s} width={1} dash="3 5" />
                <circle cx={s.x(h)} cy={s.y(0)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
              </g>
            ))}
            <Seg a={{ x, y: 0 }} b={{ x, y: Math.min(y, top) }} s={s} cls="tone-c" width={1.5} dash="4 4" />
            {y < top && <Dot p={{ x, y }} s={s} cls="tone-c" />}
            <g className="tone-c"><Handle p={{ x, y: 0 }} s={s} name="x" onMove={(p) => setX(snap(p).x)} constrain={snap} /></g>
          </>
        )}
      </Stage>
      <Readout>{`Distance to the nearest hole in the line: ${away(x).toFixed(2)}. Height on the graph: ${y.toFixed(1)}${y >= top ? " (above the picture)" : ""}. ${away(x) < 0.15 ? "Near in the line, but far away on the graph: a sequence that runs to the hole is no longer a Cauchy sequence." : "Move x towards a hole."}`}</Readout>
    </Viz>
  );
}
