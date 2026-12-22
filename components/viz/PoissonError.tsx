"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { poissonPmf } from "./prob";

const sum = (ps: number[]) => {
  let f = [1];
  for (const p of ps) f = Array.from({ length: f.length + 1 }, (_, k) => (f[k] ?? 0) * (1 - p) + (k > 0 ? f[k - 1] * p : 0));
  return f;
};

/** Ross and Peköz, sections 2.3 and 2.4: the number of successes against the Poisson distribution, the true distance and two bounds. */
export function PoissonError() {
  const [kind, setKind] = useState("equal");
  const [n, setN] = useState(20);
  const [l2, setL] = useState(6);
  const lam = l2 / 2;
  // equal: p = lam/n; unequal: p_i falls linearly to 0 with the same total
  const ps = Array.from({ length: n }, (_, i) => (kind === "equal" ? lam / n : (2 * lam * (n - i)) / (n * (n + 1))));
  const ok = Math.max(...ps) <= 1;
  const f = sum(ps.map((p) => Math.min(1, p)));
  const top = Math.max(12, Math.ceil(lam + 4 * Math.sqrt(lam)));
  let tv = 0;
  let mass = 0;
  for (let k = 0; k <= 200; k++) {
    const q = poissonPmf(lam, k);
    mass += q;
    tv += Math.abs((f[k] ?? 0) - q) / 2;
  }
  tv += (1 - mass) / 2;
  const s2 = ps.reduce((s, p) => s + p * p, 0);
  return (
    <Viz label="how wrong is Poisson?">
      <Choice label="probabilities" options={[{ value: "equal", label: "all probabilities equal" }, { value: "unequal", label: "very different ones" }]} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="number of trials" value={n} min={10} max={200} step={10} onChange={setN} />
        <Stepper label="mean" value={l2} min={1} max={20} format={(v) => (v / 2).toFixed(1)} onChange={setL} />
      </Controls>
      <Bars label="Distribution of the number of successes, and the Poisson distribution as dots" bars={Array.from({ length: top + 1 }, (_, k) => ({ x: k, h: f[k] ?? 0, h2: poissonPmf(lam, k) }))} />
      <Readout>
        {ok ? (
          <>
            Total variation distance {tv.toFixed(4)}. Le Cam promises at most Σp² = {s2.toFixed(4)}{s2 >= 1 ? ", which says nothing" : ""}; Stein and Chen at most min(1, 1/λ)·Σp² = {(Math.min(1, 1 / lam) * s2).toFixed(4)}.
          </>
        ) : (
          <>With so few trials the mean {lam.toFixed(1)} is not possible: some probability would exceed 1. Take more trials.</>
        )}
      </Readout>
    </Viz>
  );
}
