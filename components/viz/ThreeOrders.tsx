"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Readout, Viz } from "./parts";
import { curve } from "./plot";

type Law = { hazard: (t: number) => number; surv: (t: number) => number };
/** Piecewise constant hazard: rate r[i] from cut[i] to cut[i+1]. */
const steps = (cut: number[], r: number[]): Law => ({
  hazard: (t) => r[cut.filter((c) => c <= t).length - 1],
  surv: (t) => {
    let h = 0;
    for (let i = 0; i < cut.length; i++) h += r[i] * Math.max(0, Math.min(t, cut[i + 1] ?? Infinity) - cut[i]);
    return Math.exp(-h);
  },
});
const expo = steps([0], [1]);
const gamma2: Law = { surv: (t) => (1 + t) * Math.exp(-t), hazard: (t) => t / (1 + t) };
const PAIRS: Record<string, { x: Law; say: string }> = {
  "sum of two exponentials": { x: gamma2, say: "The ratio f/g rises, so X is larger in all three orders." },
  "ages well after time 1": { x: steps([0, 1], [1, 0.5]), say: "The ratio f/g falls at time 1, so there is no likelihood ratio order. But the hazard of X is never above that of Y: hazard rate order, and with it stochastic order." },
  "safe, then dangerous": { x: steps([0, 1, 1.5], [0, 2, 1]), say: "Between 1 and 1.5 the hazard of X is above that of Y. Only the weakest order is left: the survival curve of X is never below that of Y." },
};

/** Ross and Peköz, section 4.7: density ratio, hazard rates and survival functions of X against Y, exponential with mean 1. */
export function ThreeOrders() {
  const [name, setName] = useState("sum of two exponentials");
  const { x, say } = PAIRS[name];
  const ratio = (t: number) => (x.hazard(t) * x.surv(t)) / Math.exp(-t);
  const panel = (title: string, top: number, lines: [(t: number) => number, string][]) => (
    <div style={{ flex: "1 1 170px" }}>
      <p style={{ textAlign: "center", margin: 0, fontSize: 13 }}>{title}</p>
      <Chart x={[0, 4]} y={[0, top]} width={220} height={180} label={title}>
        {(s) => lines.map(([f, colour]) => <path key={colour} d={curve(f, 0, 3.999, s, 400, top)} fill="none" stroke={colour} strokeWidth={2} />)}
      </Chart>
    </div>
  );
  return (
    <Viz label="three meanings of larger">
      <Choice label="X" options={Object.keys(PAIRS).map((k) => ({ value: k, label: k }))} value={name} onChange={setName} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {panel("ratio of densities f/g", 4, [[ratio, "var(--success)"]])}
        {panel("hazard rates", 2.4, [[expo.hazard, "var(--error)"], [x.hazard, "var(--link)"]])}
        {panel("survival P(· > t)", 1.05, [[expo.surv, "var(--error)"], [x.surv, "var(--link)"]])}
      </div>
      <Readout>Blue: X. Red: Y, exponential with mean 1. {say}</Readout>
    </Viz>
  );
}
