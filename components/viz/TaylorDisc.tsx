"use client";

import { useState } from "react";
import { abs, by, type C, c, exp, I, log, minus, over, Paint, plus, polar, times } from "./complex";
import { Circ, Dot, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const L: Record<string, { f: (z: C) => C; bad: C[]; label: string; cut?: boolean }> = {
  a: { f: (z) => over(c(1), plus(c(1), times(z, z))), bad: [I, c(0, -1)], label: "1/(1 + z²)" },
  b: { f: (z) => over(z, minus(exp(z), c(1))), bad: [c(0, 2 * Math.PI), c(0, -2 * Math.PI)], label: "z/(e^z − 1)" },
  d: { f: log, bad: [c(0)], label: "Log z", cut: true },
};

/** Where a Taylor polynomial is close to its function: the good region grows into the disc that reaches the nearest bad point. */
export function TaylorDisc() {
  const [k, setK] = useState("a");
  const [z, setZ] = useState<C>(c(0.6, 0.2));
  const [n, setN] = useState(8);
  const g = L[k];
  const R = Math.min(...g.bad.map((b) => abs(minus(b, z))));
  const big = k === "b" ? 9 : 3;
  // The coefficients, from Cauchy's integrals on a circle that is a little smaller. The branch of Log is followed from z.
  const rho = R * 0.7;
  const m = 128;
  const v = Array.from({ length: m }, (_, j) => {
    const h = polar(rho, (2 * Math.PI * j) / m);
    return g.cut ? plus(log(z), log(plus(c(1), over(h, z)))) : g.f(plus(z, h));
  });
  const a = Array.from({ length: n + 1 }, (_, q) => by(v.reduce((t, w, j) => plus(t, times(w, polar(1, (-2 * Math.PI * j * q) / m))), c(0)), 1 / m));
  const err = (w: C) => {
    const h = by(minus(w, z), 1 / rho);
    let p = a[n];
    for (let q = n - 1; q >= 0; q--) p = plus(times(p, h), a[q]);
    return abs(minus(p, g.f(w)));
  };
  return (
    <Viz label="how far does a Taylor series reach?">
      <Controls>
        <Choice label="f(z) =" options={Object.entries(L).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={(q) => { setK(q); setZ(q === "d" ? c(1.2, 0.6) : c(0.6, 0.2)); }} />
        <Stepper label="degree of the polynomial" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Stage xmin={-big} xmax={big} ymin={-big * 0.85} ymax={big * 0.85} axes label="The error of the Taylor polynomial, shown by colour">
        {(s) => (
          <>
            <Paint s={s} n={130} at={(w) => {
              const e = err(w);
              return e < 0.01 ? [30, 140, 90, 190] : e < 0.1 ? [30, 140, 90, 110] : e < 1 ? [30, 140, 90, 45] : [0, 0, 0, 0];
            }} />
            <Circ c={z} r={R} s={s} width={2.2} />
            {g.bad.map((b, j) => <Dot key={j} p={b} s={s} cls="tone-c" />)}
            {g.cut ? <Seg a={c(0)} b={c(-big)} s={s} cls="tone-c" dash="5 4" /> : null}
            <Handle p={z} s={s} name="z₀" onMove={(p) => setZ(Math.min(...g.bad.map((b) => abs(minus(b, p)))) < 0.15 ? z : p)} />
          </>
        )}
      </Stage>
      <Readout>
        Green: the polynomial of degree {n} differs from f by less than 0.01 (dark), 0.1, 1 (light). The circle has the radius {R.toFixed(2)}, the distance to the nearest bad point (red). Raise the degree: the green fills the disc and never gets out.{g.cut ? " Move z₀ near the dashed cut: the disc does not mind it, because the cut is only our choice." : ""}
      </Readout>
    </Viz>
  );
}
