"use client";

import { useState } from "react";
import { by, type C, c, Curve, inv, minus, Pair, polar, sample, show, times } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const G: Record<string, { f: (z: C) => C; F: (r: number, t: number) => C; label: string; say: string }> = {
  a: { f: (z) => z, F: (r, t) => by(polar(r * r, 2 * t), 0.5), label: "z", say: "The primitive ½z² comes back to its first value after a full turn." },
  b: { f: (z) => inv(times(z, z)), F: (r, t) => by(polar(1 / r, -t), -1), label: "1/z²", say: "The primitive −1/z comes back after a full turn, although 0 is a bad point." },
  d: { f: inv, F: (r, t) => c(Math.log(r), t), label: "1/z", say: "The logarithm has climbed by 2πi after a full turn. So 1/z has no primitive on the plane without 0." },
};

/** The integral from the starting point up to z as z goes round 0: does it come back? */
export function PrimitiveLoop() {
  const [k, setK] = useState("d");
  const [t, setT] = useState(8);
  const g = G[k];
  const r = 1.2;
  const u = (t * Math.PI) / 12;
  const F = (v: number) => minus(g.F(r, v), g.F(r, 0));
  return (
    <Viz label="going round once">
      <Controls>
        <Choice label="f(z) =" options={Object.entries(G).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="angle of z" value={t} min={0} max={48} onChange={setT} format={(n) => `${n * 15}°`} />
      </Controls>
      <Pair
        names={["z on its way round 0", "the integral from the start to z"]}
        left={
          <Stage xmin={-2} xmax={2} ymin={-2} ymax={2} grid axes label="The path of z">
            {(s) => (
              <>
                <Circ c={c(0)} r={r} s={s} width={1} dash="4 4" />
                <Curve pts={sample((v) => polar(r + 0.012 * v, v), 0, u)} s={s} cls="tone-a" width={3} />
                <Dot p={polar(r + 0.012 * u, u)} s={s} name="z" cls="tone-a" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-6.7} xmax={6.7} ymin={-0.7} ymax={12.7} axes label="The value of the integral">
            {(s) => (
              <>
                <Curve pts={sample(F, 0, u)} s={s} cls="tone-b" width={3} />
                <Dot p={F(u)} s={s} name="F" cls="tone-b" offset={{ x: 18, y: 4 }} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        After {(u / (2 * Math.PI)).toFixed(2)} turns the integral is {show(F(u), 3)}. {t >= 24 ? g.say : "Go on to 360° and look where the green curve ends."}
      </Readout>
    </Viz>
  );
}
