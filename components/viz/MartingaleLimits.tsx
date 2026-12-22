"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

const KINDS = ["share in Pólya's urn", "branching population", "times 3/2 or 1/2", "fair ±1 walk"] as const;
type Kind = (typeof KINDS)[number];
const TOP: Record<Kind, [number, number]> = { "share in Pólya's urn": [0, 1], "branching population": [0, 4], "times 3/2 or 1/2": [0, 6], "fair ±1 walk": [-30, 30] };

const path = (kind: Kind, n: number, u: () => number) => {
  const out: number[] = [];
  if (kind === KINDS[0]) {
    let red = 1;
    for (let t = 0; t <= n; t++) {
      out.push(red / (t + 2));
      if (u() < red / (t + 2)) red += 1;
    }
  } else if (kind === KINDS[1]) {
    // every individual has 0, 1 or 2 children, binomial(2, 0.65): mean 1.3
    let x = 1;
    for (let t = 0; t <= n; t++) {
      out.push(x / 1.3 ** t);
      let y = 0;
      if (x > 200) y = Math.round(1.3 * x + Math.sqrt(2 * x * 0.65 * 0.35) * normalDraw(u));
      else for (let i = 0; i < 2 * x; i++) y += u() < 0.65 ? 1 : 0;
      x = y;
    }
  } else {
    let z = kind === KINDS[2] ? 1 : 0;
    for (let t = 0; t <= n; t++) {
      out.push(z);
      const up = u() < 0.5;
      z = kind === KINDS[2] ? z * (up ? 1.5 : 0.5) : z + (up ? 1 : -1);
    }
  }
  return out;
};

/** Ross and Peköz, theorem 3.37 and example 3.39: paths of four martingales. Three must settle down. */
export function MartingaleLimits() {
  const [kind, setKind] = useState<Kind>(KINDS[0]);
  const [seed, setSeed] = useState(1);
  const [n10, setN] = useState(6);
  const n = kind === KINDS[1] || kind === KINDS[2] ? n10 * 5 : n10 * 25;
  const u = rng(seed * 31);
  const paths = Array.from({ length: 10 }, () => path(kind, n, u));
  const [lo, hi] = TOP[kind];
  const say: Record<Kind, string> = {
    [KINDS[0]]: "Each path settles, each at its own level.",
    [KINDS[1]]: "Population divided by its mean. Either it dies out, or the ratio settles at a positive level and the population grows like 1.3ⁿ.",
    [KINDS[2]]: "The mean is 1 at every time, and yet every path goes to 0.",
    [KINDS[3]]: "The mean of |Z| grows without bound, the theorem does not apply, and no path settles.",
  };
  return (
    <Viz label="where martingales go">
      <Choice label="martingale" options={KINDS.map((k) => ({ value: k, label: k }))} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="length" value={n10} min={2} max={12} format={() => String(n)} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          ten new paths
        </button>
      </Controls>
      <Chart x={[0, n]} y={[lo, hi]} height={260} label="Ten paths of the martingale">
        {(s) =>
          paths.map((p, i) => (
            <polyline key={i} points={p.map((z, t) => `${s.x(t)},${s.y(Math.max(lo, Math.min(hi, z)))}`).join(" ")} fill="none" stroke={["var(--link)", "var(--success)", "var(--error)", "currentColor"][i % 4]} strokeWidth={1.4} opacity={0.75} />
          ))
        }
      </Chart>
      <Readout>
        {say[kind]} Values after {n} steps: {paths.map((p) => +p[n].toFixed(2)).join(", ")}.
      </Readout>
    </Viz>
  );
}
