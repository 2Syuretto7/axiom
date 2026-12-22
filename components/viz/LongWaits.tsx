"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Ross and Peköz, example 2.18: the start of the first run of k heads, against a geometric distribution. */
export function LongWaits() {
  const [k, setK] = useState(3);
  const [bias, setBias] = useState("0.5");
  const p = Number(bias);
  const q = 1 - p;
  const h = q * p ** k; // rate of "tail, then k heads"
  const N = Math.ceil(3.5 / h);
  // state j = present run length; tail[m] = P(first run starts after place m)
  let state = new Array<number>(k).fill(0);
  state[0] = 1;
  const tail: number[] = [];
  let gap = 0;
  for (let t = 1; t <= N + k; t++) {
    const next = new Array<number>(k).fill(0);
    let s = 0;
    for (let j = 0; j < k; j++) s += state[j];
    next[0] = s * q;
    for (let j = 1; j < k; j++) next[j] = state[j - 1] * p;
    state = next;
    if (t >= k) tail.push(state.reduce((a, b) => a + b, 0));
  }
  // tail[i] = P(M > i + 1); geometric: P(Z + 1 > m) = (1 - h)^(m - 1)
  for (let i = 0; i < tail.length; i++) gap = Math.max(gap, Math.abs(tail[i] - (1 - h) ** i));
  const every = Math.max(1, Math.floor(tail.length / 300));
  const show = tail.map((v, i) => [i + 1, v] as const).filter((_, i) => i % every === 0);
  return (
    <Viz label="waiting for a run">
      <Choice label="coin" options={["0.3", "0.5", "0.8"].map((v) => ({ value: v, label: `heads with ${v}` }))} value={bias} onChange={setBias} />
      <Controls>
        <Stepper label="length of the run" value={k} min={1} max={8} onChange={setK} />
      </Controls>
      <Chart x={[1, N]} y={[0, 1]} height={230} label="Probability that the first run of heads begins later than place m">
        {(s) => (
          <>
            <polyline points={show.map(([m]) => `${s.x(m)},${s.y((1 - h) ** (m - 1))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={5} opacity={0.4} />
            <polyline points={show.map(([m, v]) => `${s.x(m)},${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.8} />
          </>
        )}
      </Chart>
      <Readout>
        Thin line: the exact probability that the first run of {k} {k === 1 ? "head" : "heads"} begins after place m. Broad line: the geometric distribution with success probability {h.toPrecision(3)}. Largest difference {gap.toFixed(4)}; the bound of the lesson is (1 + kq)·pᵏ = {((1 + k * q) * p ** k).toFixed(4)}.
      </Readout>
    </Viz>
  );
}
