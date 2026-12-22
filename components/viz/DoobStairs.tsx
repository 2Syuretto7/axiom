"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const T = 4;
const SIZE = 1 << T;
const tosses = (w: number) => Array.from({ length: T }, (_, i) => ((w >> (T - 1 - i)) & 1 ? 0 : 1)); // 1 = heads, heads first
const longest = (t: number[]) => {
  let best = 0;
  let run = 0;
  for (const x of t) {
    run = x ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
};
const FNS: Record<string, (t: number[]) => number> = {
  "number of heads": (t) => t.reduce((a, b) => a + b, 0),
  "longest run of heads": longest,
  "4 if heads win, else 0": (t) => (t.reduce((a, b) => a + b, 0) > T / 2 ? 4 : 0),
};

/** Ross and Peköz, definition 3.7 and example 3.11: averages of X over the blocks of a finer and finer sigma-field. */
export function DoobStairs() {
  const [name, setName] = useState("number of heads");
  const [n, setN] = useState(1);
  const x = Array.from({ length: SIZE }, (_, w) => FNS[name](tosses(w)));
  const block = SIZE >> n;
  const avg = Array.from({ length: 1 << n }, (_, b) => {
    let s = 0;
    for (let i = 0; i < block; i++) s += x[b * block + i];
    return s / block;
  });
  return (
    <Viz label="what we expect after n tosses">
      <Choice label="X" options={Object.keys(FNS).map((k) => ({ value: k, label: k }))} value={name} onChange={setName} />
      <Controls>
        <Stepper label="tosses seen" value={n} min={0} max={T} onChange={setN} />
      </Controls>
      <Chart x={[0, SIZE]} y={[0, 4.6]} width={560} height={230} label="X as bars over the sixteen outcomes and its average over each block">
        {(s) => (
          <>
            {x.map((v, w) => (
              <rect key={w} x={s.x(w) + 3} width={s.x(1) - s.x(0) - 6} y={s.y(v)} height={s.y(0) - s.y(v)} fill="var(--link)" opacity={0.25} />
            ))}
            {avg.map((v, b) => (
              <g key={b}>
                <line x1={s.x(b * block)} x2={s.x((b + 1) * block)} y1={s.y(v)} y2={s.y(v)} stroke="var(--error)" strokeWidth={3} />
                {b > 0 && <line x1={s.x(b * block)} x2={s.x(b * block)} y1={s.y(0)} y2={s.y(4.4)} stroke="currentColor" strokeDasharray="3 4" opacity={0.5} />}
              </g>
            ))}
            {x.map((_, w) => (
              <text key={w} x={s.x(w + 0.5)} y={s.y(4.35)} textAnchor="middle" fontSize={9} fill="currentColor">
                {tosses(w).map((t) => (t ? "H" : "T")).join("")}
              </text>
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Bars: X at each of the 16 outcomes. Red: E(X | F{String.fromCharCode(8320 + n)}), the average of X over all outcomes that agree in the first {n} {n === 1 ? "toss" : "tosses"}: {avg.map((v) => +v.toFixed(3)).join(", ")}. {n < T ? "At the next toss every red step splits into two whose mean is the old height." : "Now everything is known, and the average is X itself."}
      </Readout>
    </Viz>
  );
}
