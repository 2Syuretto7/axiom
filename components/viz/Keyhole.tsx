"use client";

import { useState } from "react";
import { abs, arg, Arrow, by, type C, c, Curve, integral, over, Paint, plus, polar, sample, shade, show, times } from "./complex";
import { Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** x^{a−1}/(1 + x) round a keyhole: the two banks of the cut differ by a constant factor. */
export function Keyhole() {
  const [a, setA] = useState(0.5);
  const [R, setR] = useState(3);
  const [e, setE] = useState(0.4);
  const th = (z: C) => (arg(z) + 2 * Math.PI) % (2 * Math.PI);
  const f = (z: C) => over(polar(abs(z) ** (a - 1), (a - 1) * th(z)), plus(c(1), z));
  let I0 = 0;
  const N = 800;
  for (let j = 0; j < N; j++) {
    const u = Math.log(e) + ((Math.log(R) - Math.log(e)) * (j + 0.5)) / N;
    I0 += ((Math.exp(u * a) / (1 + Math.exp(u))) * (Math.log(R) - Math.log(e))) / N;
  }
  const low = by(polar(1, 2 * Math.PI * (a - 1)), -I0);
  const big = integral((z) => f(z), sample((t) => polar(R, t), 1e-6, 2 * Math.PI - 1e-6, 1500));
  const small = by(integral((z) => f(z), sample((t) => polar(e, t), 1e-6, 2 * Math.PI - 1e-6, 1500)), -1);
  const total = plus(plus(c(I0), low), plus(big, small));
  const d = 0.09;
  const g = Math.asin(d / R);
  const h = Math.asin(d / e);
  return (
    <Viz label="a contour with a slit">
      <Controls>
        <Stepper label="a" value={a} min={0.1} max={0.9} step={0.1} onChange={setA} format={(v) => v.toFixed(1)} />
        <Stepper label="radius R" value={R} min={1.5} max={3.5} step={0.5} onChange={setR} />
        <Stepper label="small radius" value={e} min={0.2} max={0.8} step={0.1} onChange={setE} format={(v) => v.toFixed(1)} />
      </Controls>
      <Stage xmin={-4} xmax={4} ymin={-3.7} ymax={3.7} label="The keyhole contour round the cut">
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(f(z))} opacity={0.5} n={200} />
            <Seg a={c(0)} b={c(4)} s={s} width={1} dash="4 4" />
            <Curve pts={sample((t) => polar(R, t), g, 2 * Math.PI - g)} s={s} cls="tone-c" width={3} />
            <Curve pts={sample((t) => polar(e, t), h, 2 * Math.PI - h)} s={s} cls="tone-c" width={3} />
            <Arrow a={c(e * Math.cos(h), d)} b={c(R * Math.cos(g), d)} s={s} cls="tone-a" width={3} />
            <Arrow a={c(R * Math.cos(g), -d)} b={c(e * Math.cos(h), -d)} s={s} cls="tone-b" width={3} />
            <Dot p={c(-1)} s={s} name="−1" />
          </>
        )}
      </Stage>
      <Readout>
        Upper bank: {I0.toFixed(4)}. Lower bank, walked backwards: {show(low, 4)}: the same number times −e^(2πia). Circles: {show(plus(big, small), 4)}. All together {show(total, 4)}, and that is 2πi · res = {show(times(c(0, 2 * Math.PI), polar(1, Math.PI * (a - 1))), 4)}. In the limit the upper bank becomes π/sin πa ≈ {(Math.PI / Math.sin(Math.PI * a)).toFixed(4)}.
      </Readout>
    </Viz>
  );
}
