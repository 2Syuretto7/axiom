"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";

type Kind = "coin" | "expo" | "unif" | "rare";
/** Moment generating functions of standardised variables: mean 0 and variance 1. */
const M: Record<Kind, (t: number) => number> = {
  coin: (t) => Math.cosh(t),
  expo: (t) => (t < 1 ? Math.exp(-t) / (1 - t) : Infinity),
  unif: (t) => (Math.abs(t) < 1e-6 ? 1 : Math.sinh(Math.sqrt(3) * t) / (Math.sqrt(3) * t)),
  rare: (t) => 0.9 * Math.exp(-t / 3) + 0.1 * Math.exp(3 * t),
};

/** Blitzstein and Hwang, section 6.6 and exercise 6.17: the generating function of a standardised sum, M(t/√n)^n, approaches that of the normal. */
export function MgfSums() {
  const [kind, setKind] = useState<Kind>("expo");
  const [e, setE] = useState(0);
  const n = [1, 2, 3, 5, 10, 30, 100, 1000][e];
  const m = (t: number) => M[kind](t / Math.sqrt(n)) ** n;
  return (
    <Viz label="generating functions of sums">
      <Controls>
        <Choice
          label="variable"
          value={kind}
          onChange={setKind}
          options={[
            { value: "expo", label: "exponential" },
            { value: "unif", label: "uniform" },
            { value: "coin", label: "fair coin" },
            { value: "rare", label: "coin with p = 0.1" },
          ]}
        />
        <Stepper label="number added" value={e} min={0} max={7} onChange={setE} format={(v) => String([1, 2, 3, 5, 10, 30, 100, 1000][v])} />
      </Controls>
      <Chart x={[-2, 2]} y={[0, 8]} label="Moment generating function of the standardised sum, and of the normal" height={250}>
        {(s) => (
          <>
            <path d={curve((t) => Math.exp((t * t) / 2), -2, 2, s)} fill="none" stroke="currentColor" opacity={0.6} strokeDasharray="6 4" strokeWidth={1.8} />
            <path d={curve(m, -2, 2, s, 400, 9)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
          </>
        )}
      </Chart>
      <Readout>
        Add {n} independent {n === 1 ? "copy" : "copies"}, subtract the mean and divide by the standard deviation. The solid curve is E(e^(tZ)) for the result Z. Dashed: e^(t²/2), for a standard normal variable. At t = 1 the values are {Number.isFinite(m(1)) ? m(1).toFixed(4) : "infinite"} and {Math.exp(0.5).toFixed(4)}. All the curves have height 1, slope 0 and the same curvature at t = 0.
      </Readout>
    </Viz>
  );
}
