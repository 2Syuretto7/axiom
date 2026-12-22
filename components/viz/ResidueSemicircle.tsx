"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, exp, I, integral, inv, ipow, over, Paint, plus, polar, sample, shade, show, times } from "./complex";
import { Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const SC: Record<string, { f: (z: C) => C; p: C[]; val: number; name: string; exact: string }> = {
  a: { f: (z) => inv(plus(c(1), ipow(z, 4))), p: [polar(1, Math.PI / 4), polar(1, (3 * Math.PI) / 4)], val: Math.PI / Math.SQRT2, name: "1/(1 + z⁴)", exact: "π/√2" },
  b: { f: (z) => over(exp(times(I, by(z, 2))), plus(c(1), times(z, z))), p: [I], val: Math.PI * Math.exp(-2), name: "exp(2iz)/(1 + z²)", exact: "π/e²" },
  c: { f: (z) => inv(plus(c(1), times(z, z))), p: [I], val: Math.PI, name: "1/(1 + z²)", exact: "π" },
};

/** The integral over a segment and a half circle, and how the half circle fades away. */
export function ResidueSemicircle() {
  const [k, setK] = useState("a");
  const [R, setR] = useState(2);
  const { f, p, val, name, exact } = SC[k];
  const seg = integral(f, sample((t) => c(t), -R, R, 1200));
  const arc = integral(f, sample((t) => polar(R, t), 0, Math.PI, 1200));
  return (
    <Viz label="closing the contour above">
      <Controls>
        <Choice label="function" options={Object.entries(SC).map(([value, o]) => ({ value, label: o.name }))} value={k} onChange={setK} />
        <Stepper label="radius R" value={R} min={0.5} max={8} step={0.5} onChange={setR} />
      </Controls>
      <Stage xmin={-8.6} xmax={8.6} ymin={-1.6} ymax={8.4} label="Segment, half circle and poles">
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(f(z))} opacity={0.4} />
            <Seg a={c(-9)} b={c(9)} s={s} width={0.8} />
            <Curve pts={[c(-R), c(R)]} s={s} cls="tone-a" width={4} />
            <Curve pts={sample((t) => polar(R, t), 0, Math.PI)} s={s} cls="tone-c" width={3} />
            {p.map((q, j) => <circle key={j} cx={s.x(q.x)} cy={s.y(q.y)} r={5} fill="currentColor" opacity={abs(q) < R ? 1 : 0.35} />)}
          </>
        )}
      </Stage>
      <Readout>
        Blue segment: {show(seg, 4)}. Red half circle: {show(arc, 4)}. Together: {show(plus(seg, arc), 4)}, {R > 1 ? `which is 2πi times the residues inside: ${exact} ≈ ${val.toFixed(4)}` : "as no pole is inside yet"}. {name === "1/(1 + z²)" ? "The half circle fades only like 1/R." : "The half circle fades quickly as R grows."}
      </Readout>
    </Viz>
  );
}
