"use client";

import { useState } from "react";
import { by, type C, c, Curve, ipow, Pair, plus, polar, sample, show } from "./complex";
import { Circ, Dot, Handle, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The corners of a regular n-gon are mapped by a polynomial; the average of the images is the value at the centre. */
export function PolygonAverage() {
  const [z, setZ] = useState<C>(c(0.4, 0.2));
  const [n, setN] = useState(4);
  const [m, setM] = useState(3);
  const f = (w: C) => ipow(w, m);
  const pts = Array.from({ length: n }, (_, k) => plus(z, polar(0.9, (2 * Math.PI * k) / n)));
  const im = pts.map(f);
  const av = by(im.reduce(plus, c(0)), 1 / n);
  const v = f(z);
  return (
    <Viz label="averages over a polygon">
      <Controls>
        <Stepper label="corners n" value={n} min={2} max={12} onChange={setN} />
        <Stepper label="function z to the power" value={m} min={1} max={6} onChange={setM} />
      </Controls>
      <Pair
        left={
          <Stage xmin={-2} xmax={2} ymin={-2} ymax={2} grid axes label="A regular polygon about z">
            {(s) => (
              <>
                <Poly pts={pts} s={s} cls="tone-a" fill="currentColor" opacity={0.12} />
                {pts.map((p, k) => <Dot key={k} p={p} s={s} cls="tone-a" />)}
                <Handle p={z} s={s} name="z₀" onMove={setZ} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-4} xmax={4} ymin={-4} ymax={4} grid axes label="The images of the corners, and their average">
            {(s) => (
              <>
                <Curve pts={sample((t) => f(plus(z, polar(0.9, t))), 0, 2 * Math.PI, 200)} s={s} width={1} opacity={0.5} />
                {im.map((p, k) => <Dot key={k} p={p} s={s} cls="tone-a" />)}
                <Circ c={v} r={8 / s.k} s={s} cls="tone-c" />
                <Dot p={av} s={s} cls="tone-b" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        Average of the {n} images (green): {show(av, 3)}. Value at the centre (red ring): {show(v, 3)}. {n > m ? "With more corners than the degree the two agree exactly." : "With so few corners they need not agree."}
      </Readout>
    </Viz>
  );
}
