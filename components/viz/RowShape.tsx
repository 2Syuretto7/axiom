"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

/** ln C(2m, m - t) - ln C(2m, m), computed as a sum to avoid overflow. */
function logRatio(m: number, t: number): number {
  let s = 0;
  for (let j = 0; j < t; j++) s += Math.log((m - j) / (m + 1 + j));
  return s;
}

/** Lovász 3.7 and 3.8: a row of Pascal's triangle, scaled to its middle entry, against the Gauss curve. */
export function RowShape() {
  const [m, setM] = useState(50);
  const [t, setT] = useState(10);
  const tt = Math.min(t, m);
  const n = 2 * m;
  const exact = Math.exp(logRatio(m, tt));
  const approx = Math.exp((-tt * tt) / m);
  const lower = Math.exp((-tt * tt) / (m - tt + 1));
  const upper = Math.exp((-tt * tt) / (m + tt));
  const half = Math.sqrt(m * Math.LN2);
  return (
    <Viz label="the shape of a row of Pascal's triangle">
      <Controls>
        <Stepper label="m (row n = 2m)" value={m} min={1} max={200} onChange={(v) => { setM(v); setT(Math.min(t, v)); }} />
        <Stepper label="t" value={tt} min={0} max={m} onChange={setT} />
      </Controls>
      <Plot xmin={0} xmax={n} ymin={0} ymax={1.05} height={280} label="C(2m, k) divided by the middle entry, with the curve exp(-t^2/m)">
        {(sc) => {
          const w = Math.max(1, (sc.x(1) - sc.x(0)) * 0.8);
          const bars = Array.from({ length: n + 1 }, (_, k) => {
            const v = Math.exp(logRatio(m, Math.abs(k - m)));
            return (
              <rect
                key={k}
                x={sc.x(k) - w / 2}
                y={sc.y(v)}
                width={w}
                height={sc.y(0) - sc.y(v)}
                fill={k === m - tt || k === m + tt ? "var(--error)" : "var(--link)"}
                opacity={k === m - tt || k === m + tt ? 0.9 : 0.45}
              />
            );
          });
          const pts: string[] = [];
          for (let i = 0; i <= 200; i++) {
            const k = (n * i) / 200;
            pts.push(`${i === 0 ? "M" : "L"}${sc.x(k)},${sc.y(Math.exp(-((k - m) ** 2) / m))}`);
          }
          return (
            <>
              {bars}
              <path d={pts.join(" ")} fill="none" stroke="var(--error)" strokeWidth={1.5} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Row ${n}, scaled so that the middle entry C(${n}, ${m}) is 1. At ${tt} step${tt === 1 ? "" : "s"} from the middle, C(${n}, ${m - tt})/C(${n}, ${m}) = ${exact.toPrecision(4)}; the Gauss curve gives exp(−t²/m) = ${approx.toPrecision(4)}, between Lovász's bounds ${lower.toPrecision(4)} and ${upper.toPrecision(4)}. The entries fall to half the maximum about √(m ln 2) ≈ ${half.toFixed(1)} steps from the middle: the width of the bell grows like √n, not like n.`}
      </Readout>
    </Viz>
  );
}
