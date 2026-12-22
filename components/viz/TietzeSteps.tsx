"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

const XS = [-2.7, -1.9, -1.1, -0.2, 0.7, 1.5, 2.5];
/** Tietze's construction on a line: add rough corrections until the function is right on A. */
export function TietzeSteps() {
  const [f, setF] = useState([0.7, -0.4, 1, -0.9, 0.2, -1, 0.5]);
  const [n, setN] = useState(1);
  const layers: number[][] = [];
  let err = f;
  let r = 1;
  for (let i = 0; i < n; i++) {
    const g = err.map((v) => Math.max(-r / 3, Math.min(r / 3, v)));
    layers.push(g);
    err = err.map((v, j) => v - g[j]);
    r = (2 * r) / 3;
  }
  const sum = XS.map((_, j) => layers.reduce((a, g) => a + g[j], 0));
  const graph = (v: number[]): Pt[] => [{ x: -3.2, y: v[0] }, ...XS.map((x, j) => ({ x, y: v[j] })), { x: 3.2, y: v[6] }];
  const last = layers[n - 1];
  const worst = Math.max(...err.map(Math.abs));
  return (
    <Viz label="Tietze's extension, round by round">
      <Controls>
        <button type="button" className="choice-option" disabled={n >= 12} onClick={() => setN(Math.min(12, n + 1))}>next round</button>
        <button type="button" className="choice-option" onClick={() => setN(1)}>back to the first round</button>
      </Controls>
      <Stage xmin={-3.3} xmax={3.3} ymin={-1.25} ymax={1.25} width={620} axes label="Given values on A and the sum of the corrections">
        {(s) => (
          <>
            <rect className="tone-a" x={s.x(-3.3)} y={s.y((2 / 3) ** (n - 1) / 3)} width={6.6 * s.k} height={(2 * (2 / 3) ** (n - 1) * s.k) / 3} fill="currentColor" fillOpacity={0.08} />
            <Trace pts={graph(last)} s={s} cls="tone-a" width={1.4} />
            <Trace pts={graph(sum)} s={s} cls="tone-c" width={3} />
            {XS.map((x, j) => <Seg key={x} a={{ x, y: sum[j] }} b={{ x, y: f[j] }} s={s} width={1} dash="3 3" />)}
            {XS.map((x, j) => <Handle key={x} p={{ x, y: f[j] }} s={s} r={7} name={`f(${j + 1})`} onMove={(p) => setF(f.map((v, i) => (i === j ? Math.max(-1, Math.min(1, p.y)) : v)))} constrain={(p) => ({ x, y: Math.max(-1, Math.min(1, p.y)) })} />)}
          </>
        )}
      </Stage>
      <Readout>{`After ${n} round${n > 1 ? "s" : ""}: the red sum is a continuous function on the whole line. Thin blue: the last correction, never larger than ${((2 / 3) ** (n - 1) / 3).toFixed(3)}. Largest error on A: ${worst.toFixed(3)}, guaranteed to be at most (2/3)^${n} = ${((2 / 3) ** n).toFixed(3)}. You can drag the given values.`}</Readout>
    </Viz>
  );
}
