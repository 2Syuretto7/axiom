"use client";

import { useState } from "react";
import { abs, type C, c, levels, minus, Paint, plus, polar } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const CASES = {
  saddle: { label: "x² − y²", u: (z: C) => z.x * z.x - z.y * z.y },
  wave: { label: "eˣ cos y", u: (z: C) => Math.exp(z.x) * Math.cos(z.y) },
  source: { label: "log |z − 3|", u: (z: C) => 3 * Math.log(abs(minus(z, c(3)))) },
  bowl: { label: "x² + y² (not harmonic)", u: (z: C) => (z.x * z.x + z.y * z.y) / 1.5 },
};
type Name = keyof typeof CASES;

/** The mean value property and the maximum principle on a disc that can be moved. */
export function HarmonicDisc() {
  const [k, setK] = useState<Name>("saddle");
  const [a, setA] = useState<C>(c(0.8, 0.4));
  const [r, setR] = useState(0.9);
  const { u } = CASES[k];
  const rim = Array.from({ length: 720 }, (_, j) => plus(a, polar(r, (j * Math.PI) / 360)));
  const v = rim.map(u);
  const mean = v.reduce((x, y) => x + y, 0) / v.length;
  const hi = v.indexOf(Math.max(...v));
  const lo = v.indexOf(Math.min(...v));
  const same = Math.abs(mean - u(a)) < 1e-6;
  return (
    <Viz label="a harmonic function on a disc">
      <Controls>
        <Choice label="u" options={(Object.keys(CASES) as Name[]).map((n) => ({ value: n, label: CASES[n].label }))} value={k} onChange={setK} />
        <Stepper label="radius" value={r} min={0.3} max={1.5} step={0.1} onChange={setR} format={(x) => x.toFixed(1)} />
      </Controls>
      <Stage xmin={-2.4} xmax={2.4} ymin={-2} ymax={2} label="Level lines of u and a disc with centre a">
        {(s) => (
          <>
            <Paint s={s} at={(z) => { const t = Math.tanh(u(z) / 3); return t > 0 ? [225, 150 - 60 * t, 110, 200 * t] : [90, 140, 225, -200 * t]; }} />
            {levels(u, [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6], s).map((d, j) => <path key={j} d={d} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.45} />)}
            <Circ c={a} r={r} s={s} cls="tone-a" width={2.6} />
            <Dot p={rim[hi]} s={s} name="max" cls="tone-c" />
            <Dot p={rim[lo]} s={s} name="min" cls="tone-b" />
            <Handle p={a} s={s} name="a" onMove={setA} />
          </>
        )}
      </Stage>
      <Readout>
        u(a) = {fmt(u(a))}. Mean of u over the circle: {fmt(mean)}. {same ? "They are equal, wherever you put the disc." : "They differ: this u is not harmonic."} The largest and the smallest value on the circle are {fmt(v[hi])} and {fmt(v[lo])}; u(a) lies between them.
      </Readout>
    </Viz>
  );
}
