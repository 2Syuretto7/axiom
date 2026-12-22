"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { lgamma, rng } from "./prob";

/** Blitzstein and Hwang, section 8.6: the j-th smallest of n uniform points has the Beta(j, n − j + 1) distribution. */
export function OrderStatistics() {
  const [n, setN] = useState(5);
  const [j0, setJ] = useState(2);
  const [seed, setSeed] = useState(1);
  const j = Math.min(j0, n);
  const f = (i: number) => (x: number) => Math.exp(lgamma(n + 1) - lgamma(i) - lgamma(n - i + 1) + (i - 1) * Math.log(x) + (n - i) * Math.log(1 - x));
  const u = rng(seed * 11);
  const rows = Array.from({ length: 14 }, () => Array.from({ length: n }, () => u()).sort((p, q) => p - q));
  const top = Math.min(10, Math.max(n, 2.2));
  return (
    <Viz label="random points put in order">
      <Controls>
        <Stepper label="points n" value={n} min={1} max={9} onChange={setN} />
        <Stepper label="which from the left, j" value={j} min={1} max={n} onChange={setJ} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new points
        </button>
      </Controls>
      <Chart x={[0, 1]} y={[0, 15]} label="Fourteen samples, each on its own row, with the chosen point marked" height={190}>
        {(s) =>
          rows.map((r, i) => (
            <g key={i}>
              {r.map((x, k) => (
                <circle key={k} cx={s.x(x)} cy={s.y(i + 1)} r={k === j - 1 ? 4.5 : 2.6} fill={k === j - 1 ? "var(--error)" : "currentColor"} opacity={k === j - 1 ? 1 : 0.4} />
              ))}
            </g>
          ))
        }
      </Chart>
      <Chart x={[0, 1]} y={[0, top]} label="Densities of all the order statistics, with the chosen one marked" height={190}>
        {(s) => (
          <>
            {Array.from({ length: n }, (_, k) => (
              <path key={k} d={curve(f(k + 1), 0.001, 0.999, s, 300, top)} fill="none" stroke={k === j - 1 ? "var(--error)" : "currentColor"} strokeWidth={k === j - 1 ? 2.2 : 1} opacity={k === j - 1 ? 1 : 0.4} />
            ))}
            <line x1={s.x(j / (n + 1))} x2={s.x(j / (n + 1))} y1={s.y(0)} y2={s.y(0) - 14} stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Chart>
      <Readout>
        Point {j} of {n} from the left has the Beta({j}, {n - j + 1}) distribution, with mean {j}/{n + 1} = {(j / (n + 1)).toFixed(3)}. On average the {n} {n === 1 ? "point cuts" : "points cut"} the interval into {n + 1} equal parts. In the {rows.length} rows shown, the red point is at {(rows.reduce((s, r) => s + r[j - 1], 0) / rows.length).toFixed(3)} on average.
      </Readout>
    </Viz>
  );
}
