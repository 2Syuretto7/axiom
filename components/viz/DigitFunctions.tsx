"use client";

import { useState } from "react";
import { Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const PLANS: Record<string, { label: string; at: (k: number) => number }> = {
  all: { label: "1, 2, 3, 4, …", at: (k) => k },
  odd: { label: "1, 3, 5, 7, …", at: (k) => 2 * k - 1 },
  squares: { label: "1, 4, 9, 16, …", at: (k) => k * k },
  powers: { label: "1, 2, 4, 8, …", at: (k) => 2 ** (k - 1) },
};
/** For every subsequence of the binary digit functions there is an x at which it jumps for ever. */
export function DigitFunctions() {
  const [plan, setPlan] = useState("odd");
  const [k, setK] = useState(3);
  const N = 16;
  const idx = Array.from({ length: N }, (_, i) => PLANS[plan].at(i + 1)).filter((n) => n <= N);
  const digits = Array.from({ length: N }, (_, i) => { const j = idx.indexOf(i + 1); return j < 0 ? 0 : (j + 1) % 2; });
  const x = digits.reduce((a, d, i) => a + d / 2 ** (i + 1), 0);
  const m = Math.min(k, idx.length);
  const n = idx[m - 1];
  const show = Math.min(n, 7);
  const bars = Array.from({ length: 2 ** show }, (_, i) => i).filter((i) => i % 2 === 1);
  return (
    <Viz label="no subsequence converges">
      <Controls>
        <Choice label="subsequence" options={Object.keys(PLANS).map((v) => ({ value: v, label: PLANS[v].label }))} value={plan} onChange={(v) => { setPlan(v); setK(3); }} />
        <Stepper label="term of the subsequence" value={m} min={1} max={idx.length} onChange={setK} />
      </Controls>
      <Stage xmin={-0.03} xmax={1.03} ymin={-0.16} ymax={0.4} width={620} label="The digit function and the point x">
        {(s) => (
          <>
            {bars.map((i) => <rect key={i} className="tone-a" x={s.x(i / 2 ** show)} y={s.y(0.34)} width={Math.max(0.6, s.k / 2 ** show)} height={0.34 * s.k} fill="currentColor" fillOpacity={0.4} />)}
            <Seg a={{ x: 0, y: 0 }} b={{ x: 1, y: 0 }} s={s} width={1.5} />
            <Seg a={{ x, y: -0.02 }} b={{ x, y: 0.37 }} s={s} cls="tone-c" width={2.5} />
            {digits.map((d, i) => {
              const j = idx.indexOf(i + 1);
              return <text key={i} x={s.x(0.03 + (i * 0.94) / (N - 1))} y={s.y(-0.1)} textAnchor="middle" fontSize={16} fontWeight={i + 1 === n ? 700 : 400} className={j >= 0 ? "tone-c" : ""} fill="currentColor" opacity={j >= 0 ? 1 : 0.45} textDecoration={i + 1 === n ? "underline" : undefined}>{d}</text>;
            })}
          </>
        )}
      </Stage>
      <Readout>{`Blue: where the ${n}th binary digit is 1${n > 7 ? " (drawn with 7 digits, since the bars become too narrow)" : ""}. Below: the digits of x. At the places of the subsequence (red) they are 1, 0, 1, 0, … So the values at x = ${x.toFixed(5)} are ${idx.map((_, j) => (j + 1) % 2).join(", ")}, …: no limit. For another subsequence take another x.`}</Readout>
    </Viz>
  );
}
