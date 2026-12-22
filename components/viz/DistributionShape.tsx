"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { phi } from "./prob";

type Kind = "skew" | "humps" | "tails" | "flat";

/** Densities before normalising; s runs from 0 to 10. */
const density = (kind: Kind, s: number) => (x: number) => {
  if (kind === "skew") {
    const sd = 0.1 + 0.09 * s;
    return x > 0 ? phi(Math.log(x / 2) / sd) / x : 0;
  }
  if (kind === "humps") return phi((x - 2) / 0.6) * (0.1 + 0.08 * s) + phi((x - 6) / 0.6) * (0.9 - 0.08 * s);
  if (kind === "tails") return (1 - 0.03 * s) * phi((x - 4) / 0.5) * 2 + 0.03 * s * (phi((x - 4) / 1.6) / 1.6);
  return x > 4 - 0.3 * (s + 1) && x < 4 + 0.3 * (s + 1) ? 1 : 0;
};

/** Blitzstein and Hwang, sections 6.1 and 6.2: mean, median and mode, spread, skewness and kurtosis of one density at a time. */
export function DistributionShape() {
  const [kind, setKind] = useState<Kind>("skew");
  const [s, setS] = useState(6);
  const raw = density(kind, s);
  const N = 6000;
  const top = kind === "skew" ? 60 : 12;
  const dx = top / N;
  const xs = Array.from({ length: N }, (_, i) => (i + 0.5) * dx);
  const w = xs.map(raw);
  const total = w.reduce((a, b) => a + b, 0) * dx;
  const p = w.map((v) => (v * dx) / total);
  const mean = p.reduce((a, v, i) => a + v * xs[i], 0);
  const mom = (k: number) => p.reduce((a, v, i) => a + v * (xs[i] - mean) ** k, 0);
  const sd = Math.sqrt(mom(2));
  let acc = 0;
  let median = 0;
  for (let i = 0; i < N; i++) {
    acc += p[i];
    if (acc >= 0.5) {
      median = xs[i];
      break;
    }
  }
  const peak = Math.max(...w);
  const mode = xs[w.indexOf(peak)];
  const f = (x: number) => raw(x) / total;
  const yTop = (peak / total) * 1.15;
  const marks: [string, number, string][] = [
    ["mean", mean, "var(--error)"],
    ["median", median, "var(--success)"],
    ...(kind === "flat" ? [] : ([["mode", mode, "currentColor"]] as [string, number, string][])),
  ];
  return (
    <Viz label="what a few numbers can say">
      <Controls>
        <Choice
          label="family"
          value={kind}
          onChange={setKind}
          options={[
            { value: "skew", label: "one long tail" },
            { value: "humps", label: "two humps" },
            { value: "tails", label: "rare wild values" },
            { value: "flat", label: "flat" },
          ]}
        />
        <Stepper label="shape" value={s} min={0} max={10} onChange={setS} />
      </Controls>
      <Chart x={[0, 9]} y={[0, yTop]} label="Density with mean, median and mode marked" height={230}>
        {(c) => (
          <>
            <path d={curve(f, 0, 9, c, 500)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={c.x(mean - sd)} x2={c.x(mean + sd)} y1={c.y(0) - 4} y2={c.y(0) - 4} stroke="var(--error)" strokeWidth={4} opacity={0.35} />
            {marks.map(([name, x, colour]) => (
              <line key={name} x1={c.x(x)} x2={c.x(x)} y1={c.y(0)} y2={c.y(yTop)} stroke={colour} strokeWidth={1.8} strokeDasharray={name === "mean" ? undefined : name === "median" ? "7 4" : "2 4"} />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Mean {mean.toFixed(2)} (red), median {median.toFixed(2)} (green, dashed){kind === "flat" ? ", and every point is a mode" : <>, mode {mode.toFixed(2)} (dotted)</>}. Standard deviation {sd.toFixed(2)}, skewness {(mom(3) / sd ** 3).toFixed(2).replace("-0.00", "0.00")}, kurtosis {(mom(4) / sd ** 4 - 3).toFixed(2).replace("-0.00", "0.00")}.
      </Readout>
    </Viz>
  );
}
