"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, plus, polar, sample, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const KINDS = {
  one: { label: "z (z − a)/(1 − āz)", b: true },
  half: { label: "z (z + a)/2", b: false },
  turn: { label: "a z / |a|", b: false },
};
type Kind = keyof typeof KINDS;
/** Images of circles about 0 under a self-map of the disc that keeps 0. */
export function SchwarzLemma() {
  const [k, setK] = useState<Kind>("one");
  const [a, setA] = useState<C>(c(0.5, 0.35));
  const [r, setR] = useState(0.7);
  const f = (z: C) => (k === "one" ? times(z, over(minus(z, a), minus(c(1), times(conj(a), z)))) : k === "half" ? by(times(z, plus(z, a)), 0.5) : times(z, by(a, 1 / Math.max(1e-6, abs(a)))));
  const d0 = k === "one" ? abs(a) : k === "half" ? abs(a) / 2 : 1;
  const far = Math.max(...sample((t) => f(polar(r, t)), 0, 2 * Math.PI, 360).map(abs));
  return (
    <Viz label="holomorphic maps pull inwards">
      <Controls>
        <Choice label="f(z)" options={(Object.keys(KINDS) as Kind[]).map((v) => ({ value: v, label: KINDS[v].label }))} value={k} onChange={setK} />
        <Stepper label="r" value={r} min={0.1} max={1} step={0.05} onChange={setR} format={(v) => fmt(v, 2)} />
      </Controls>
      <Stage xmin={-1.25} xmax={1.25} ymin={-1.15} ymax={1.15} width={440} label="The circle of radius r and its image" grid={false}>
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={1.5} />
            {[0.25, 0.5, 0.75].map((q) => <Curve key={q} pts={sample((t) => f(polar(q * r, t)), 0, 2 * Math.PI, 240)} s={s} cls="tone-b" width={1} opacity={0.6} />)}
            <Curve pts={sample((t) => polar(r, t), 0, 2 * Math.PI, 200)} s={s} cls="tone-a" width={2.5} dash="6 4" />
            <Curve pts={sample((t) => f(polar(r, t)), 0, 2 * Math.PI, 400)} s={s} cls="tone-c" width={3} />
            <Dot p={c(0)} s={s} />
            <Handle p={a} s={s} name="a" onMove={(z) => setA(abs(z) > 0.95 ? by(z, 0.95 / abs(z)) : z)} />
          </>
        )}
      </Stage>
      <Readout>
        The blue dashed circle has the radius {fmt(r, 2)}; its image is red. The farthest point of the image has the distance {fmt(far, 3)} from 0{k === "turn" ? ", exactly r: a rotation is the only case of equality" : r === 1 ? ": on the rim itself there may be equality" : ", less than r"}. |f′(0)| = {fmt(d0, 3)}.
      </Readout>
    </Viz>
  );
}
