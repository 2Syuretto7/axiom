"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Q = { f: (u: number, n: number) => number; e: (n: number) => number; sup: string; lim: string };
const S: Record<string, Q> = {
  "a growing spike": { f: (u, n) => (u < 1 / n ? n : 0), e: () => 1, sup: "The least roof over all of them is about 1/u, whose mean is infinite.", lim: "0" },
  "a slower spike": { f: (u, n) => (u < 1 / n ? Math.sqrt(n) : 0), e: (n) => 1 / Math.sqrt(n), sup: "All lie under 1/√u, whose mean is 2.", lim: "0" },
  "powers": { f: (u, n) => u ** n, e: (n) => 1 / (n + 1), sup: "All lie under the constant 1.", lim: "0" },
  "a wave that settles": { f: (u, n) => 1 + Math.sin(2 * Math.PI * u) / n, e: () => 1, sup: "All lie under the constant 2.", lim: "1" },
};

/** Ross and Peköz, examples 1.37 to 1.39: X_n converges at every outcome, but does its mean converge to the mean of the limit? */
export function EscapingMass() {
  const [kind, setKind] = useState("a growing spike");
  const [n, setN] = useState(2);
  const [u0, setU0] = useState(6);
  const { f, e, sup, lim } = S[kind];
  const u = u0 / 20;
  const top = 8;
  const us = Array.from({ length: 1001 }, (_, i) => (i + 0.2) / 1001);
  const seq = Array.from({ length: 6 }, (_, i) => f(u, n + i));
  return (
    <Viz label="does the mean follow?">
      <Choice label="sequence" options={Object.keys(S).map((k) => ({ value: k, label: k }))} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
        <Stepper label="watch the outcome" value={u0} min={1} max={19} format={(v) => (v / 20).toFixed(2)} onChange={setU0} />
      </Controls>
      <Chart x={[0, 1]} y={[0, top]} height={230} label="X_n as a function of the outcome">
        {(s) => (
          <>
            <polygon points={`${s.x(0)},${s.y(0)} ${us.map((v) => `${s.x(v)},${s.y(Math.min(top, f(v, n)))}`).join(" ")} ${s.x(1)},${s.y(0)}`} fill="var(--success)" opacity={0.3} />
            <polyline points={us.map((v) => `${s.x(v)},${s.y(Math.min(top, f(v, n)))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={s.x(u)} x2={s.x(u)} y1={s.y(0)} y2={s.y(top)} stroke="var(--error)" strokeDasharray="4 4" />
            <circle cx={s.x(u)} cy={s.y(Math.min(top, f(u, n)))} r={5} fill="var(--error)" />
          </>
        )}
      </Chart>
      <Readout>
        Along the red line, from n = {n} on: {seq.map((v) => v.toFixed(2)).join(", ")}, … → {lim}. But the area, the mean, is {e(n).toFixed(3)}. {sup}
        {kind === "a growing spike" && n > top ? " (The spike goes out of the picture: its height is n.)" : ""}
      </Readout>
    </Viz>
  );
}
