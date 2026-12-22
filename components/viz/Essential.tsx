"use client";

import { useState } from "react";
import { abs, type C, c, exp, inv, log, Paint, Pair, plus, shade, show } from "./complex";
import { Handle, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** e^{1/z} near 0: the solutions of e^{1/z} = w gather at 0 for every w except 0. */
export function Essential() {
  const [w, setW] = useState<C>(c(1.2, 0.8));
  const [zoom, setZoom] = useState(0);
  const h = 0.6 / 2 ** zoom;
  const L = log(w);
  const sol = Array.from({ length: 401 }, (_, j) => inv(plus(L, c(0, 2 * Math.PI * (j - 200))))).filter((q) => Math.abs(q.x) < h && Math.abs(q.y) < h);
  const none = abs(w) < 0.05;
  return (
    <Viz label="every value, again and again">
      <Controls>
        <Stepper label="zoom" value={zoom} min={0} max={5} onChange={setZoom} format={(n) => `${2 ** n}×`} />
      </Controls>
      <Pair
        left={
          <Stage xmin={-h} xmax={h} ymin={-h} ymax={h} width={380} label="Colours of the exponential of 1/z near 0">
            {(s) => (
              <>
                <Paint s={s} n={220} at={(z) => {
                  const u = inv(z);
                  return Math.abs(u.x) > 600 ? (u.x > 0 ? [255, 255, 255] : [0, 0, 0]) : shade(exp(u));
                }} />
                {none ? null : sol.map((q, j) => <circle key={j} cx={s.x(q.x)} cy={s.y(q.y)} r={4.5} fill="#fff" stroke="#000" strokeWidth={1.5} />)}
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} width={380} label="The value w" axes>
            {(s) => <Handle p={w} s={s} name="w" onMove={setW} />}
          </Stage>
        }
      />
      <Readout>
        {none ? "w = 0 is the only value that exp(1/z) never takes." : `The white dots solve exp(1/z) = ${show(w)}. ${sol.length} of them are in the picture (only |k| ≤ 200 are drawn), and however far you zoom in, they do not run out.`} To the right of 0 the function explodes, to the left it dies away.
      </Readout>
    </Viz>
  );
}
