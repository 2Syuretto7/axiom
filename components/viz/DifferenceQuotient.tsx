"use client";

import { useState } from "react";
import { abs, Arrow, type C, c, conj, Curve, minus, over, Pair, plus, polar, sample, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const FS: Record<string, { f: (z: C) => C; label: string }> = {
  a: { f: (z) => times(z, z), label: "z²" },
  b: { f: conj, label: "conjugate of z" },
  d: { f: (z) => c(z.x * z.x + z.y * z.y), label: "|z|²" },
};

/** The difference quotient for h on a whole circle of directions. */
export function DifferenceQuotient() {
  const [k, setK] = useState("a");
  const [h, setH] = useState<C>(c(0.8, 0.5));
  const z = c(1, 0.5);
  const { f } = FS[k];
  const q = (w: C) => over(minus(f(plus(z, w)), f(z)), w);
  const r = abs(h);
  return (
    <Viz label="does the quotient have a limit?">
      <Controls>
        <Choice label="function" options={Object.entries(FS).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
      </Controls>
      <Pair
        names={["drag h towards 0", "the quotient, for all directions of h"]}
        left={
          <Stage xmin={-1.5} xmax={1.5} ymin={-1.5} ymax={1.5} grid axes label="The step h">
            {(s) => (
              <>
                <Circ c={c(0)} r={r} s={s} dash="4 4" />
                <Arrow a={c(0)} b={h} s={s} cls="tone-a" />
                <Handle p={h} s={s} name="h" onMove={(p) => setH(abs(p) < 0.02 ? c(0.02) : p)} snap={0.02} step={0.06} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-1.5} xmax={4.5} ymin={-3} ymax={3} grid axes label="Values of the difference quotient">
            {(s) => (
              <>
                {[1, 0.5, 0.25].map((t) => <Curve key={t} pts={sample((u) => q(polar(r * t, u)), 0, 2 * Math.PI)} s={s} cls="tone-b" width={t === 1 ? 2 : 1} opacity={t} />)}
                <Dot p={q(h)} s={s} cls="tone-a" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        At z = {show(z)}, h = {show(h)}, the quotient is {show(q(h), 3)}. {k === "a" ? "All directions shrink to one point, 2z = 2 + i. The derivative exists." : "However small h is, different directions give different values: the curve does not shrink to a point. No derivative."}
      </Readout>
    </Viz>
  );
}
