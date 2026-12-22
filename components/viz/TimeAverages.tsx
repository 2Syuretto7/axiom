"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

type Run = (u: () => number) => () => number;
const G = (Math.sqrt(5) - 1) / 2;
const S: Record<string, { make: Run; mean: number; say: string }> = {
  "independent tosses": { make: (u) => () => (u() < 0.5 ? 1 : 0), mean: 0.5, say: "Independent: every run tends to ½." },
  "a sticky chain": { make: (u) => { let x = u() < 0.5 ? 1 : 0; return () => { const y = x; if (u() < 0.05) x = 1 - x; return y; }; }, mean: 0.5, say: "Dependent, and slower, but ergodic: every run tends to ½." },
  "steps around a circle": { make: (u) => { let t = u(); return () => { const y = t < 0.5 ? 1 : 0; t = (t + G) % 1; return y; }; }, mean: 0.5, say: "Only the start is random; the rest is clockwork. Still every run tends to ½, and very fast." },
  "a coin of unknown bias": { make: (u) => { const p = u(); return () => (u() < p ? 1 : 0); }, mean: 0.5, say: "Stationary but not ergodic: each run has its own limit, the bias of its coin. Only the mean over many runs is ½." },
};

/** Ross and Peköz, section 1.10: long-run averages of stationary sequences, twelve runs at once. */
export function TimeAverages() {
  const [kind, setKind] = useState("independent tosses");
  const [k, setK] = useState(2);
  const [seed, setSeed] = useState(1);
  const N = [100, 300, 1000, 3000, 10000][k];
  const { make, mean, say } = S[kind];
  const runs = Array.from({ length: 12 }, (_, r) => {
    const next = make(rng(100 * seed + r));
    const pts: [number, number][] = [];
    let s = 0;
    for (let i = 1; i <= N; i++) {
      s += next();
      if (i % Math.max(1, Math.floor(N / 250)) === 0 || i < 20) pts.push([i, s / i]);
    }
    return pts;
  });
  return (
    <Viz label="time averages">
      <Choice label="sequence" options={Object.keys(S).map((x) => ({ value: x, label: x }))} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="length" value={k} min={0} max={4} format={(v) => String([100, 300, 1000, 3000, 10000][v])} onChange={setK} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          twelve new runs
        </button>
      </Controls>
      <Chart x={[0, N]} y={[0, 1]} height={240} label="Averages of the first n values in twelve runs">
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(N)} y1={s.y(mean)} y2={s.y(mean)} stroke="currentColor" strokeDasharray="4 4" />
            {runs.map((p, i) => (
              <polyline key={i} points={p.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")} fill="none" stroke={i % 2 ? "var(--link)" : "var(--success)"} strokeWidth={1.3} opacity={0.75} />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Averages after {N} steps: {runs.map((p) => p[p.length - 1][1].toFixed(2)).join(", ")}. {say}
      </Readout>
    </Viz>
  );
}
