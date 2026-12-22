"use client";

import { useState } from "react";
import { abs, by, type C, c, exp, minus, over, Pair, plus, polar, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const FC: Record<string, { f: (z: C) => C; label: string }> = {
  a: { f: exp, label: "e^z" },
  b: { f: (z) => plus(times(z, z), by(z, 0.6)), label: "z² + 0.6z" },
  d: { f: (z) => over(c(1), minus(c(1.6), z)), label: "1/(1.6 − z)" },
};

/** The value inside a disc as a weighted average of the values on the boundary circle. */
export function CauchyAverage() {
  const [k, setK] = useState("b");
  const [z, setZ] = useState<C>(c(0.4, 0.3));
  const [n, setN] = useState(24);
  const { f } = FC[k];
  const pts = Array.from({ length: n }, (_, j) => polar(1, (2 * Math.PI * j) / n));
  const w = pts.map((p) => (1 - abs(z) ** 2) / abs(minus(p, z)) ** 2);
  const val = by(pts.reduce((t, p, j) => plus(t, by(f(p), w[j])), c(0)), 1 / w.reduce((a, b) => a + b, 0));
  return (
    <Viz label="the boundary knows the inside">
      <Controls>
        <Choice label="f(z) =" options={Object.entries(FC).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="points on the circle" value={n} min={4} max={60} step={4} onChange={setN} />
      </Controls>
      <Pair
        names={["bigger dots have more weight", "their images, and the weighted average"]}
        left={
          <Stage xmin={-1.4} xmax={1.4} ymin={-1.4} ymax={1.4} axes label="The circle with weights">
            {(s) => (
              <>
                <Circ c={c(0)} r={1} s={s} width={1} />
                {pts.map((p, j) => <circle key={j} cx={s.x(p.x)} cy={s.y(p.y)} r={3 * Math.sqrt(w[j]) + 0.6} fill="var(--success)" opacity={0.7} />)}
                <Handle p={z} s={s} name="z" onMove={setZ} constrain={(p) => (abs(p) > 0.85 ? by(p, 0.85 / abs(p)) : p)} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-2.9} xmax={2.9} ymin={-2.9} ymax={2.9} axes grid label="Images of the boundary points">
            {(s) => (
              <>
                {pts.map((p, j) => <circle key={j} cx={s.x(f(p).x)} cy={s.y(f(p).y)} r={3 * Math.sqrt(w[j]) + 0.6} fill="var(--success)" opacity={0.7} />)}
                <Circ c={f(z)} r={9 / s.k} s={s} cls="tone-c" width={2} />
                <Dot p={val} s={s} cls="tone-a" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        Weighted average of the {n} boundary values (blue dot): {show(val, 4)}. The true value f(z) (red ring): {show(f(z), 4)}. Nothing inside the circle was used.
      </Readout>
    </Viz>
  );
}
