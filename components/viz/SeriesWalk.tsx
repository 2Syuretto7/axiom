"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, I, minus, over, Paint, Pair, plus, show, times } from "./complex";
import { Circ, Dot, Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The partial sums of 1 − z² + z⁴ − … as a chain of arrows, inside and outside the disc of convergence. */
export function SeriesWalk() {
  const [z, setZ] = useState<C>(c(0.7, 0.4));
  const [n, setN] = useState(12);
  const q = by(times(z, z), -1);
  const pts = [c(0)];
  let t = c(1);
  for (let k = 0; k < n; k++) {
    pts.push(plus(pts[k], t));
    t = times(t, q);
  }
  const v = over(c(1), minus(c(1), q));
  const r = abs(z);
  return (
    <Viz label="the series 1 − z² + z⁴ − … walks">
      <Controls>
        <Stepper label="number of terms" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Pair
        names={["z: colour shows the size of 1/(1 + z²)", "partial sums, term after term"]}
        left={
          <Stage xmin={-2} xmax={2} ymin={-2} ymax={2} axes label="The z-plane with the disc of convergence and the two infinite points">
            {(s) => (
              <>
                <Paint s={s} n={90} at={(w) => {
                  const h = abs(over(c(1), plus(c(1), times(w, w))));
                  return [200, 90, 60, Math.min(230, 45 * h)];
                }} />
                <Circ c={c(0)} r={1} s={s} width={2} />
                <Dot p={I} s={s} name="i" cls="tone-c" />
                <Dot p={c(0, -1)} s={s} name="−i" cls="tone-c" />
                <Handle p={z} s={s} name="z" onMove={setZ} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-2} xmax={3} ymin={-2.5} ymax={2.5} grid axes label="The chain of partial sums">
            {(s) => (
              <>
                {pts.slice(1).map((p, k) => <Arrow key={k} a={pts[k]} b={p} s={s} cls="tone-a" width={1.6} />)}
                <Dot p={v} s={s} cls="tone-c" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        |z| = {r.toFixed(2)}. The value of the function (red dot) is {show(v)}; the sum of {n} terms is {show(pts[n])}. {r < 1 ? "Inside the disc the walk arrives." : r > 1 ? "Outside, every step is longer than the one before." : "On the circle the steps never get shorter."}
      </Readout>
    </Viz>
  );
}
