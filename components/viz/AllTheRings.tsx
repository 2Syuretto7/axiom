"use client";

import { useState } from "react";
import { Dot, Label, type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const spot = (r: number, u: number, x0: number, k: number): Pt => ({ x: x0 + k * r * (1 - Math.cos(2 * Math.PI * u)), y: k * r * Math.sin(2 * Math.PI * u) });
/** One loop runs through all circles of the infinite earring. */
export function AllTheRings() {
  const [s0, setS] = useState(0.4);
  const [N, setN] = useState(2);
  const sh = Array.from({ length: 40 }, (_, i) => i + 1);
  const n = Math.min(40, Math.max(1, Math.ceil(1 / s0) - 1));
  const u = s0 <= 0.025 ? 0 : (s0 - 1 / (n + 1)) / (1 / n - 1 / (n + 1));
  const circ = (r: number, x0: number, k: number) => Array.from({ length: 73 }, (_, i) => spot(r, i / 72, x0, k));
  const here = spot(1 / n, u, -4.6, 1.75);
  return (
    <Viz label="a loop through all circles">
      <Controls>
        <Stepper label="time s" value={s0} min={0} max={1} step={0.02} onChange={setS} format={(v) => v.toFixed(2)} />
        <Stepper label="keep only circle N" value={N} min={1} max={8} onChange={setN} />
      </Controls>
      <Stage xmin={-5} xmax={5} ymin={-2.4} ymax={2.6} width={640} label="Circles that shrink to a point and circles that grow without bound">
        {(s) => (
          <>
            {sh.map((m) => <Trace key={m} pts={circ(1 / m, -4.6, 1.75)} s={s} cls={m === N ? "tone-c" : ""} width={m === N ? 2.6 : 1} />)}
            {[1, 2, 3, 4, 5, 6, 7, 8].map((m) => <Trace key={`g${m}`} pts={circ(m, 0.4, 0.28)} s={s} width={1} />)}
            <Trace pts={Array.from({ length: 41 }, (_, i) => spot(1 / n, (u * i) / 40, -4.6, 1.75))} s={s} cls="tone-a" width={4} />
            <Dot p={{ x: -4.6, y: 0 }} s={s} name="p" offset={{ x: -14, y: -8 }} />
            <Dot p={{ x: 0.4, y: 0 }} s={s} name="p" offset={{ x: -14, y: -8 }} />
            <g className="tone-a"><Dot p={here} s={s} /></g>
            <Label p={{ x: -2.8, y: -2.2 }} s={s}>radii 1, 1/2, 1/3, …</Label>
            <Label p={{ x: 3.1, y: 2.4 }} s={s}>radii 1, 2, 3, …</Label>
          </>
        )}
      </Stage>
      <Readout>{`${s0 === 0 ? "At time 0 the loop g is at p. It is continuous there, since all later circles are small." : `At time ${s0.toFixed(2)} the loop g runs on circle ${n}.`} In the interval from 1/${N + 1} to 1/${N} it runs once round circle ${N} (red). The map that sends all other circles to p turns g into this one round.`}</Readout>
    </Viz>
  );
}
