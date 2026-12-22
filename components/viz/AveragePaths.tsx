"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { expDraw, normalDraw, rng } from "./prob";

type Kind = "coin" | "expo" | "cauchy";
const DRAW: Record<Kind, (u: () => number) => number> = {
  coin: (u) => (u() < 0.5 ? 1 : 0),
  expo: (u) => expDraw(u, 2),
  cauchy: (u) => 0.5 + 0.25 * (normalDraw(u) / normalDraw(u)),
};

/** Blitzstein and Hwang, section 10.2: many running averages at once, and the one distribution for which they never settle. */
export function AveragePaths() {
  const [kind, setKind] = useState<Kind>("coin");
  const [p, setP] = useState(3);
  const [eps, setEps] = useState(10);
  const [seed, setSeed] = useState(1);
  const N = [50, 100, 200, 500, 1000, 2000, 5000][p];
  const e = eps / 100;
  const u = rng(seed * 101);
  const paths = Array.from({ length: 12 }, () => {
    const pts: [number, number][] = [];
    let sum = 0;
    let last = 0;
    for (let i = 1; i <= N; i++) {
      sum += DRAW[kind](u);
      if (i % Math.max(1, Math.floor(N / 250)) === 0) pts.push([i, sum / i]);
      if (Math.abs(sum / i - 0.5) > e) last = i;
    }
    return { pts, last };
  });
  const out = paths.filter((q) => Math.abs(q.pts[q.pts.length - 1][1] - 0.5) > e).length;
  return (
    <Viz label="twelve running averages">
      <Controls>
        <Choice
          label="values"
          value={kind}
          onChange={setKind}
          options={[
            { value: "coin", label: "coin, 0 or 1" },
            { value: "expo", label: "exponential, mean ½" },
            { value: "cauchy", label: "Cauchy, centre ½" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="number of values" value={p} min={0} max={6} onChange={setP} format={(v) => String([50, 100, 200, 500, 1000, 2000, 5000][v])} />
        <Stepper label="half-width of the band" value={eps} min={2} max={30} step={2} onChange={setEps} format={(v) => (v / 100).toFixed(2)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          again
        </button>
      </Controls>
      <Chart x={[0, N]} y={[0, 1]} label="Twelve sequences of running averages, with a band round one half" height={270}>
        {(s) => (
          <>
            <rect x={s.x(0)} width={s.x(N) - s.x(0)} y={s.y(0.5 + e)} height={s.y(0.5 - e) - s.y(0.5 + e)} fill="var(--success)" opacity={0.15} />
            {kind !== "cauchy" ? [1, -1].map((g) => <path key={g} d={curve((x) => Math.min(1, Math.max(0, 0.5 + g / Math.sqrt(x))), 1, N, s)} fill="none" stroke="var(--error)" strokeDasharray="4 4" />) : null}
            {paths.map((q, i) => (
              <polyline key={i} points={q.pts.map((c) => `${s.x(c[0])},${s.y(Math.min(1, Math.max(0, c[1])))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.1} opacity={0.7} />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        After {N} values, {out} of the 12 averages are outside the band. The last visits outside it were at times {paths.map((q) => q.last).sort((a, b) => a - b).join(", ")}. {kind === "cauchy" ? "For Cauchy values the average of n has the same distribution as a single one." : "The dashed curves are two standard deviations of the average from ½."}
      </Readout>
    </Viz>
  );
}
