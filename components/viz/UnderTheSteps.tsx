"use client";

import { useState } from "react";
import { Handle, sampled, Seg, Stage, Trace } from "./geo";
import { Readout, Viz } from "./parts";

/** Local constants, mixed by a partition of unity, give one continuous function under all steps. */
export function UnderTheSteps() {
  const [h, setH] = useState([1.6, 0.6, 1.9, 1, 0.35, 1.4, 1.8]);
  const N = h.length;
  const iv = (i: number): [number, number] => [i - 0.35, i + 1.35];
  const delta = h.map((v, i) => Math.min(v, h[i - 1] ?? 9, h[i + 1] ?? 9));
  const bump = (i: number, x: number) => Math.max(0, 1 - Math.abs(x - i - 0.5) / 0.8);
  const f = (x: number) => { let a = 0; let b = 0; for (let i = 0; i < N; i++) { const v = bump(i, x); a += v * delta[i]; b += v; } return b > 0 ? a / b : 0; };
  return (
    <Viz label="a continuous function under the steps">
      <Stage xmin={-0.5} xmax={7.5} ymin={-0.35} ymax={2.3} width={660} label="Intervals with heights and a continuous function below them">
        {(s) => (
          <>
            <Seg a={{ x: -0.4, y: 0 }} b={{ x: 7.4, y: 0 }} s={s} width={1.5} />
            {h.map((v, i) => <Seg key={i} a={{ x: iv(i)[0], y: v }} b={{ x: iv(i)[1], y: v }} s={s} cls="tone-c" width={3} />)}
            {delta.map((v, i) => <Seg key={i} a={{ x: i - 0.25, y: v }} b={{ x: i + 1.25, y: v }} s={s} width={1} dash="3 4" />)}
            <Trace pts={sampled(f, 0, 7, 400)} s={s} cls="tone-a" width={3} />
            {h.map((v, i) => <Handle key={i} p={{ x: i + 0.5, y: v }} s={s} r={7} name={`${i + 1}`} onMove={(p) => setH(h.map((u, j) => (j === i ? Math.max(0.2, Math.min(2.1, p.y)) : u)))} constrain={(p) => ({ x: i + 0.5, y: Math.max(0.2, Math.min(2.1, p.y)) })} />)}
          </>
        )}
      </Stage>
      <Readout>{`Red: the bounds on overlapping intervals; drag them. Dotted: local constants, each the least bound of the intervals met there. Blue: f, their weighted mean. It is continuous and positive, and stays below every red step whose interval contains x. Smallest value now: ${Math.min(...delta).toFixed(2)}. Infinitely many intervals make no difference, as long as at each place only finitely many are met.`}</Readout>
    </Viz>
  );
}
