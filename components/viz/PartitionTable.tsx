"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type View = "all" | "odd" | "unequal" | "parity";
/** All partitions of n with parts at most `top`, the largest part first. */
function partitions(n: number, top = n): number[][] {
  if (n === 0) return [[]];
  const out: number[][] = [];
  for (let k = Math.min(n, top); k >= 1; k--) for (const r of partitions(n - k, k)) out.push([k, ...r]);
  return out;
}
/** Places the pictures of the partitions side by side, in rows of the given width. */
function arrange(shown: number[][], unit: number, width: number) {
  let x = 0;
  let y = 0;
  let tall = 0;
  const cells = shown.map((p) => {
    const w = p[0] * unit + 20;
    if (x + w > width) { x = 0; y += tall + 18; tall = 0; }
    const at = { p, x: x + 8, y: y + 8 };
    x += w;
    tall = Math.max(tall, p.length * unit);
    return at;
  });
  return { cells, height: y + tall + 16 };
}
/** The partitions of n as rows of dots, with conditions. */
export function PartitionTable() {
  const [n, setN] = useState(7);
  const [view, setView] = useState<View>("all");
  const all = partitions(n);
  const odd = all.filter((p) => p.every((k) => k % 2 === 1));
  const unequal = all.filter((p) => new Set(p).size === p.length);
  const even = unequal.filter((p) => p.length % 2 === 0);
  const shown = view === "all" ? all : view === "odd" ? odd : view === "unequal" ? unequal : [...even, ...unequal.filter((p) => p.length % 2 === 1)];
  const unit = 9;
  const width = 600;
  const { cells, height } = arrange(shown, unit, width);
  const lone = [-4, -3, -2, -1, 1, 2, 3, 4].find((k) => (k * (3 * k + 1)) / 2 === n);
  return (
    <Viz label="partitions as rows of dots">
      <Controls>
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
        <Choice label="which partitions" options={[{ value: "all", label: "all" }, { value: "odd", label: "odd parts" }, { value: "unequal", label: "unequal parts" }, { value: "parity", label: "even and odd number of parts" }]} value={view} onChange={setView} />
      </Controls>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Partitions of ${n} drawn as rows of dots`} style={{ width: "100%", height: "auto" }}>
        {cells.map(({ p, x: left, y: top }, j) => (
          <g key={p.join("-")} className={view === "parity" ? (j < even.length ? "tone-a" : "tone-c") : "tone-a"}>
            <title>{p.join(" + ")}</title>
            {p.flatMap((k, r) => Array.from({ length: k }, (_, i) => <circle key={`${r}-${i}`} cx={left + i * unit + 4} cy={top + r * unit + 4} r={3.3} fill="currentColor" />))}
          </g>
        ))}
      </svg>
      <Readout>
        {view === "parity"
          ? `Unequal parts: ${even.length} with an even number of parts (blue), ${unequal.length - even.length} with an odd number (red). The difference ${fmt(2 * even.length - unequal.length)} is the coefficient of xⁿ, n = ${n}, in Euler's product. ${lone === undefined ? "This n is not pentagonal, and the two groups are equally large." : `n = k(3k + 1)/2 for k = ${fmt(lone)}: one partition is left over.`}`
          : `p(${n}) = ${all.length}. With odd parts only: ${odd.length}. With unequal parts: ${unequal.length}. The last two numbers are always equal.`}
      </Readout>
    </Viz>
  );
}
