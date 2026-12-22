"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";
import { fmt, Plot } from "./plot";

const TOP = 280;
const COUNT = (() => { const p = [1, ...Array<number>(TOP).fill(0)]; for (let k = 1; k <= TOP; k++) for (let n = k; n <= TOP; n++) p[n] += p[n - k]; return p; })();
const RATE = Math.PI * Math.sqrt(2 / 3);
const simple = (n: number) => Math.exp(RATE * Math.sqrt(n)) / (4 * Math.sqrt(3) * n);
const sharp = (n: number) => { const m = n - 1 / 24; return (Math.exp(RATE * Math.sqrt(m)) / (4 * Math.sqrt(3) * m)) * (1 - 1 / (RATE * Math.sqrt(m))); };
const digits = (v: number) => Math.round(v).toLocaleString("en-US").replaceAll(",", " ");
/** The number of partitions against the two formulas of Hardy and Ramanujan. */
export function PartitionGrowth() {
  const [n, setN] = useState(100);
  const dots = (f: (m: number) => number, s: { x: (v: number) => number; y: (v: number) => number }) => Array.from({ length: 100 }, (_, i) => i + 1).map((m) => <circle key={m} cx={s.x(m)} cy={s.y((f(m) / COUNT[m] - 1) * 100)} r={2.2} fill="currentColor" />);
  return (
    <Viz label="a formula for counting">
      <Controls><NumberField label="n" value={n} min={1} max={TOP} onChange={setN} /></Controls>
      <Plot xmin={0} xmax={100} ymin={-12} ymax={26} height={320} label="Error of the two formulas in per cent for n from 1 to 100">
        {(s) => (<><g className="tone-c">{dots(simple, s)}</g><g className="tone-a">{dots(sharp, s)}</g></>)}
      </Plot>
      <Readout>Upwards: the error in per cent, for n = 1 to 100. Red: the simple formula, too large by {fmt((simple(n) / COUNT[n] - 1) * 100, 3)} % at n = {n}. Blue: Theorem 2, error {fmt((sharp(n) / COUNT[n] - 1) * 100, 7)} %. p({n}) = {digits(COUNT[n])}; the simple formula gives {digits(simple(n))}, Theorem 2 gives {digits(sharp(n))}.</Readout>
    </Viz>
  );
}
