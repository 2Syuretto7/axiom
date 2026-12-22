"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const LAWS: Record<string, { p: number[]; d: number }> = {
  "a die": { p: [0, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6], d: 1 },
  "2 or 3": { p: [0, 0, 0.5, 0.5], d: 1 },
  "1 or 6": { p: [0, 0.5, 0, 0, 0, 0, 0.5], d: 1 },
  "2 or 4": { p: [0, 0, 0.5, 0, 0.5], d: 2 },
};

/** Ross and Peköz, theorem 6.15: the probability that a running total ever equals n. */
export function TotalHits() {
  const [law, setLaw] = useState("a die");
  const [n, setN] = useState(6);
  const { p, d } = LAWS[law];
  const mu = p.reduce((s, v, k) => s + v * k, 0);
  const u = [1];
  for (let k = 1; k <= 200; k++) u.push(p.reduce((s, v, j) => s + (j > 0 && j <= k ? v * u[k - j] : 0), 0));
  return (
    <Viz label="does the total hit n?">
      <Choice label="each step" options={Object.keys(LAWS).map((k) => ({ value: k, label: k }))} value={law} onChange={setLaw} />
      <Controls>
        <Stepper label="n" value={n} min={1} max={40} onChange={setN} />
      </Controls>
      <Bars label="Probability that the running total ever equals k; dots at one over the mean step" width={560} max={1} bars={Array.from({ length: 41 }, (_, k) => ({ x: k, h: u[k], h2: k % d === 0 ? d / mu : 0, hot: k === n }))} />
      <Readout>
        The total is ever exactly {n} with probability {u[n].toFixed(4)}. {d === 1 ? `Dots: 1/μ = ${(1 / mu).toFixed(4)}.` : `All steps are even, so odd totals never occur; on the even numbers the limit is 2/μ = ${(2 / mu).toFixed(4)}.`} For n = {200 - (200 % d)} the probability is {u[200 - (200 % d)].toFixed(4)}.
      </Readout>
    </Viz>
  );
}
