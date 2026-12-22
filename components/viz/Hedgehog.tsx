"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Distance in the hedgehog space: on one spine directly, otherwise through the centre. */
export function Hedgehog() {
  const N = 12;
  const dir = (k: number): Pt => ({ x: Math.cos((2 * Math.PI * k) / N), y: Math.sin((2 * Math.PI * k) / N) });
  const [a, setA] = useState({ k: 1, t: 0.7 });
  const [b, setB] = useState({ k: 5, t: 0.5 });
  const [e, setE] = useState(6);
  const eps = e / 10;
  const at = (q: { k: number; t: number }): Pt => ({ x: q.t * dir(q.k).x, y: q.t * dir(q.k).y });
  const find = (p: Pt) => { const k = (((Math.round((Math.atan2(p.y, p.x) * N) / (2 * Math.PI)) % N) + N) % N); return { k, t: Math.max(0, Math.min(1, p.x * dir(k).x + p.y * dir(k).y)) }; };
  const same = a.k === b.k || a.t < 1e-9 || b.t < 1e-9;
  const d = a.k === b.k ? Math.abs(a.t - b.t) : a.t + b.t;
  const others = Math.max(0, eps - a.t);
  return (
    <Viz label="the hedgehog metric">
      <Controls>
        <Stepper label="radius of the ball round x" value={e} min={1} max={15} onChange={setE} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-1.25} xmax={1.25} ymin={-1.2} ymax={1.2} width={460} label="Twelve spines joined at a centre">
        {(s) => (
          <>
            {Array.from({ length: N }, (_, k) => <Seg key={k} a={{ x: 0, y: 0 }} b={dir(k)} s={s} width={1.5} />)}
            {Array.from({ length: N }, (_, k) => {
              const lo = k === a.k ? Math.max(0, a.t - eps) : 0;
              const hi = k === a.k ? Math.min(1, a.t + eps) : Math.min(1, others);
              return hi > lo ? <Seg key={k} a={at({ k, t: lo })} b={at({ k, t: hi })} s={s} cls="tone-a" width={5} /> : null;
            })}
            <Seg a={at(a)} b={same ? at(b) : { x: 0, y: 0 }} s={s} cls="tone-c" width={2} dash="6 4" />
            {!same && <Seg a={{ x: 0, y: 0 }} b={at(b)} s={s} cls="tone-c" width={2} dash="6 4" />}
            <Handle p={at(a)} s={s} name="x" onMove={(p) => setA(find(p))} constrain={(p) => at(find(p))} />
            <Handle p={at(b)} s={s} name="y" onMove={(p) => setB(find(p))} constrain={(p) => at(find(p))} />
          </>
        )}
      </Stage>
      <Readout>{`d(x, y) = ${d.toFixed(2)}${a.k === b.k ? ", directly along the spine" : `, through the centre: ${a.t.toFixed(2)} + ${b.t.toFixed(2)}`}. The blue ball round x ${others > 0 ? `reaches the centre, so it contains a piece of length ${Math.min(1, others).toFixed(2)} of every other spine, however many there are` : "lies on one spine: here the space looks like an interval"}.`}</Readout>
    </Viz>
  );
}
