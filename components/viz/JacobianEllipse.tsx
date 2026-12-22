"use client";

import { useState } from "react";
import { abs, type C, c, Curve, Pair, polar, sample, show } from "./complex";
import { Circ, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** A linear map of the plane written as αz + β z̄; the Cauchy–Riemann equations say β = 0. */
export function JacobianEllipse() {
  const [m, setM] = useState([1.5, 0.5, 0.5, 0.5]);
  const [ux, uy, vx, vy] = m;
  const f = (z: C) => c(ux * z.x + uy * z.y, vx * z.x + vy * z.y);
  const al = c((ux + vy) / 2, (vx - uy) / 2);
  const be = c((ux - vy) / 2, (vx + uy) / 2);
  const set = (k: number) => (v: number) => setM(m.map((o, j) => (j === k ? v : o)));
  const fm = (n: number) => fmt(n, 2);
  const sq = [c(0), c(1), c(1, 1), c(0, 1)];
  const ok = abs(be) < 1e-9;
  return (
    <Viz label="when is a linear map a multiplication?">
      <Controls>
        {["top left", "top right", "bottom left", "bottom right"].map((n, k) => <Stepper key={n} label={n} value={m[k]} min={-2} max={2} step={0.25} onChange={set(k)} format={fm} />)}
        <button type="button" className="viz-button" onClick={() => setM([al.x, -al.y, al.y, al.x])}>make it Cauchy–Riemann</button>
      </Controls>
      <Pair
        names={["a circle and a square", "their images"]}
        left={
          <Stage xmin={-2.5} xmax={2.5} ymin={-2.5} ymax={2.5} grid axes label="The unit circle and the unit square">
            {(s) => (
              <>
                <Poly pts={sq} s={s} cls="tone-b" fill="currentColor" opacity={0.2} />
                <Circ c={c(0)} r={1} s={s} cls="tone-a" width={2} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-2.5} xmax={2.5} ymin={-2.5} ymax={2.5} grid axes label="Images under the matrix">
            {(s) => (
              <>
                <Poly pts={sq.map(f)} s={s} cls="tone-b" fill="currentColor" opacity={0.2} />
                <Curve pts={sample((t) => f(polar(1, t)), 0, 2 * Math.PI)} s={s} cls="tone-a" width={2} />
                <Circ c={c(0)} r={abs(al)} s={s} dash="4 4" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        The matrix has the rows (uₓ, u_y) and (vₓ, v_y). The map is αz + βz̄ with α = {show(al)} and β = {show(be)}. {ok ? "β = 0: the Cauchy–Riemann equations hold, circles go to circles and the map is multiplication by α." : `The circle becomes an ellipse with the half axes ${(abs(al) + abs(be)).toFixed(2)} and ${Math.abs(abs(al) - abs(be)).toFixed(2)}, that is |α| ± |β|.`}
      </Readout>
    </Viz>
  );
}
