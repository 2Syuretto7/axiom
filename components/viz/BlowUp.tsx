"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Eq = { label: string; sol: (x0: number, t: number) => number; interval: (x0: number) => [number, number]; text: string };

const EQS: Record<string, Eq> = {
  square: {
    label: "x' = x²",
    sol: (x0, t) => x0 / (1 - x0 * t),
    interval: (x0) => (x0 > 0 ? [-Infinity, 1 / x0] : x0 < 0 ? [1 / x0, Infinity] : [-Infinity, Infinity]),
    text: "x' = x²: x(t) = x0/(1 − x0 t)",
  },
  tan: {
    label: "x' = 1 + x²",
    sol: (x0, t) => Math.tan(t + Math.atan(x0)),
    interval: (x0) => [-Math.PI / 2 - Math.atan(x0), Math.PI / 2 - Math.atan(x0)],
    text: "x' = 1 + x²: x(t) = tan(t + arctan x0)",
  },
  logistic: {
    label: "x' = x(1 − x)",
    sol: (x0, t) => (x0 === 0 ? 0 : 1 / (1 + (1 / x0 - 1) * Math.exp(-t))),
    interval: (x0) => (x0 > 1 ? [-Math.log(x0 / (x0 - 1)), Infinity] : x0 < 0 ? [-Infinity, Math.log((x0 - 1) / x0)] : [-Infinity, Infinity]),
    text: "x' = x(1 − x): x(t) = 1/(1 + (1/x0 − 1)e^(−t))",
  },
  linear: {
    label: "x' = x",
    sol: (x0, t) => x0 * Math.exp(t),
    interval: () => [-Infinity, Infinity],
    text: "x' = x: x(t) = x0 e^t",
  },
};

const show = (v: number) => (v === Infinity ? "∞" : v === -Infinity ? "−∞" : fmt(v, 3));

/** Hirsch, Smale and Devaney section 17.4 and Arnold section 7: the maximal interval of existence. Solutions of x' = x² and x' = 1 + x² leave every bounded set in finite time; solutions of the logistic equation blow up in one direction of time only if they start outside [0, 1]; solutions of a linear equation exist for all time. */
export function BlowUp({ eq = "square" }: Record<string, string>) {
  const [key, setKey] = useState(EQS[eq] ? eq : "square");
  const [x4, setX] = useState(4);
  const E = EQS[key];
  const x0 = x4 / 4;
  const [a, b] = E.interval(x0);
  const T = 4;
  const Y = 6;
  const segs: string[] = [];
  let cur: string[] = [];
  const n = 1600;
  for (let i = 0; i <= n; i++) {
    const t = -T + (2 * T * i) / n;
    const inside = t > a && t < b;
    const v = inside ? E.sol(x0, t) : NaN;
    if (inside && Number.isFinite(v) && Math.abs(v) < 4 * Y) cur.push(`${t},${Math.max(-Y - 1, Math.min(Y + 1, v))}`);
    else if (cur.length) {
      segs.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) segs.push(cur.join(" "));
  return (
    <Viz label="How long does a solution last?">
      <Controls>
        <Choice label="equation" options={Object.entries(EQS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="x(0)" value={x4} min={-12} max={12} onChange={setX} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <Plot xmin={-T} xmax={T} ymin={-Y} ymax={Y} width={520} height={300} label={`The solution of ${E.text} with x(0) = ${fmt(x0, 2)}, on its maximal interval.`}>
        {(s) => (
          <>
            {[a, b]
              .filter((v) => Number.isFinite(v) && Math.abs(v) <= T)
              .map((v, i) => (
                <line key={i} x1={s.x(v)} x2={s.x(v)} y1={s.y(-Y)} y2={s.y(Y)} stroke="var(--error)" strokeDasharray="5 4" />
              ))}
            {segs.map((p, i) => (
              <polyline
                key={i}
                points={p
                  .split(" ")
                  .map((q) => q.split(",").map(Number))
                  .map(([t, v]) => `${s.x(t).toFixed(1)},${s.y(v).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke="var(--link)"
                strokeWidth={1.8}
              />
            ))}
            <circle cx={s.x(0)} cy={s.y(x0)} r={3.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {E.text}, with x(0) = {fmt(x0, 2)}. The maximal interval of existence is ({show(a)}, {show(b)}){Number.isFinite(a) || Number.isFinite(b) ? " (dashed red: where the solution escapes to infinity)" : ""}.{" "}
        {Number.isFinite(a) || Number.isFinite(b)
          ? "The vector field is perfectly smooth, but it grows faster than linearly, and the solution leaves every bounded set in finite time. At the end of a maximal interval a solution must leave every compact set."
          : key === "linear"
            ? "A vector field that grows at most linearly cannot push a solution to infinity in finite time: |x(t)| ≤ |x0|e^|t|."
            : "This solution stays in the bounded set [0, 1] (or at an equilibrium), so it exists for all time."}
      </Readout>
    </Viz>
  );
}
