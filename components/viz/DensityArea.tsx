"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { rng } from "./prob";

type Kind = "rayleigh" | "logistic" | "tri" | "steep";
type Dist = { f: (x: number) => number; F: (x: number) => number; q: (u: number) => number; lo: number; hi: number; top: number };
const dist: Record<Kind, Dist> = {
  rayleigh: { f: (x) => (x > 0 ? x * Math.exp((-x * x) / 2) : 0), F: (x) => (x > 0 ? 1 - Math.exp((-x * x) / 2) : 0), q: (u) => Math.sqrt(-2 * Math.log(1 - u)), lo: 0, hi: 4, top: 0.8 },
  logistic: { f: (x) => Math.exp(x) / (1 + Math.exp(x)) ** 2, F: (x) => 1 / (1 + Math.exp(-x)), q: (u) => Math.log(u / (1 - u)), lo: -6, hi: 6, top: 0.35 },
  tri: { f: (x) => (x > 0 && x < 1 ? 2 * x : 0), F: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x), q: (u) => Math.sqrt(u), lo: 0, hi: 1.2, top: 2.4 },
  steep: { f: (x) => (x > 0 && x <= 1 ? 0.5 / Math.sqrt(x) : 0), F: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.sqrt(x)), q: (u) => u * u, lo: 0, hi: 1.2, top: 4 },
};

/** Blitzstein and Hwang, section 5.1: probability is the area under the density, seen beside a histogram of simulated values. */
export function DensityArea() {
  const [kind, setKind] = useState<Kind>("rayleigh");
  const [ia, setA] = useState(5);
  const [ib, setB] = useState(12);
  const [e, setE] = useState(1);
  const d = dist[kind];
  const at = (i: number) => d.lo + ((d.hi - d.lo) * i) / 20;
  const a = at(Math.min(ia, ib));
  const b = at(Math.max(ia, ib));
  const n = 100 * 10 ** e;
  const bins = 24;
  const w = (d.hi - d.lo) / bins;
  const count = new Array<number>(bins).fill(0);
  const u = rng(7 + e);
  let inside = 0;
  for (let i = 0; i < n; i++) {
    const x = d.q(u());
    const k = Math.floor((x - d.lo) / w);
    if (k >= 0 && k < bins) count[k]++;
    if (x > a && x <= b) inside++;
  }
  const p = d.F(b) - d.F(a);
  return (
    <Viz label="probability as area">
      <Controls>
        <Choice
          label="density"
          value={kind}
          onChange={setKind}
          options={[
            { value: "rayleigh", label: "Rayleigh" },
            { value: "logistic", label: "logistic" },
            { value: "tri", label: "2x on (0, 1)" },
            { value: "steep", label: "1/(2√x) on (0, 1)" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="from a" value={ia} min={0} max={20} onChange={setA} format={(v) => at(v).toFixed(2)} />
        <Stepper label="to b" value={ib} min={0} max={20} onChange={setB} format={(v) => at(v).toFixed(2)} />
        <Stepper label="values simulated" value={e} min={0} max={2} onChange={setE} format={(v) => (100 * 10 ** v).toLocaleString("en-IN")} />
      </Controls>
      <Chart x={[d.lo, d.hi]} y={[0, d.top]} label="Density with the area between a and b shaded, over a histogram" height={240}>
        {(s) => (
          <>
            {count.map((c, k) => (
              <rect key={k} x={s.x(d.lo + k * w)} width={Math.max(0, s.x(w) - s.x(0) - 1)} y={s.y(c / n / w)} height={Math.max(0, s.y(0) - s.y(c / n / w))} fill="currentColor" opacity={0.13} />
            ))}
            <path d={`M ${s.x(a)} ${s.y(0)} ${Array.from({ length: 81 }, (_, i) => a + ((b - a) * i) / 80).map((x) => `L ${s.x(x)} ${s.y(Math.min(d.top, d.f(x)))}`).join(" ")} L ${s.x(b)} ${s.y(0)} Z`} fill="var(--link)" opacity={0.3} />
            <path d={curve(d.f, d.lo + 1e-3, d.hi, s, 400, 1e4, d.top)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Chart>
      <Readout>
        P({a.toFixed(2)} &lt; X ≤ {b.toFixed(2)}) = F(b) − F(a) = {p.toFixed(4)}, the shaded area. Of {n.toLocaleString("en-IN")} simulated values, a proportion {(inside / n).toFixed(4)} fell there. The grey histogram has its bars scaled to total area 1. {kind === "steep" ? "The density is unbounded near 0, and yet the area under it is 1." : kind === "tri" ? "The density exceeds 1 beyond x = 1/2. It is not a probability." : ""}
      </Readout>
    </Viz>
  );
}
