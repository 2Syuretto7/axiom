"use client";

import { useState } from "react";
import { abs, type C, c, Curve, exp, ipow, levels, minus, over, Paint, plus, polar, sample, times } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const SAD: Record<string, { f: (z: C) => C; q: C[]; label: string }> = {
  a: { f: (z) => minus(times(z, z), c(1)), q: [c(0)], label: "z² − 1" },
  b: { f: (z) => minus(ipow(z, 3), c(1.5)), q: [c(0)], label: "z³ − 1.5" },
  c: { f: (z) => over(times(plus(z, c(1)), plus(z, c(1))), z), q: [c(1)], label: "(z + 1)²/z" },
  d: { f: exp, q: [], label: "eᶻ" },
};

/** Level curves of |f| with the largest and smallest value on a circle that can be moved. */
export function ModulusSaddle() {
  const [k, setK] = useState("a");
  const [m, setM] = useState<C>(c(0.3, 0.2));
  const [r, setR] = useState(0.7);
  const { f, q } = SAD[k];
  const g = (z: C) => Math.log(abs(f(z)));
  const ring = sample((t) => plus(m, polar(r, t)), 0, 2 * Math.PI, 240);
  const top = ring.reduce((a, b) => (g(b) > g(a) ? b : a));
  const low = ring.reduce((a, b) => (g(b) < g(a) ? b : a));
  const at = Array.from({ length: 25 }, (_, j) => (j - 14) * 0.3);
  return (
    <Viz label="a landscape without peaks">
      <Controls>
        <Choice label="function" options={Object.entries(SAD).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="radius" value={r} min={0.1} max={1.2} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
      </Controls>
      <Stage xmin={-2.4} xmax={2.4} ymin={-1.9} ymax={1.9} label="Contour lines of the modulus of f">
        {(s) => (
          <>
            <Paint s={s} n={120} at={(z) => {
              const v = Math.max(0, Math.min(1, 0.55 + g(z) / 5));
              return [70 + 185 * v, 110 + 130 * v, 170 + 40 * v];
            }} />
            {levels(g, at, s).map((d, j) => <path key={j} d={d} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.45} />)}
            {q.map((p, j) => <path key={j} d={levels(g, [g(p) + 1e-9], s, 160)[0]} fill="none" stroke="currentColor" strokeWidth={2} className="tone-c" />)}
            {q.map((p, j) => <Dot key={j} p={p} s={s} name="saddle" cls="tone-c" offset={{ x: 0, y: 22 }} />)}
            <Curve pts={ring} s={s} width={2} />
            <Dot p={top} s={s} name="max" cls="tone-b" />
            <Dot p={low} s={s} name="min" cls="tone-a" offset={{ x: 10, y: 20 }} />
            <Handle p={m} s={s} name="z₀" onMove={setM} />
          </>
        )}
      </Stage>
      <Readout>
        |f(z₀)| = {abs(f(m)).toFixed(3)}. On the circle |f| runs from {abs(f(low)).toFixed(3)} to {abs(f(top)).toFixed(3)}: there is always a higher point than the centre. {q.length ? "Move z₀ to the saddle: from there two or more paths lead up and as many lead down, between the red lines." : "The surface of eᶻ is a slope without a saddle, a zero or a peak."}
      </Readout>
    </Viz>
  );
}
