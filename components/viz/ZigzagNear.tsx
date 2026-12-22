"use client";

import { useState } from "react";
import { Poly, sampled, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const h = (x: number) => 0.5 + 0.28 * Math.sin(5.2 * x) - 0.15 * x;
/** A smooth function plus a low zigzag: hardly changed, but steep everywhere. */
export function ZigzagNear() {
  const [e, setE] = useState(4);
  const [m, setM] = useState(32);
  const eps = e / 100;
  const tri = (t: number) => { const r = t - Math.floor(t); return r < 0.25 ? 4 * r : r < 0.75 ? 2 - 4 * r : 4 * r - 4; };
  const f = (x: number) => h(x) + eps * tri(m * x);
  const d = 1 / (8 * m);
  const slopes = Array.from({ length: 1201 }, (_, i) => i / 1200).map((x) => Math.max(...[d, -d].filter((k) => x + k >= 0 && x + k <= 1).map((k) => Math.abs(f(x + k) - f(x)) / d)));
  const pts = Array.from({ length: 4 * m + 1 }, (_, i) => i / (4 * m)).flatMap((x) => [x, x + d]).filter((x) => x <= 1).map((x) => ({ x, y: f(x) }));
  return (
    <Viz label="a zigzag near a smooth function">
      <Controls>
        <Stepper label="height of the zigzag" value={e} min={0} max={10} onChange={setE} format={(v) => (v / 100).toFixed(2)} />
        <Stepper label="number of teeth" value={m} min={4} max={120} step={4} onChange={setM} />
      </Controls>
      <Stage xmin={-0.02} xmax={1.02} ymin={0} ymax={1} width={560} label="The function h and the function with the zigzag">
        {(s) => (
          <>
            <Poly pts={[...sampled((x) => h(x) + eps, 0, 1, 200), ...sampled((x) => h(x) - eps, 0, 1, 200).reverse()]} s={s} cls="tone-a" fill="currentColor" opacity={0.15} width={0} />
            <Trace pts={sampled(h, 0, 1, 200)} s={s} cls="tone-a" width={2} />
            <Trace pts={pts} s={s} cls="tone-c" width={1.6} />
          </>
        )}
      </Stage>
      <Readout>{`Distance from h: ${eps.toFixed(2)}. Step d = ${d.toFixed(4)}: at every x one of the two secants to x + d and x − d has a slope of at least ${Math.min(...slopes).toFixed(1)}. More teeth make this number as large as you like, and the distance from h stays the same.`}</Readout>
    </Viz>
  );
}
