"use client";

import { useState } from "react";
import { type C, c, Curve, exp, I, integral, minus, over, plus, polar, sample, show, times } from "./complex";
import { Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The four parts of the integral of (1 − e^{iz})/z² over a dented semicircle. */
export function IndentedSemicircle() {
  const [r, setR] = useState(4);
  const [e, setE] = useState(5);
  const eps = e / 10;
  const f = (z: C) => over(minus(c(1), exp(times(I, z))), times(z, z));
  const seg = (a: number, b: number) => integral(f, sample((t) => c(t), a, b, 3000));
  const real = plus(seg(-r, -eps), seg(eps, r));
  const big = integral(f, sample((t) => polar(r, t), 0, Math.PI, 2000));
  const small = integral(f, sample((t) => polar(eps, t), Math.PI, 0, 1000));
  return (
    <Viz label="a dented semicircle at work">
      <Controls>
        <Stepper label="R" value={r} min={2} max={60} step={2} onChange={setR} />
        <Stepper label="ε" value={e} min={1} max={10} onChange={setE} format={(n) => (n / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-r * 1.12} xmax={r * 1.12} ymin={-0.12 * r} ymax={1.12 * r} label="The contour: two segments, a small half circle and a big one">
        {(s) => (
          <>
            <Seg a={c(-1.1 * r)} b={c(1.1 * r)} s={s} width={0.8} />
            <Curve pts={sample((t) => polar(r, t), 0, Math.PI)} s={s} cls="tone-b" width={2.5} />
            <Curve pts={sample((t) => polar(eps, t), Math.PI, 0)} s={s} cls="tone-c" width={2.5} />
            <Seg a={c(-r)} b={c(-eps)} s={s} cls="tone-a" width={3} />
            <Seg a={c(eps)} b={c(r)} s={s} cls="tone-a" width={3} />
            <Dot p={c(0)} s={s} name="0" offset={{ x: 0, y: 18 }} />
          </>
        )}
      </Stage>
      <Readout>
        Blue (the axis): {show(real, 3)}. Green (big arc): {show(big, 3)}, at most 2π/R = {((2 * Math.PI) / r).toFixed(3)}. Red (dent): {show(small, 3)}, near −π = −3.142 for small ε. The sum of all is {show(plus(plus(real, big), small), 2)}. So blue tends to π.
      </Readout>
    </Viz>
  );
}
