"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "geo" | "harm" | "sq" | "alt" | "fact" | "flip";
const SER: Record<Key, { name: string; term: (k: number) => number; limit: number | null; lname: string; ymax: number; ymin: number }> = {
  geo: { name: "Σ 1/2ᵏ", term: (k) => 1 / 2 ** k, limit: 1, lname: "1", ymin: 0, ymax: 1.3 },
  harm: { name: "Σ 1/k", term: (k) => 1 / k, limit: null, lname: "", ymin: 0, ymax: 5 },
  sq: { name: "Σ 1/k²", term: (k) => 1 / (k * k), limit: (Math.PI * Math.PI) / 6, lname: "π²/6", ymin: 0, ymax: 2 },
  alt: { name: "Σ (−1)ᵏ⁺¹/k", term: (k) => (k % 2 ? 1 : -1) / k, limit: Math.LN2, lname: "ln 2", ymin: 0, ymax: 1.2 },
  fact: { name: "Σ 1/(k − 1)!", term: (k) => 1 / fact(k - 1), limit: Math.E, lname: "e", ymin: 0, ymax: 3 },
  flip: { name: "Σ (−1)ᵏ⁺¹", term: (k) => (k % 2 ? 1 : -1), limit: null, lname: "", ymin: -0.5, ymax: 1.5 },
};
function fact(m: number) {
  let p = 1;
  for (let i = 2; i <= m; i++) p *= i;
  return p;
}

/** Partial sums S₁, S₂, ... of an infinite series as dots: some settle on a number, some do not. */
export function PartialSums() {
  const [key, setKey] = useState<Key>("geo");
  const [n, setN] = useState(10);
  const q = SER[key];
  const sums: number[] = [];
  let s0 = 0;
  for (let k = 1; k <= n; k++) {
    s0 += q.term(k);
    sums.push(s0);
  }
  const Sn = sums[n - 1];
  let comment = "";
  if (q.limit !== null) comment = `S${sub(n)} = ${fmt(Sn, 6)}, which is ${fmt(Math.abs(q.limit - Sn), 6)} from ${q.lname === fmt(q.limit) ? q.lname : `${q.lname} ≈ ${fmt(q.limit, 6)}`}. The partial sums close in on it.`;
  else if (key === "harm")
    comment = `S${sub(n)} = ${fmt(Sn, 4)}. The terms shrink to 0, yet the sums never settle: they pass every number eventually, just very slowly (they first pass 10 at the 12,367th term).`;
  else comment = `The partial sums jump 1, 0, 1, 0, … for ever, so the series has no sum. Its terms do not even shrink to 0.`;
  return (
    <Viz>
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(SER) as Key[]).map((k) => ({ value: k, label: SER[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="Terms n" value={n} min={1} max={60} step={1} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={61} ymin={q.ymin} ymax={q.ymax} height={280} label={`Partial sums of ${q.name} for n from 1 to ${n}. The last is ${fmt(Sn, 4)}.`}>
        {(s) => (
          <>
            {q.limit !== null ? (
              <>
                <line x1={s.x(0)} x2={s.x(61)} y1={s.y(q.limit)} y2={s.y(q.limit)} stroke="var(--success)" strokeDasharray="5 4" />
                <text x={s.x(61) - 4} y={s.y(q.limit) - 6} className="geo-small" textAnchor="end">
                  {q.lname}
                </text>
              </>
            ) : null}
            {sums.map((v, i) => (
              <circle key={i} cx={s.x(i + 1)} cy={s.y(v)} r={i === n - 1 ? 5 : 3} fill="var(--link)" opacity={i === n - 1 ? 1 : 0.75} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        Sₙ = {q.name.replace("Σ ", "")} added for k = 1 to {n} = <span className="hot">{fmt(Sn, 6)}</span>
      </p>
      <Readout>{comment}</Readout>
    </Viz>
  );
}

const SUBS = "₀₁₂₃₄₅₆₇₈₉";
function sub(n: number) {
  return String(n)
    .split("")
    .map((c) => SUBS[Number(c)])
    .join("");
}
