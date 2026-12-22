"use client";

import { useState } from "react";
import { Circ, Dot, Handle, Label, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const FULL = 2 * Math.PI;
const wrap = (d: number) => d - Math.round(d);
const on = (p: Pt): Pt => { const r = Math.hypot(p.x, p.y + 2.2 * 1) || 1; return { x: (1.5 * p.x) / r, y: -2.2 + (1.5 * (p.y + 2.2)) / r }; };
/** Lead a point round the circle by hand; its lifting climbs the spiral. */
export function LiftByHand() {
  const [u, setU] = useState(0);
  const [trail, setTrail] = useState<number[]>([0]);
  const go = (v: number) => {
    const w = Math.min(2.45, Math.max(-2.45, v));
    setU(w);
    setTrail([...trail.slice(-400), w]);
  };
  const move = (p: Pt) => { const a = Math.atan2(p.y + 2.2, p.x) / FULL; go(u + wrap(a - u)); };
  const base = (v: number): Pt => ({ x: 1.5 * Math.cos(FULL * v), y: -2.2 + 1.5 * Math.sin(FULL * v) });
  const helix = (v: number): Pt => ({ x: 1.5 * Math.cos(FULL * v), y: 3.1 + 0.95 * v + 0.35 * Math.sin(FULL * v) });
  const curve = Array.from({ length: 501 }, (_, i) => helix(-2.5 + i / 100));
  const closed = Math.abs(wrap(u)) < 0.012;
  return (
    <Viz label="lifting a path by hand">
      <Controls>
        <Stepper label="position of the lifting" value={u} min={-2.4} max={2.4} step={0.05} onChange={go} format={(v) => v.toFixed(2)} />
        <button type="button" className="viz-button" onClick={() => { setU(0); setTrail([0]); }}>Start again at 1</button>
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-4} ymax={5.9} width={400} label="A point on the circle below and its lifting on the spiral above">
        {(s) => (
          <>
            <Trace pts={curve} s={s} width={1.3} />
            {[-2, -1, 0, 1, 2].map((k) => <g key={k}><Dot p={helix(k)} s={s} /><Label p={{ x: 1.95, y: helix(k).y }} s={s}>{String(k).replace("-", "−")}</Label></g>)}
            <Circ c={{ x: 0, y: -2.2 }} r={1.5} s={s} />
            <Trace pts={trail.length > 1 ? Array.from({ length: 121 }, (_, i) => helix((u * i) / 120)) : [helix(0), helix(0)]} s={s} cls="tone-a" width={4} />
            <Seg a={base(u)} b={helix(u)} s={s} dash="3 5" width={1} />
            <g className="tone-a"><Dot p={helix(u)} s={s} /></g>
            <Handle p={base(u)} s={s} name="b" onMove={move} constrain={on} />
          </>
        )}
      </Stage>
      <Readout>{`The lifting stands at ${u.toFixed(2).replace("-", "−")}. ${closed ? `The path on the circle is closed again, and the lifting is on floor ${String(Math.round(u)).replace("-", "−")}: this is the degree of the loop.` : "The path on the circle is not closed at the moment."}`}</Readout>
    </Viz>
  );
}
