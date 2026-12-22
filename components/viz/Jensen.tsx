"use client";

import { useState } from "react";
import { abs, arg, by, type C, c, minus, over, Paint, Pair, polar, shade, times } from "./complex";
import { Circ, Handle, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** Jensen's formula with movable zeros. */
export function Jensen() {
  const [z, setZ] = useState<C[]>([c(0.8, 0.5), c(-1.1, 0.6), c(0.4, -1.5)]);
  const [r, setR] = useState(1.3);
  const f = (w: C) => z.reduce((p, a) => times(p, minus(c(1), over(w, a))), c(1));
  const N = 1440;
  let mean = 0;
  for (let j = 0; j < N; j++) mean += Math.log(Math.max(1e-12, abs(f(polar(r, (2 * Math.PI * (j + 0.5)) / N))))) / N;
  const inside = z.filter((a) => abs(a) < r);
  const sum = inside.reduce((s, a) => s + Math.log(r / abs(a)), 0);
  return (
    <Viz label="zeros push up the mean">
      <Controls>
        <Stepper label="radius R" value={r} min={0.3} max={2.1} step={0.1} onChange={setR} format={(x) => x.toFixed(1)} />
      </Controls>
      <Pair names={["three zeros and the circle", "log |f| along the circle"]}
        left={
          <Stage xmin={-2.3} xmax={2.3} ymin={-2.3} ymax={2.3} width={340} label="Zeros of f and a circle about 0" grid={false} axes>
            {(s) => (
              <>
                <Paint s={s} at={(w) => shade(f(w))} opacity={0.5} />
                <Circ c={c(0)} r={r} s={s} width={3} />
                {inside.map((a, j) => <Seg key={j} a={a} b={by(a, r / abs(a))} s={s} cls="tone-c" width={3.4} />)}
                {z.map((a, j) => <Handle key={j} p={a} s={s} name={`a${"₁₂₃"[j]}`} onMove={(w) => setZ(z.map((q, i) => (i === j ? (abs(w) < 0.15 ? polar(0.15, arg(w)) : w) : q)))} />)}
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={0} xmax={6.283} ymin={-3} ymax={5} width={360} height={280} label="log of the modulus of f against the angle">
            {(s) => (
              <>
                <path d={curve((t) => Math.log(abs(f(polar(r, t)))), 0, 2 * Math.PI, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
                <line x1={s.x(0)} x2={s.x(2 * Math.PI)} y1={s.y(mean)} y2={s.y(mean)} stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
              </>
            )}
          </Plot>
        }
      />
      <Readout>
        f(0) = 1, so log|f(0)| = 0. Mean of log|f| on the circle: {fmt(mean, 3)} (red line). Sum of log(R/|aₖ|) over the {inside.length} {inside.length === 1 ? "zero" : "zeros"} inside: {fmt(sum, 3)}. They agree. Push a zero out through the circle: its share shrinks to 0 before it leaves.
      </Readout>
    </Viz>
  );
}
