"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "ratio" | "angle" | "sum" | "product";
const CASES: Record<Key, { name: string; f: (p: number, q: number) => number; note: string }> = {
  ratio: {
    name: "f(p, q) = pq / (p² + q²)",
    f: (p, q) => (p * q) / (p * p + q * q),
    note: "Both iterated limits are 0, yet f = 1/2 all along the diagonal: the double limit does not exist (Apostol's example after 8.39).",
  },
  angle: {
    name: "f(p, q) = (p − q) / (p + q)",
    f: (p, q) => (p - q) / (p + q),
    note: "For each fixed p, f → −1 as q → ∞; for each fixed q, f → +1 as p → ∞. The iterated limits exist and disagree.",
  },
  sum: {
    name: "f(p, q) = 1/p + 1/q",
    f: (p, q) => 1 / p + 1 / q,
    note: "Here the double limit is 0: f < ε as soon as both p and q exceed 2/ε. By Apostol 8.39 both iterated limits then exist and equal 0.",
  },
  product: {
    name: "f(p, q) = (−1)^q / p",
    f: (p, q) => (q % 2 === 0 ? 1 : -1) / p,
    note: "The double limit is 0, since |f| ≤ 1/p ≤ 1/N in the corner. Letting p → ∞ first gives 0, but for fixed p the limit in q does not exist: a double limit does not guarantee both iterated limits.",
  },
};

/** Apostol 8.20 (Definition 8.38, Theorem 8.39 and the example after it) and exercise 8.28: a double sequence drawn on a grid, shaded by value, with the corner p, q > N outlined. A double limit asks that the whole corner be close to one number. */
export function DoubleLimits() {
  const [key, setKey] = useState<Key>("ratio");
  const [N, setN] = useState(10);
  const { f, note } = CASES[key];
  const size = 30;
  const cells: { p: number; q: number; v: number }[] = [];
  for (let p = 1; p <= size; p++) for (let q = 1; q <= size; q++) cells.push({ p, q, v: f(p, q) });
  const corner = cells.filter((c) => c.p > N && c.q > N).map((c) => c.v);
  const lo = Math.min(...corner);
  const hi = Math.max(...corner);
  return (
    <Viz label="double limits and iterated limits">
      <Controls>
        <Choice label="Double sequence" value={key} onChange={setKey} options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].name }))} />
        <Stepper label="corner starts after N" value={N} min={1} max={28} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={size + 1} ymin={0} ymax={size + 1} width={420} height={420} label={`The values of ${CASES[key].name} for p, q from 1 to ${size}; blue is positive, red negative, and darker means larger in size.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.p - 0.5)} y={s.y(c.q + 0.5)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill={c.v >= 0 ? "var(--link)" : "var(--error)"} opacity={Math.min(1, Math.abs(c.v)) * 0.9 + 0.03} />
            ))}
            <rect x={s.x(N + 0.5)} y={s.y(size + 0.5)} width={s.x(size + 0.5) - s.x(N + 0.5)} height={s.y(N + 0.5) - s.y(size + 0.5)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>{`Horizontal axis p, vertical axis q. In the outlined corner p, q > ${N} (up to ${size}) the values run from ${fmt(lo, 3)} to ${fmt(hi, 3)}. ${note}`}</Readout>
    </Viz>
  );
}
