"use client";

import { useState } from "react";
import { by, type C, c, Curve, exp, log, minus, over, plus, polar, sample } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** One-to-one maps of the disc from a strip to the slit plane, and the disc of radius 1/4. */
export function QuarterDisc() {
  const [a, setA] = useState(1.4);
  const f = (z: C): C => {
    const w = by(log(over(plus(c(1), z), minus(c(1), z))), a);
    return a < 0.01 ? by(log(over(plus(c(1), z), minus(c(1), z))), 0.5) : by(minus(exp(w), c(1)), 1 / (2 * a));
  };
  const R = 0.9995;
  const rim = sample((t) => f(polar(R, t)), 0.004, 2 * Math.PI - 0.004, 1600);
  const rings = [0.2, 0.4, 0.6, 0.8].map((r) => sample((t) => f(polar(r, t)), 0, 2 * Math.PI, 160));
  const spokes = Array.from({ length: 12 }, (_, j) => sample((r) => f(polar(r, (Math.PI * (j + 0.5)) / 6)), 0, 0.99, 120));
  const near = a < 0.01 ? Math.PI / 4 : a >= 1 ? 1 / (2 * a) : Math.sin((a * Math.PI) / 2) / (2 * a);
  const part = sample((t) => f(polar(0.5, t)), 0, 2 * Math.PI, 721);
  const area = part.slice(1).reduce((s, w, j) => s + (part[j].x * w.y - w.x * part[j].y) / 2, 0);
  const box = { xmin: -1.6, xmax: 2.4, ymin: -1.6, ymax: 1.6 };
  return (
    <Viz label="how near can the boundary come?">
      <Controls><Stepper label="α" value={a} min={0} max={2} step={0.1} onChange={setA} format={(v) => fmt(v, 1)} /></Controls>
      <Stage {...box} width={600} label="Image of the unit disc with circles and radii, and the disc of radius one quarter">
        {(s) => (
          <>
            {spokes.map((p, i) => <Curve key={i} pts={p} s={s} width={0.8} opacity={0.5} />)}
            {rings.map((p, i) => <Curve key={i} pts={p} s={s} cls="tone-a" width={1.2} closed />)}
            <Curve pts={rim} s={s} width={2.5} />
            <Circ c={c(0)} r={near} s={s} cls="tone-b" width={1.5} dash="5 4" />
            <Circ c={c(0)} r={0.25} s={s} cls="tone-c" width={2.5} />
            <Dot p={c(0)} s={s} name="0" />
          </>
        )}
      </Stage>
      <Readout>f(z) = z + {fmt(a, 1)}z² + …; the image is {a < 0.01 ? "a strip" : a < 1 ? `an angle of ${fmt(180 * a, 0)}°` : a === 1 ? "a half-plane" : a < 2 ? `an angle of ${fmt(180 * a, 0)}°, more than a half-plane` : "the plane without a ray"}. Distance from 0 to the boundary (dashed): {fmt(near, 3)}. Red: the disc of radius 1/4, which every one-to-one map with f′(0) = 1 must cover. Area of the image of |z| ≤ 1/2: {fmt(area, 3)}, never less than π/4 = 0.785.</Readout>
    </Viz>
  );
}
