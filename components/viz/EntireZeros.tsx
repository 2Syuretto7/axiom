"use client";

import { useState } from "react";
import { abs, by, type C, c, cos, exp, minus, over, Paint, Pair, plus, shade, show, sin, times } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const FS = {
  exp: { label: "eᶻ", f: (z: C) => exp(z), d: (z: C) => exp(z) },
  sin: { label: "sin z", f: (z: C) => sin(z), d: (z: C) => cos(z) },
  expz: { label: "eᶻ − z", f: (z: C) => minus(exp(z), z), d: (z: C) => minus(exp(z), c(1)) },
  zexp: { label: "z + eᶻ·z", f: (z: C) => times(z, plus(exp(z), c(1))), d: (z: C) => plus(plus(exp(z), c(1)), times(z, exp(z))) },
};
type Key = keyof typeof FS;

/** The solutions of f(z) = w for an entire f without polynomial growth. */
export function EntireZeros() {
  const [k, setK] = useState<Key>("expz");
  const [w, setW] = useState<C>(c(0));
  const { f, d } = FS[k];
  const found: C[] = [];
  for (let x = -9; x <= 9; x += 1.5)
    for (let y = -21; y <= 21; y += 1.5) {
      let z = c(x + 0.13, y + 0.07);
      for (let i = 0; i < 40; i++) {
        const h = over(minus(f(z), w), d(z));
        z = minus(z, abs(h) > 2 ? by(h, 2 / abs(h)) : h);
      }
      if (abs(minus(f(z), w)) < 1e-7 && Math.abs(z.x) < 10 && Math.abs(z.y) < 21 && found.every((q) => abs(minus(q, z)) > 1e-3)) found.push(z);
    }
  found.sort((p, q) => abs(p) - abs(q));
  return (
    <Viz label="where does f take the value w?">
      <Controls>
        <Choice label="f(z)" options={(Object.keys(FS) as Key[]).map((n) => ({ value: n, label: FS[n].label }))} value={k} onChange={setK} />
      </Controls>
      <Pair names={["z: solutions of f(z) = w", "the value w"]}
        left={
          <Stage xmin={-10} xmax={10} ymin={-20} ymax={20} width={280} label="Solutions of f(z) = w in the z plane" grid={false} axes>
            {(s) => (
              <>
                <Paint s={s} at={(z) => shade(minus(f(z), w))} n={130} opacity={0.6} />
                {found.map((z, j) => <circle key={j} cx={s.x(z.x)} cy={s.y(z.y)} r={4.5} fill="var(--error)" stroke="#fff" />)}
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} width={300} label="The value w" axes>
            {(s) => <Handle p={w} s={s} name="w" onMove={setW} />}
          </Stage>
        }
      />
      <Readout>
        w = {show(w)}. {found.length === 0 ? "There is no solution at all: this is the one value that f leaves out." : `In the picture there are ${found.length} solutions. The nearest to 0 is z ≈ ${show(found[0], 3)}. Move w: they shift, but they do not run out.`}
      </Readout>
    </Viz>
  );
}
