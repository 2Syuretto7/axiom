"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { normalDraw, rng } from "./prob";

/** Blitzstein and Hwang, section 9.5: the variance within the groups plus the variance between them. */
export function EveLaw() {
  const [gap, setGap] = useState(4);
  const [s1, setS1] = useState(1);
  const [s3, setS3] = useState(2);
  const mu = [-gap / 2, 0, gap / 2].map((v) => v * 1);
  const sd = [s1, 1, s3].map((v) => v * 0.5);
  const u = rng(5);
  const within = (sd[0] ** 2 + sd[1] ** 2 + sd[2] ** 2) / 3;
  const between = (mu[0] ** 2 + mu[2] ** 2) / 3;
  const colour = ["var(--link)", "var(--success)", "var(--error)"];
  const total = within + between;
  return (
    <Viz label="within and between">
      <Controls>
        <Stepper label="distance of the group means" value={gap} min={0} max={8} onChange={setGap} format={(v) => (v / 2).toFixed(1)} />
        <Stepper label="spread of group 1" value={s1} min={0} max={4} onChange={setS1} format={(v) => (v / 2).toFixed(1)} />
        <Stepper label="spread of group 3" value={s3} min={0} max={4} onChange={setS3} format={(v) => (v / 2).toFixed(1)} />
      </Controls>
      <Chart x={[0, 4]} y={[-7, 7]} label="Three groups with their means" height={260}>
        {(s) => (
          <>
            {[0, 1, 2].map((g) =>
              Array.from({ length: 120 }, (_, i) => {
                const x = g + 1 + (u() - 0.5) * 0.5;
                const y = mu[g] + sd[g] * normalDraw(u);
                return Math.abs(y) < 7 ? <circle key={`${g}-${i}`} cx={s.x(x)} cy={s.y(y)} r={2} fill={colour[g]} opacity={0.45} /> : null;
              }),
            )}
            {[0, 1, 2].map((g) => (
              <line key={g} x1={s.x(g + 0.65)} x2={s.x(g + 1.35)} y1={s.y(mu[g])} y2={s.y(mu[g])} stroke="currentColor" strokeWidth={2.5} />
            ))}
            <line x1={s.x(0)} x2={s.x(4)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeDasharray="4 4" opacity={0.6} />
          </>
        )}
      </Chart>
      <svg viewBox="0 0 520 34" role="img" aria-label="The two parts of the variance" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        <rect x={10} y={6} width={(500 * within) / 14} height={20} fill="var(--link)" opacity={0.8} />
        <rect x={10 + (500 * within) / 14} y={6} width={(500 * between) / 14} height={20} fill="var(--error)" opacity={0.8} />
      </svg>
      <Readout>
        Choose a group at random, then a member of it. Mean of the variances within the groups (blue): {within.toFixed(3)}. Variance of the group means (red): {between.toFixed(3)}. Together {total.toFixed(3)}, the variance of Y. Knowing the group explains {total > 0 ? Math.round((100 * between) / total) : 0}% of it.
      </Readout>
    </Viz>
  );
}
