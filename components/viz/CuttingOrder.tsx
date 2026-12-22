"use client";

import { useState } from "react";
import { Dot, Label, type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const at = (t: number): Pt => {
  const r = 1.75 - 1.45 * t + 0.1 * Math.sin(30 * t);
  return { x: 1.6 * r * Math.cos(12 * t + 2.6), y: r * Math.sin(12 * t + 2.6) };
};
/** Order on an arc: cut at q and ask in which part p lies. */
export function CuttingOrder() {
  const [p, setP] = useState(30);
  const [q, setQ] = useState(62);
  const part = (a: number, b: number) => Array.from({ length: 121 }, (_, i) => at((a + ((b - a) * i) / 120) / 100));
  return (
    <Viz label="order by cutting">
      <Controls>
        <Stepper label="place of p" value={p} min={2} max={98} step={2} onChange={setP} />
        <Stepper label="place of q" value={q} min={2} max={98} step={2} onChange={setQ} />
      </Controls>
      <Stage xmin={-3} xmax={3.2} ymin={-1.9} ymax={1.9} width={560} label="An arc from a to b, cut at q">
        {(s) => (
          <>
            <Trace pts={part(0, q)} s={s} cls="tone-a" width={3.4} />
            <Trace pts={part(q, 100)} s={s} cls="tone-c" width={3.4} />
            <circle cx={s.x(at(q / 100).x)} cy={s.y(at(q / 100).y)} r={7} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
            <Label p={at(q / 100)} s={s} dy={-16}>q</Label>
            <Dot p={at(0)} s={s} name="a" />
            <Dot p={at(1)} s={s} name="b" />
            {p !== q && <Dot p={at(p / 100)} s={s} name="p" />}
          </>
        )}
      </Stage>
      <Readout>{p === q ? "p = q: the point has been cut out." : p < q ? "p lies in the part that contains a (blue): p < q." : "p lies in the part that contains b (red): q < p."}</Readout>
    </Viz>
  );
}
