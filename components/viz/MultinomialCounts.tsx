"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { poissonDraw, rng } from "./prob";

/** Blitzstein and Hwang, sections 7.4 and 4.8: two counts of a multinomial compete; make the total Poisson and they become independent. */
export function MultinomialCounts() {
  const [mode, setMode] = useState<"fixed" | "poisson">("fixed");
  const [a, setA] = useState(8);
  const [b, setB] = useState(8);
  const [seed, setSeed] = useState(1);
  const n = 40;
  const p1 = a / 20;
  const p2 = b / 20;
  const u = rng(seed * 13 + 1);
  const runs = Array.from({ length: 500 }, () => {
    const m = mode === "fixed" ? n : poissonDraw(u, n);
    let x = 0;
    let y = 0;
    for (let i = 0; i < m; i++) {
      const v = u();
      if (v < p1) x++;
      else if (v < p1 + p2) y++;
    }
    return [x, y, u() * 0.7 - 0.35, u() * 0.7 - 0.35];
  });
  const avg = (f: (r: number[]) => number) => runs.reduce((s, r) => s + f(r), 0) / runs.length;
  const mx = avg((r) => r[0]);
  const my = avg((r) => r[1]);
  const r = avg((q) => (q[0] - mx) * (q[1] - my)) / Math.sqrt(avg((q) => (q[0] - mx) ** 2) * avg((q) => (q[1] - my) ** 2));
  const theory = mode === "fixed" ? -Math.sqrt((p1 * p2) / ((1 - p1) * (1 - p2))) : 0;
  return (
    <Viz label="balls in three boxes">
      <Controls>
        <Choice
          label="number of balls"
          value={mode}
          onChange={setMode}
          options={[
            { value: "fixed", label: "exactly 40 balls" },
            { value: "poisson", label: "Pois(40) balls" },
          ]}
        />
        <Stepper label="box 1 probability" value={a} min={2} max={10} onChange={setA} format={(v) => (v / 20).toFixed(2)} />
        <Stepper label="box 2 probability" value={b} min={2} max={9} onChange={setB} format={(v) => (v / 20).toFixed(2)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          run again
        </button>
      </Controls>
      <Chart x={[0, 40]} y={[0, 40]} width={400} height={360} label="Numbers of balls in boxes 1 and 2 in 500 runs">
        {(s) => (
          <>
            {mode === "fixed" ? <line x1={s.x(0)} y1={s.y(40)} x2={s.x(40)} y2={s.y(0)} stroke="currentColor" opacity={0.5} strokeDasharray="4 3" /> : null}
            {runs.map((q, i) => (
              <circle key={i} cx={s.x(q[0] + q[2])} cy={s.y(q[1] + q[3])} r={2.4} fill="var(--link)" opacity={0.55} />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        500 runs. Across: balls in box 1, average {mx.toFixed(1)}. Up: balls in box 2, average {my.toFixed(1)}. A ball misses both with probability {(1 - p1 - p2).toFixed(2)}. Correlation {r.toFixed(2).replace("-0.00", "0.00")} (theory {theory.toFixed(2)}).{" "}
        {mode === "fixed" ? "A ball in box 1 is a ball not in box 2." : "With a Poisson number of balls the two counts are independent."}
      </Readout>
    </Viz>
  );
}
