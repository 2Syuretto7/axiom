"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, Curve, exp, integral, minus, over, plus, polar, sample, show, times } from "./complex";
import { Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type K = "keyhole" | "semicircle" | "rectangle" | "sector";
const line = (a: C, b: C, n = 200) => sample((t) => plus(a, by(minus(b, a), t)), 0, 1, n);
const PATHS: Record<K, C[]> = {
  keyhole: (() => {
    const g = 0.12;
    const o = Math.asin(g / 2);
    const i = Math.asin(g / 0.5);
    return [...sample((t) => polar(2, t), o, 2 * Math.PI - o, 900), ...line(polar(2, -o), polar(0.5, -i)), ...sample((t) => polar(0.5, t), 2 * Math.PI - i, i, 400), ...line(polar(0.5, i), polar(2, o))];
  })(),
  semicircle: [...line(c(-2, -1), c(-0.4, -1)), ...sample((t) => plus(c(0, -1), polar(0.4, t)), Math.PI, 0, 200), ...line(c(0.4, -1), c(2, -1)), ...sample((t) => plus(c(0, -1), polar(2, t)), 0, Math.PI, 600)],
  rectangle: [...line(c(-2, -1), c(2, -1), 400), ...line(c(2, -1), c(2, 1)), ...line(c(2, 1), c(-2, 1), 400), ...line(c(-2, 1), c(-2, -1))],
  sector: [...line(c(-1.5, -1.2), c(1.7, -1.2), 400), ...sample((t) => plus(c(-1.5, -1.2), polar(3.2, t)), 0, Math.PI / 4, 400), ...line(plus(c(-1.5, -1.2), polar(3.2, Math.PI / 4)), c(-1.5, -1.2), 400)],
};

/** Drag the only bad point of f(z) = e^z/(z − p) and watch the integral round a toy contour. */
export function ToyContour() {
  const [k, setK] = useState<K>("keyhole");
  const [p, setP] = useState<C>(c(0.8, 0));
  const pts = PATHS[k];
  const near = Math.min(...pts.map((z) => abs(minus(z, p))));
  const v = integral((z) => over(exp(z), minus(z, p)), pts);
  const e = times(c(0, 2 * Math.PI), exp(p));
  const inside = abs(minus(v, e)) < 0.5 * abs(e);
  return (
    <Viz label="toy contours">
      <Controls>
        <Choice label="contour" options={(Object.keys(PATHS) as K[]).map((q) => ({ value: q, label: q === "semicircle" ? "dented semicircle" : q }))} value={k} onChange={setK} />
      </Controls>
      <Stage xmin={-2.8} xmax={2.8} ymin={-2.2} ymax={2.2} grid axes label="A toy contour and the bad point p">
        {(s) => (
          <>
            <Curve pts={pts} s={s} cls={inside ? "tone-c" : "tone-b"} fill="currentColor" closed width={2.4} />
            <Arrow a={pts[Math.floor(pts.length * 0.2)]} b={pts[Math.floor(pts.length * 0.2) + 24]} s={s} width={3} />
            <Handle p={p} s={s} name="p" onMove={setP} />
          </>
        )}
      </Stage>
      <Readout>
        f(z) = e^z/(z − p) is holomorphic except at p = {show(p)}. {near < 0.05 ? "Now p lies on the contour, and the integral makes no sense." : inside ? `p is inside. Cauchy's theorem does not apply, and the integral is ${show(v)}, which is 2πi e^p.` : `p is outside, f is holomorphic on the contour and inside, and the integral is ${show(v, 2)}.`}
      </Readout>
    </Viz>
  );
}
