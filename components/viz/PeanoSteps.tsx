"use client";

import { useMemo, useState } from "react";
import { Dot, Poly, type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Cell = { p: Pt; u: Pt; v: Pt };
const plus = (p: Pt, u: Pt, a = 1, v: Pt = { x: 0, y: 0 }, b = 0): Pt => ({ x: p.x + a * u.x + b * v.x, y: p.y + a * u.y + b * v.y });
const half = (u: Pt, k = 0.5): Pt => ({ x: k * u.x, y: k * u.y });
const split = ({ p, u, v }: Cell): Cell[] => [
  { p, u: half(v), v: half(u) },
  { p: plus(p, v, 0.5), u: half(u), v: half(v) },
  { p: plus(p, v, 0.5, u, 0.5), u: half(u), v: half(v) },
  { p: plus(p, v, 0.5, u, 1), u: half(v, -0.5), v: half(u, -0.5) },
];
/** The first steps of Peano's curve: triangular paths in smaller and smaller squares. */
export function PeanoSteps() {
  const [n, setN] = useState(1);
  const [k, setK] = useState(20);
  const cells = useMemo(() => {
    let list: Cell[] = [{ p: { x: 0, y: 0 }, u: { x: 1, y: 0 }, v: { x: 0, y: 1 } }];
    for (let i = 0; i < n; i++) list = list.flatMap(split);
    return list;
  }, [n]);
  const t = k / 64;
  const N = cells.length;
  const i = Math.min(N - 1, Math.floor(t * N));
  const r = t * N - i;
  const c = cells[i];
  const mid = plus(c.p, c.u, 0.5, c.v, 0.5);
  const end = plus(c.p, c.u);
  const at = r <= 0.5 ? { x: c.p.x + 2 * r * (mid.x - c.p.x), y: c.p.y + 2 * r * (mid.y - c.p.y) } : { x: mid.x + (2 * r - 1) * (end.x - mid.x), y: mid.y + (2 * r - 1) * (end.y - mid.y) };
  const path = [{ x: 0, y: 0 }, ...cells.flatMap((q) => [plus(q.p, q.u, 0.5, q.v, 0.5), plus(q.p, q.u)])];
  return (
    <Viz label="steps towards a curve that fills the square">
      <Controls>
        <Stepper label="step n" value={n} min={0} max={6} onChange={setN} />
        <Stepper label="time t" value={k} min={0} max={64} onChange={setK} format={(v) => (v / 64).toFixed(3)} />
      </Controls>
      <Stage xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.05} width={440} label="The path of step n in the unit square">
        {(s) => (
          <>
            <Poly pts={[c.p, plus(c.p, c.u), plus(c.p, c.u, 1, c.v, 1), plus(c.p, c.v)]} s={s} cls="tone-c" fill="currentColor" opacity={0.25} width={1.5} />
            <Poly pts={[{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }]} s={s} width={1.5} />
            <Trace pts={path} s={s} cls="tone-a" width={n > 4 ? 1.1 : 2} />
            <Dot p={at} s={s} cls="tone-c" />
          </>
        )}
      </Stage>
      <Readout>{`Step ${n}: ${N} time interval${N > 1 ? "s" : ""} and ${N} square${N > 1 ? "s" : ""} of side 1/${2 ** n}. The time ${t.toFixed(3)} lies in interval number ${i + 1}. In all later steps the point f(t) stays in the light square.`}</Readout>
    </Viz>
  );
}
