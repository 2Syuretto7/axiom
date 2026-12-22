"use client";

import { useState } from "react";
import { abs, c, Curve, sample, show } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { ZEROS, zetaC } from "./special";

/** The path of ζ(σ + it) in the plane of values. */
export function CriticalLine() {
  const [sig, setSig] = useState(0.5);
  const [t, setT] = useState(22);
  const from = Math.max(0, t - 14);
  const w = zetaC(c(sig, t));
  const near = ZEROS.filter((y) => y >= from && y <= t);
  let max = 0;
  for (let y = 1; y <= t; y += 0.1) max = Math.max(max, abs(zetaC(c(sig, y))));
  return (
    <Viz label="walking up a vertical line">
      <Controls>
        <Stepper label="real part of s" value={sig} min={0.3} max={2} step={0.1} onChange={setSig} format={(x) => x.toFixed(1)} />
        <Stepper label="height t" value={t} min={2} max={60} step={0.5} onChange={setT} format={(x) => x.toFixed(1)} />
      </Controls>
      <Stage xmin={-3} xmax={5} ymin={-3.2} ymax={3.2} width={520} label="The curve of zeta values" axes>
        {(s) => (
          <>
            <Curve pts={sample((y) => zetaC(c(sig, y)), Math.max(from, sig === 1 ? 0.2 : 0), t, 420)} s={s} cls="tone-a" width={2.2} />
            {sig > 1 ? <Circ c={c(1)} r={zetaC(c(sig)).x - 1} s={s} dash="5 4" width={1.2} /> : null}
            <Dot p={c(0)} s={s} name="0" cls="tone-c" />
            <Dot p={w} s={s} name="ζ(s)" />
          </>
        )}
      </Stage>
      <Readout>
        ζ({fmt(sig, 1)} + {fmt(t, 1)}i) = {show(w, 3)}. The curve shows heights from {fmt(from, 1)} to {fmt(t, 1)}. {sig === 0.5 ? (near.length ? `It has passed through 0 at ${near.map((y) => y.toFixed(2)).join(", ")}: zeros of ζ on the critical line.` : "It has not passed through 0 here.") : sig > 1 ? "To the right of 1 it stays inside the dashed circle about 1 with radius ζ(σ) − 1." : "It goes near 0, but as far as anybody knows never through it."} Largest modulus for heights from 1 to t: {fmt(max, 2)}.
      </Readout>
    </Viz>
  );
}
