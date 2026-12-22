"use client";

import { useMemo, useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

const DT = 0.002;
const MANY = 400;
const R = Math.sqrt(3);

/** Barriers (y, z) for one step; each law has mean 0 and variance 1. */
const LAWS: Record<string, { label: string; draw: (u: () => number) => [number, number] }> = {
  coin: { label: "±1", draw: () => [-1, 1] },
  skew: { label: "−½ or 2", draw: () => [-0.5, 2] },
  uniform: {
    label: "uniform on (−√3, √3)",
    draw: (u) => {
      const biased = R * Math.sqrt(u());
      const plain = R * u();
      return u() < 0.5 ? [-plain, biased] : [-biased, plain];
    },
  },
};

/** Whether a path with distances d and e to a barrier at the two ends of a short piece touches it in between. */
const crosses = (d: number, e: number, u: () => number) => e <= 0 || u() < Math.exp((-2 * d * e) / DT);

type Stage = { from: number; to: number; low: number; high: number; end: number };

function run(law: string, n: number, seed: number) {
  const u = rng(seed * 31 + 7);
  const path: number[] = [0];
  const stages: Stage[] = [];
  let b = 0;
  let steps = 0;
  const sd = Math.sqrt(DT);
  for (let k = 0; k < n; k++) {
    const [y, z] = LAWS[law].draw(u);
    const start = b;
    const from = steps * DT;
    let end = start;
    for (;;) {
      const a = b;
      b += sd * normalDraw(u);
      steps++;
      if (crosses(start + z - a, start + z - b, u)) {
        end = start + z;
        break;
      }
      if (crosses(a - start - y, b - start - y, u)) {
        end = start + y;
        break;
      }
      if (steps % 5 === 0) path.push(b);
    }
    b = end;
    while (path.length <= Math.floor(steps / 5)) path.push(b);
    stages.push({ from, to: steps * DT, low: start + y, high: start + z, end: b });
  }
  return { path, stages, total: steps * DT };
}

/** Ross and Peköz, propositions 7.13 and 7.15: the sums S_1, S_2, ... read off one Brownian path at stopping times. */
export function EmbedWalk() {
  const [law, setLaw] = useState("coin");
  const [n, setN] = useState(8);
  const [seed, setSeed] = useState(1);
  const { path, stages, total } = useMemo(() => run(law, n, seed), [law, n, seed]);
  const far = useMemo(() => run(law, MANY, seed).total, [law, seed]);
  const lo = Math.min(-1, ...stages.map((g) => g.low)) - 0.3;
  const hi = Math.max(1, ...stages.map((g) => g.high)) + 0.3;
  return (
    <Viz label="a random walk inside a Brownian path">
      <Choice label="steps" options={Object.keys(LAWS).map((k) => ({ value: k, label: LAWS[k].label }))} value={law} onChange={setLaw} />
      <Controls>
        <Stepper label="steps n" value={n} min={1} max={25} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new path
        </button>
      </Controls>
      <Chart x={[0, total]} y={[lo, hi]} width={560} height={280} label="A Brownian path with a pair of barriers for each step of the walk">
        {(s) => (
          <>
            {stages.map((g, i) => (
              <rect key={i} x={s.x(g.from)} width={Math.max(1, s.x(g.to) - s.x(g.from))} y={s.y(g.high)} height={s.y(g.low) - s.y(g.high)} fill="var(--success)" opacity={i % 2 ? 0.12 : 0.22} />
            ))}
            <polyline points={path.map((v, i) => `${s.x(Math.min(total, i * 5 * DT))},${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.1} />
            {stages.map((g, i) => (
              <circle key={i} cx={s.x(g.to)} cy={s.y(g.end)} r={4} fill="var(--error)" />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Red: S₁ to S{String(n).replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])}, met by the path at the times Tₖ. Here Tₙ/n = {(total / n).toFixed(2)}. For {MANY} steps it is {(far / MANY).toFixed(2)}: the walk&apos;s clock settles at 1 per step.
      </Readout>
    </Viz>
  );
}
