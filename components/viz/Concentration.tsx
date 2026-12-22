"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const empty = (n: number, u: () => number) => {
  const seen = new Set<number>();
  for (let i = 0; i < n; i++) seen.add(Math.floor(u() * n));
  return n - seen.size;
};
const lcs = (n: number, u: () => number) => {
  const h = n / 2;
  const a = Array.from({ length: h }, () => (u() < 0.5 ? 1 : 0));
  const b = Array.from({ length: h }, () => (u() < 0.5 ? 1 : 0));
  let row = new Array<number>(h + 1).fill(0);
  for (let i = 0; i < h; i++) {
    const next = [0];
    for (let j = 0; j < h; j++) next.push(a[i] === b[j] ? row[j] + 1 : Math.max(row[j + 1], next[j]));
    row = next;
  }
  return row[h];
};

/** Ross and Peköz, corollary 3.28: a function of n independent variables that no single one can change by more than 1. */
export function Concentration() {
  const [kind, setKind] = useState("urns");
  const [n, setN] = useState(60);
  const u = rng(7 + n);
  const sims = 600;
  const vals = Array.from({ length: sims }, () => (kind === "urns" ? empty(n, u) : lcs(n, u)));
  const mean = vals.reduce((a, b) => a + b, 0) / sims;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / sims);
  const top = Math.ceil(2 * Math.sqrt(n));
  const as = Array.from({ length: 81 }, (_, i) => (i * top) / 80);
  return (
    <Viz label="many small influences">
      <Choice label="quantity" options={[{ value: "urns", label: "empty urns, n balls in n urns" }, { value: "lcs", label: "longest common part of two coin sequences" }]} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="independent inputs" value={n} min={20} max={100} step={20} onChange={setN} />
      </Controls>
      <Chart x={[0, top]} y={[0, 1.02]} height={230} label="Probability of a deviation of at least a from the mean, and the guarantee">
        {(s) => (
          <>
            <polyline points={as.map((a) => `${s.x(a)},${s.y(Math.min(1, 2 * Math.exp((-2 * a * a) / n)))}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={2} />
            <polyline points={as.map((a) => `${s.x(a)},${s.y(vals.filter((v) => Math.abs(v - mean) >= a).length / sims)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Chart>
      <Readout>
        {sims} repetitions: mean {mean.toFixed(1)}, standard deviation {sd.toFixed(2)}, while √n = {Math.sqrt(n).toFixed(1)}. Blue: how often the value was at least a away from the mean. Red: the guarantee 2·exp(−2a²/n), which knows nothing about the quantity except that no input can change it by more than 1.
      </Readout>
    </Viz>
  );
}
