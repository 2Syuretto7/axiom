"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "inv" | "rat" | "alt" | "e" | "osc";
const SEQ: Record<Key, { name: string; f: (n: number) => number; L: number; Lname: string; ymin: number; ymax: number }> = {
  inv: { name: "1/n", f: (n) => 1 / n, L: 0, Lname: "0", ymin: -0.3, ymax: 1.2 },
  rat: { name: "(2n + 1)/(n + 3)", f: (n) => (2 * n + 1) / (n + 3), L: 2, Lname: "2", ymin: 0.4, ymax: 2.6 },
  alt: { name: "(−1)ⁿ/n", f: (n) => (n % 2 ? -1 : 1) / n, L: 0, Lname: "0", ymin: -1.1, ymax: 0.7 },
  e: { name: "(1 + 1/n)ⁿ", f: (n) => (1 + 1 / n) ** n, L: Math.E, Lname: "e", ymin: 1.8, ymax: 3 },
  osc: { name: "(−1)ⁿ", f: (n) => (n % 2 ? -1 : 1), L: 0, Lname: "0", ymin: -1.4, ymax: 1.4 },
};
const EPS = [0.5, 0.2, 0.1, 0.05, 0.02, 0.01];
const SHOW = 40;
const SEARCH = 200000;

/** The ε–N game: pick a tolerance ε, and find the place N after which every term stays inside the band L ± ε. */
export function EpsilonBand() {
  const [key, setKey] = useState<Key>("rat");
  const [ei, setEi] = useState(1);
  const q = SEQ[key];
  const eps = EPS[ei];
  let last = 0;
  for (let n = 1; n <= SEARCH; n++) if (Math.abs(q.f(n) - q.L) >= eps - 1e-12) last = n;
  const never = key === "osc";
  const N = last + 1;
  const outside = Array.from({ length: SHOW }, (_, i) => i + 1).filter((n) => Math.abs(q.f(n) - q.L) >= eps - 1e-12).length;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Sequence"
          value={key}
          onChange={setKey}
          options={(Object.keys(SEQ) as Key[]).map((k) => ({ value: k, label: SEQ[k].name }))}
        />
      </Controls>
      <Controls>
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} step={1} onChange={setEi} format={(i) => String(EPS[i])} />
      </Controls>
      <Plot
        xmin={0}
        xmax={SHOW + 1}
        ymin={q.ymin}
        ymax={q.ymax}
        height={300}
        label={`The first ${SHOW} terms of ${q.name} with the band from ${fmt(q.L - eps)} to ${fmt(q.L + eps)} around ${q.Lname}. ${outside} of them lie outside the band.`}
      >
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(q.L + eps)} width={s.x(SHOW + 1) - s.x(0)} height={s.y(q.L - eps) - s.y(q.L + eps)} fill="var(--success)" opacity={0.14} />
            <line x1={s.x(0)} x2={s.x(SHOW + 1)} y1={s.y(q.L)} y2={s.y(q.L)} stroke="var(--success)" strokeDasharray="5 4" />
            <text x={s.x(SHOW + 1) - 4} y={s.y(q.L) - 6} className="geo-small" textAnchor="end">
              {never ? "0 (a guess)" : `L = ${q.Lname}`}
            </text>
            {!never && N <= SHOW ? <line x1={s.x(N)} x2={s.x(N)} y1={s.y(q.ymin)} y2={s.y(q.ymax)} stroke="currentColor" opacity={0.4} strokeDasharray="3 3" /> : null}
            {Array.from({ length: SHOW }, (_, i) => {
              const n = i + 1;
              const v = q.f(n);
              const out = Math.abs(v - q.L) >= eps - 1e-12;
              return <circle key={n} cx={s.x(n)} cy={s.y(v)} r={3.5} fill={out ? "var(--error)" : "var(--link)"} />;
            })}
          </>
        )}
      </Plot>
      <p className="mono-line">
        |aₙ − {q.Lname}| &lt; {eps} ?
      </p>
      <Readout>
        {never
          ? `No N works. The terms keep jumping between 1 and −1, which are 2 apart, so no band of width ${2 * eps} around any number can hold them all from some point on. The sequence has no limit.`
          : last === 0
            ? `Every term is already within ${eps} of ${q.Lname}: N = 1 works.`
            : `From N = ${N} on, every term is within ${eps} of ${q.Lname}; term ${last} is the last one outside the band.${N > SHOW ? " That is beyond the frame, which shows only the first 40 terms." : ""} A smaller ε needs a larger N, but some N always works.`}
      </Readout>
    </Viz>
  );
}
