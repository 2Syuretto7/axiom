"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const EPS = ["0.5", "0.2", "0.1", "0.05", "0.01", "0.001", "0.0001"] as const;
type Eps = (typeof EPS)[number];

/** The larger t with ln t = εt, by bisection: for n = e^t beyond it, ln n < n^ε forever. */
function crossover(e: number): number {
  if (e >= 1 / Math.E) return 0;
  let lo = 1 / e;
  let hi = lo;
  while (e * hi - Math.log(hi) <= 0) hi *= 2;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (e * mid - Math.log(mid) > 0) hi = mid;
    else lo = mid;
  }
  return hi;
}

export function LogVsPower() {
  const [eps, setEps] = useState<Eps>("0.01");
  const e = Number(eps);
  const t = crossover(e);
  const digits = t / Math.LN10;
  const rows = [1, 2, 4, 8, 16, 32].map((d) => {
    const lnN = d * Math.LN10;
    const pow = Math.exp(e * lnN);
    return { d, lnN, pow };
  });
  const fmt = (v: number) => (v < 1e6 ? v.toPrecision(4) : v.toExponential(2));
  return (
    <Viz label="ln n against n to the power ε">
      <Controls>
        <Choice label="ε" value={eps} onChange={setEps} options={EPS.map((v) => ({ value: v, label: `ε = ${v}` }))} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>n</th>
            <th>ln n</th>
            <th>n^ε</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.d}>
              <td>10^{r.d}</td>
              <td className={r.lnN > r.pow ? "hot" : undefined}>{fmt(r.lnN)}</td>
              <td className={r.pow > r.lnN ? "hot" : undefined}>{fmt(r.pow)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {t === 0
          ? `For ε = ${eps}, n^ε is larger than ln n for every n ≥ 1.`
          : `For ε = ${eps}, ln n is the larger for a long time, but n^ε overtakes it for good once n is about 10^${digits < 1e4 ? digits.toFixed(1) : Math.round(digits).toLocaleString("en-IN")}. Beyond that, ln n / n^ε tends to 0: ln n ≺ n^ε.`}
      </Readout>
    </Viz>
  );
}
