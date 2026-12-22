"use client";

import { useState } from "react";
import { abs, type C, c, Curve, over, plus, polar, sample, times } from "./complex";
import { Circ, Dot, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Inversion in the unit circle, applied to a point, a circle and a line. */
export function Inversion() {
  const [m, setM] = useState<C>(c(1.4, 0.6));
  const [r, setR] = useState(6);
  const [kind, setKind] = useState<"circle" | "line">("circle");
  const inn = (z: C) => over(z, c(z.x * z.x + z.y * z.y));
  const R = r / 10;
  const n = abs(m) < 0.05 ? c(0.05) : m;
  const u = over(n, c(abs(n)));
  const shape = kind === "circle" ? sample((t) => plus(m, polar(R, t)), 0, 2 * Math.PI, 300) : sample((t) => plus(n, times(u, c(0, Math.tan(t)))), -1.565, 1.565, 400);
  const through = kind === "circle" && Math.abs(abs(m) - R) < 0.03;
  return (
    <Viz label="inversion in a circle">
      <Controls>
        <Choice label="shape" options={[{ value: "circle", label: "a circle" }, { value: "line", label: "a line" }]} value={kind} onChange={setKind} />
        {kind === "circle" ? <Stepper label="radius" value={r} min={1} max={20} onChange={setR} format={(k) => (k / 10).toFixed(1)} /> : null}
      </Controls>
      <Stage xmin={-3.6} xmax={3.6} ymin={-2.7} ymax={2.7} grid label="A shape and its image under inversion in the unit circle">
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={2} />
            <Curve pts={shape} s={s} cls="tone-a" width={2.5} />
            <Curve pts={shape.map(inn)} s={s} cls="tone-b" width={2.5} reach={20} />
            <Seg a={c(0)} b={abs(m) > 1 ? m : inn(n)} s={s} dash="3 4" width={1} />
            <Dot p={c(0)} s={s} name="0" offset={{ x: -10, y: 14 }} />
            <Dot p={inn(n)} s={s} name="p̃" cls="tone-b" />
            <Handle p={m} s={s} name="p" onMove={setM} />
          </>
        )}
      </Stage>
      <Readout>
        p has the distance {abs(n).toFixed(2)} from 0, its image p̃ the distance {(1 / abs(n)).toFixed(2)}. {kind === "line" ? "The line becomes a circle through 0." : through ? "The circle runs through 0, so its image is a line." : "The circle becomes a circle. But look: its centre p does not go to the centre of the image."}
      </Readout>
    </Viz>
  );
}
