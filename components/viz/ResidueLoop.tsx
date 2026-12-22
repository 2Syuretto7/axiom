"use client";

import { useState } from "react";
import { by, type C, c, Curve, integral, minus, over, Paint, plus, sample, shade, show, times } from "./complex";
import { Handle, Label, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const RP: { p: C; r: C; name: string }[] = [
  { p: c(-1.2, 0.5), r: c(1), name: "1" },
  { p: c(0.9, 0.8), r: c(0, 2), name: "2i" },
  { p: c(0.4, -1), r: c(-1.5), name: "−1.5" },
];

/** The integral over an ellipse depends only on the residues of the poles inside. */
export function ResidueLoop() {
  const [m, setM] = useState<C>(c(-0.5, 0.4));
  const [a, setA] = useState(1.3);
  const [b, setB] = useState(0.9);
  const path = sample((t) => plus(m, c(a * Math.cos(t), b * Math.sin(t))), 0, 2 * Math.PI, 1600);
  const g = (z: C) => plus(RP.reduce((t, q) => plus(t, over(q.r, minus(z, q.p))), c(0)), by(times(z, z), 0.4));
  const v = integral(g, path);
  const d = (q: C) => ((q.x - m.x) / a) ** 2 + ((q.y - m.y) / b) ** 2;
  const inside = RP.filter((q) => d(q.p) < 1);
  const near = RP.some((q) => Math.abs(d(q.p) - 1) < 0.03);
  return (
    <Viz label="the integral counts what is inside">
      <Controls>
        <Stepper label="width" value={a} min={0.3} max={2.4} step={0.1} onChange={setA} format={(x) => x.toFixed(1)} />
        <Stepper label="height" value={b} min={0.3} max={2} step={0.1} onChange={setB} format={(x) => x.toFixed(1)} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.3} ymax={2.3} label="Three poles and a loop">
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(g(z))} opacity={0.45} />
            <Curve pts={path} s={s} closed width={3} />
            {RP.map((q) => (
              <g key={q.name} className={d(q.p) < 1 ? "tone-c" : ""}>
                <circle cx={s.x(q.p.x)} cy={s.y(q.p.y)} r={6} fill="currentColor" />
                <Label p={q.p} s={s} dy={-14}>{`res ${q.name}`}</Label>
              </g>
            ))}
            <Handle p={m} s={s} name="centre" onMove={setM} labelOffset={{ x: 0, y: 24 }} />
          </>
        )}
      </Stage>
      <Readout>
        {near ? "The loop runs through a pole, or nearly so: here the integral has no meaning." : `Added up along the loop: ∫ f dz = ${show(v)}. Divided by 2πi: ${show(over(v, c(0, 2 * Math.PI)))}. Residues inside: ${inside.length ? inside.map((q) => q.name).join(" and ") : "none"}.`} Move or stretch the loop: nothing changes until a pole goes in or out.
      </Readout>
    </Viz>
  );
}
