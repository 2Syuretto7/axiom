"use client";

import { useState } from "react";
import { Dot, type Pt, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const WAVES = [
  { r: 0.5, count: 9 }, { r: 0.17, count: 34 }, { r: 0.055, count: 130 },
];
const base = (t: number): Pt => ({ x: -2.7 + 5.4 * t, y: 0.95 * Math.sin(5.5 * t) });
const path = (t: number, k: number): Pt => {
  const p = base(t);
  const fade = Math.sin(Math.PI * t) ** 0.5 || 0;
  const y = p.y + (k > 0 ? 0.2 * fade * Math.sin(34 * t) : 0) + (k > 1 ? 0.06 * fade * Math.sin(140 * t) : 0);
  return { x: p.x, y };
};
/** Chains of discs from a to b, each inside the one before. */
export function ChainArc() {
  const [n, setN] = useState(2);
  return (
    <Viz label="chains inside chains">
      <Controls>
        <Stepper label="chains drawn" value={n} min={1} max={3} onChange={setN} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-1.9} ymax={1.7} width={600} label="Chains of discs from a to b">
        {(s) => (
          <>
            {WAVES.slice(0, n).map((w, k) => {
              const fine = Array.from({ length: 2001 }, (_, i) => path(i / 2000, k));
              const len = [0];
              for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y));
              const m = Math.max(w.count, Math.ceil(len[2000] / (1.35 * w.r)));
              let j = 0;
              return Array.from({ length: m + 1 }, (_, i) => { while (j < 2000 && len[j] < (len[2000] * i) / m) j++; return <circle key={`${k}-${i}`} className={k === 1 ? "tone-c" : "tone-a"} cx={s.x(fine[j].x)} cy={s.y(fine[j].y)} r={w.r * s.k} fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeWidth={k === 2 ? 0.7 : 1.2} />; });
            })}
            <Dot p={base(0)} s={s} name="a" />
            <Dot p={base(1)} s={s} name="b" />
          </>
        )}
      </Stage>
      <Readout>{["One chain: neighbouring links meet, others do not.", "The second chain lies in the first and passes its links one after the other. Its links are smaller.", "The third chain does the same inside the second. The points that lie in all chains form an arc from a to b."][n - 1]}</Readout>
    </Viz>
  );
}
