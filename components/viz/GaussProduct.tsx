"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { gamma, logGamma } from "./gammaFn";

type View = "gamma" | "log";

/** Gauss's approximants Γₙ(x) = n! nˣ / (x(x+1)···(x+n)), which Rudin 8.19 extracts from the Bohr–Mollerup argument. */
function logGn(n: number, x: number): number {
  let s = logGamma(n + 1) + x * Math.log(n);
  for (let k = 0; k <= n; k++) s -= Math.log(x + k);
  return s;
}

/** Rudin 8.17 to 8.19: Γ interpolates the factorials, log Γ is convex, and Gauss's product converges to Γ. */
export function GaussProduct() {
  const [n, setN] = useState(4);
  const [view, setView] = useState<View>("gamma");
  const [x10, setX10] = useState(5);
  const x0 = x10 / 10;
  const f = view === "gamma" ? gamma : logGamma;
  const g = view === "gamma" ? (x: number) => Math.exp(logGn(n, x)) : (x: number) => logGn(n, x);
  const yr = view === "gamma" ? [0, 8] : [-1, 3];
  const facts = [0, 1, 2, 3, 4].map((k) => [k + 1, view === "gamma" ? gamma(k + 1) : logGamma(k + 1)] as [number, number]);
  return (
    <Viz label="The gamma function and Gauss's product">
      <Controls>
        <Choice label="Show" value={view} onChange={setView} options={[{ value: "gamma", label: "Γ(x)" }, { value: "log", label: "log Γ(x)" }]} />
        <Stepper label="n in Gauss's product" value={n} min={1} max={200} onChange={setN} />
        <Stepper label="x" value={x10} min={1} max={50} onChange={setX10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={0} xmax={5.2} ymin={yr[0]} ymax={yr[1]} width={480} height={280} label={`${view === "gamma" ? "Γ" : "log Γ"} on (0, 5], dashed, the dots at the factorials, and Gauss's approximant with n = ${n}.`}>
        {(s) => (
          <>
            <path d={curve(f, 0.05, 5.2, s, 500)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(g, 0.05, 5.2, s, 500)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            {facts.map(([x, y]) => (
              <circle key={x} cx={s.x(x)} cy={s.y(y)} r={4} fill="var(--error)" />
            ))}
            <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(yr[0])} y2={s.y(yr[1])} stroke="currentColor" opacity={0.3} />
          </>
        )}
      </Plot>
      <Readout>
        {`At x = ${fmt(x0, 1)}: Γ(x) = ${fmt(gamma(x0), 6)}, Gauss's product with n = ${n} gives ${fmt(Math.exp(logGn(n, x0)), 6)} (ratio ${fmt(Math.exp(logGn(n, x0) - logGamma(x0)), 5)}). The error in log is about x(x + 1)/(2n). ${view === "log" ? "log Γ is convex: the dashed curve lies below each of its chords." : "Γ(n + 1) = n!: the red dots are 1, 1, 2, 6, 24."}`}
      </Readout>
    </Viz>
  );
}
