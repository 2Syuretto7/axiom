"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, conj, Curve, exp, inv, Pair, plus, polar, sample, show, times } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const F: Record<string, { f: (z: C) => C; d: (z: C) => C; label: string }> = {
  sq: { f: (z) => times(z, z), d: (z) => by(z, 2), label: "z²" },
  ex: { f: exp, d: exp, label: "e^z" },
  in: { f: inv, d: (z) => by(inv(times(z, z)), -1), label: "1/z" },
  cj: { f: conj, d: () => c(NaN), label: "conjugate of z" },
};

/** A small cross of arrows at z and its image: every arrow is turned and stretched by the same number f′(z). */
export function Amplitwist() {
  const [k, setK] = useState("sq");
  const [z, setZ] = useState<C>(c(1, 0.6));
  const [e, setE] = useState(4);
  const { f, d } = F[k];
  const v = d(z);
  const w = f(z);
  const r = e / 10;
  const dirs = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => polar(r, (j * Math.PI) / 4));
  return (
    <Viz label="amplify and twist">
      <Controls>
        <Choice label="function" options={Object.entries(F).map(([value, o]) => ({ value, label: o.label }))} value={k} onChange={setK} />
        <Stepper label="size of the arrows" value={e} min={1} max={8} onChange={setE} format={(n) => (n / 10).toFixed(1)} />
      </Controls>
      <Pair
        left={
          <Stage xmin={-2.5} xmax={2.5} ymin={-2.5} ymax={2.5} grid axes label="Arrows at z">
            {(s) => (
              <>
                {dirs.map((h, j) => <Arrow key={j} a={z} b={plus(z, h)} s={s} cls={j === 0 ? "tone-c" : j === 2 ? "tone-b" : ""} width={j % 2 ? 1 : 2.5} opacity={j % 2 ? 0.5 : 1} />)}
                <Handle p={z} s={s} name="z" onMove={setZ} r={5} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-4.5} xmax={4.5} ymin={-4.5} ymax={4.5} grid axes label="Images of the arrows at w">
            {(s) => (
              <>
                {dirs.map((h, j) => <Arrow key={j} a={w} b={f(plus(z, h))} s={s} cls={j === 0 ? "tone-c" : j === 2 ? "tone-b" : ""} width={j % 2 ? 1 : 2.5} opacity={j % 2 ? 0.5 : 1} />)}
                <Curve pts={sample((t) => f(plus(z, polar(r, t))), 0, 2 * Math.PI)} s={s} width={1} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        {k === "cj"
          ? "The conjugation reverses the order of the arrows. Different arrows turn by different angles, so there is no derivative."
          : `f′(z) = ${show(v)}: amplification ${abs(v).toFixed(2)}, twist ${Math.round((arg(v) * 180) / Math.PI)}°. The smaller the arrows, the better the image is a turned and stretched copy.`.replace("-", "−")}
      </Readout>
    </Viz>
  );
}
