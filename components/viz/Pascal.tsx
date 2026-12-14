"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { sup } from "./poly";

function row(n: number) {
  const r = [1];
  for (let k = 1; k <= n; k++) r.push((r[k - 1] * (n - k + 1)) / k);
  return r;
}

export function Pascal({ n: n0 = "5" }: Record<string, string>) {
  const [n, setN] = useState(Number(n0));
  const [pick, setPick] = useState<[number, number] | null>([4, 2]);
  const rows = Array.from({ length: n + 1 }, (_, i) => row(i));
  const r = rows[n];
  const term = (k: number) => {
    const c = r[k] === 1 ? "" : String(r[k]);
    const a = n - k === 0 ? "" : n - k === 1 ? "a" : `a${sup(n - k)}`;
    const b = k === 0 ? "" : k === 1 ? "b" : `b${sup(k)}`;
    return `${c}${a}${b}` || "1";
  };
  const parents = (i: number, k: number) => (pick && pick[0] === i + 1 && (k === pick[1] - 1 || k === pick[1]) ? true : false);

  return (
    <Viz>
      <Controls>
        <Stepper label="n" value={n} min={1} max={10} onChange={(v) => { setN(v); setPick(null); }} />
      </Controls>
      <div className="pascal" role="grid" aria-label="Pascal's triangle">
        {rows.map((rr, i) => (
          <div key={i} className="pascal-row" role="row">
            {rr.map((v, k) => (
              <button
                key={k}
                type="button"
                role="gridcell"
                className={`pascal-cell ${i === n ? "last" : ""} ${pick && pick[0] === i && pick[1] === k ? "picked" : ""} ${parents(i, k) ? "parent" : ""}`}
                onClick={() => setPick([i, k])}
                aria-label={`Row ${i}, entry ${k}: ${v}`}
              >
                {v}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="mono-line">
        (a + b){sup(n)} = <span className="hot">{r.map((_, k) => term(k)).join(" + ")}</span>
      </p>
      <Readout>
        {pick && pick[0] > 0 && pick[1] > 0 && pick[1] < pick[0]
          ? `Row ${pick[0]}, entry ${pick[1]} (counting both from 0) is ${rows[pick[0]]?.[pick[1]] ?? ""}: the sum of the two above it, ${rows[pick[0] - 1][pick[1] - 1]} + ${rows[pick[0] - 1][pick[1]]}. That is Pascal's rule.`
          : pick
            ? `Row ${pick[0]}, entry ${pick[1]} is 1: every row starts and ends with 1. Choose an entry inside the triangle to see the two it comes from.`
            : "Choose any entry to see the two entries it is made from."}{" "}
        The bottom row gives the coefficients of (a + b){sup(n)}, and they add up to {2 ** n} = 2{sup(n)}.
      </Readout>
    </Viz>
  );
}
