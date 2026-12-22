"use client";

import { useState } from "react";
import { abs, by, type C, c, minus, over, plus, show, times } from "./complex";
import { Circ, circumcentre, FullLine, Handle, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

/** The cross-ratio of four points is real exactly if they lie on one circle or line. */
export function CrossRatio() {
  const [p, setP] = useState<C[]>([c(1.5, 1.5), c(-2, 0), c(0, -1.5), c(2, 0)]);
  const [z, q, r, t] = p;
  const v = over(times(minus(z, q), minus(r, t)), times(minus(z, t), minus(r, q)));
  const m = circumcentre(q, r, t);
  const on = Math.abs(v.y) < 0.03 * Math.max(1, abs(v));
  const snap = () => {
    if (!m) return;
    const d = minus(z, m);
    setP([plus(m, by(d, abs(minus(q, m)) / abs(d))), q, r, t]);
  };
  return (
    <Viz label="four points and one number">
      <Controls>
        <button type="button" className="viz-button" onClick={snap}>put z on the circle</button>
      </Controls>
      <Stage xmin={-4} xmax={4} ymin={-3} ymax={3} grid axes label="Four points and the circle through three of them">
        {(s) => (
          <>
            {m ? <Circ c={m} r={abs(minus(q, m))} s={s} cls={on ? "tone-b" : ""} width={2} /> : <FullLine a={q} b={t} s={s} />}
            {p.map((w, k) => <Handle key={k} p={w} s={s} name={"zqrs"[k]} snap={0.01} step={0.1} onMove={(o) => setP(p.map((x, j) => (j === k ? o : x)))} />)}
          </>
        )}
      </Stage>
      <Readout>
        [z, q, r, s] = {show(v, 3)}. {on ? "Real: the four points lie on one circle." : v.y > 0 ? "The imaginary part is positive: z lies on one side of the circle." : "The imaginary part is negative: z lies on the other side of the circle."}
      </Readout>
    </Viz>
  );
}
