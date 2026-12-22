"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { Phi, binomialPmf } from "./prob";

type Kind = "normal" | "expo" | "coins";

/** Blitzstein and Hwang, section 10.1: the true tail against Markov, Chebyshev and Chernoff, on a logarithmic scale. */
export function TailBounds() {
  const [kind, setKind] = useState<Kind>("normal");
  const [k, setK] = useState(30);
  const n = 100;
  const D = {
    normal: { hi: 6, tail: (x: number) => 2 * (1 - Phi(x)), markov: (x: number) => Math.sqrt(2 / Math.PI) / x, cheb: (x: number) => 1 / (x * x), chern: (x: number) => 2 * Math.exp((-x * x) / 2) },
    expo: { hi: 12, tail: (x: number) => Math.exp(-x), markov: (x: number) => 1 / x, cheb: (x: number) => (x > 1 ? 1 / (x - 1) ** 2 : 1), chern: (x: number) => (x > 1 ? x * Math.exp(1 - x) : 1) },
    coins: {
      hi: 100,
      tail: (x: number) => { let s = 0; for (let i = Math.ceil(x); i <= n; i++) s += binomialPmf(n, 0.5, i); return s; },
      markov: (x: number) => 50 / x,
      cheb: (x: number) => (x > 50 ? 25 / (x - 50) ** 2 : 1),
      chern: (x: number) => { const a = x / n; return x > 50 && x < 100 ? Math.exp(-n * (a * Math.log(2 * a) + (1 - a) * Math.log(2 * (1 - a)))) : x >= 100 ? 0.5 ** n : 1; },
    },
  }[kind];
  const x = kind === "coins" ? 50 + Math.round(k / 2) * 1 : (k / 60) * D.hi;
  const ten = (f: (x: number) => number) => (t: number) => Math.max(-12, Math.log10(Math.min(1, Math.max(1e-13, f(t)))));
  const say = (v: number) => (v >= 1 ? "1 or more: useless" : v > 0.001 ? v.toFixed(4) : v.toExponential(1).replace("e-", " · 10^−"));
  const lo = kind === "coins" ? 50 : 0;
  const hi = kind === "coins" ? 80 : D.hi;
  return (
    <Viz label="how good are the bounds?">
      <Controls>
        <Choice
          label="variable"
          value={kind}
          onChange={setKind}
          options={[
            { value: "normal", label: "|Z|, normal" },
            { value: "expo", label: "exponential, mean 1" },
            { value: "coins", label: "heads in 100 tosses" },
          ]}
        />
        <Stepper label="value a" value={k} min={4} max={60} step={2} onChange={setK} format={() => (kind === "coins" ? String(x) : x.toFixed(1))} />
      </Controls>
      <Chart x={[lo, hi]} y={[-12, 0]} label="Powers of ten: the true tail probability and three bounds" height={270}>
        {(s) => (
          <>
            <path d={curve(ten(D.markov), lo + 0.01, hi, s)} fill="none" stroke="currentColor" opacity={0.6} strokeDasharray="3 4" strokeWidth={1.6} />
            <path d={curve(ten(D.cheb), lo + 0.01, hi, s)} fill="none" stroke="var(--link)" strokeDasharray="7 4" strokeWidth={1.8} />
            <path d={curve(ten(D.chern), lo + 0.01, hi, s)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve(ten(D.tail), lo + 0.01, hi, s, 300)} fill="none" stroke="var(--error)" strokeWidth={2.4} />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(-12)} stroke="currentColor" opacity={0.4} />
          </>
        )}
      </Chart>
      <Readout>
        The height is the power of ten. P(X ≥ {kind === "coins" ? x : x.toFixed(1)}) is {say(D.tail(x))} (red). Markov (dotted) says at most {say(D.markov(x))}, Chebyshev (dashed) {say(D.cheb(x))}, Chernoff (green) {say(D.chern(x))}.
      </Readout>
    </Viz>
  );
}
