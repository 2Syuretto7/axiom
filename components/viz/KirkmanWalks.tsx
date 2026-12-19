"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Plan = { girls: number; days: number[][][] };

/** Nine girls: the four parallel classes of the Tictactoe plane (girls numbered 0 to 8 row by row). */
const NINE: Plan = {
  girls: 9,
  days: [
    [[0, 1, 2], [3, 4, 5], [6, 7, 8]],
    [[0, 3, 6], [1, 4, 7], [2, 5, 8]],
    [[0, 4, 8], [1, 5, 6], [2, 3, 7]],
    [[0, 5, 7], [1, 3, 8], [2, 4, 6]],
  ],
};

/** Fifteen girls: one solution of Kirkman's problem, found by a backtracking search. */
const FIFTEEN: Plan = {
  girls: 15,
  days: [
    [[0, 4, 8], [1, 5, 11], [2, 3, 10], [6, 7, 12], [9, 13, 14]],
    [[0, 2, 9], [1, 4, 10], [3, 12, 14], [5, 6, 8], [7, 11, 13]],
    [[0, 5, 7], [1, 2, 12], [3, 9, 11], [4, 6, 14], [8, 10, 13]],
    [[0, 12, 13], [1, 3, 8], [2, 6, 11], [4, 5, 9], [7, 10, 14]],
    [[0, 1, 14], [2, 7, 8], [3, 5, 13], [4, 11, 12], [6, 9, 10]],
    [[0, 10, 11], [1, 6, 13], [2, 5, 14], [3, 4, 7], [8, 9, 12]],
    [[0, 3, 6], [1, 7, 9], [2, 4, 13], [5, 10, 12], [8, 11, 14]],
  ],
};

const PLANS: Record<string, Plan> = { nine: NINE, fifteen: FIFTEEN };
const NAME = "ABCDEFGHIJKLMNO";

/** Lovász 14.4: the schoolgirls' walks. Each day the girls walk in rows of three; by the end every two girls have shared a row exactly once. */
export function KirkmanWalks() {
  const [key, setKey] = useState("nine");
  const [d, setD] = useState(1);
  const plan = PLANS[key];
  const n = plan.girls;
  const days = Math.min(d, plan.days.length);
  const met: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  plan.days.slice(0, days).forEach((day, k) =>
    day.forEach((t) => {
      for (const a of t) for (const b of t) if (a !== b) met[a][b] = k + 1;
    }),
  );
  const pairs = days * n;
  const cell = n === 9 ? 22 : 15;
  return (
    <Viz label="The schoolgirls' walks">
      <Controls>
        <Choice
          label="girls"
          options={[
            { value: "nine", label: "9 girls" },
            { value: "fifteen", label: "15 girls (Kirkman)" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setD(1);
          }}
        />
        <Stepper label="days walked" value={days} min={0} max={plan.days.length} onChange={setD} />
      </Controls>
      <div className="mono-line">
        {plan.days.slice(0, days).map((day, k) => (
          <div key={k}>
            day {k + 1}: {day.map((t) => t.map((g) => NAME[g]).join("")).join("  ")}
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${cell * (n + 1) + 4} ${cell * (n + 1) + 4}`} style={{ width: "100%", maxWidth: 360, display: "block", margin: "0.5rem auto 0" }} role="img" aria-label="table of which day each pair of girls walked together">
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <text x={cell * (i + 1.5)} y={cell * 0.7} fontSize={cell * 0.55} textAnchor="middle" fill="currentColor">
              {NAME[i]}
            </text>
            <text x={cell * 0.5} y={cell * (i + 1.7)} fontSize={cell * 0.55} textAnchor="middle" fill="currentColor">
              {NAME[i]}
            </text>
            {Array.from({ length: n }, (_, j) => (
              <g key={j}>
                <rect x={cell * (j + 1)} y={cell * (i + 1)} width={cell} height={cell} fill={i === j ? "currentColor" : met[i][j] ? "var(--link)" : "var(--canvas)"} fillOpacity={i === j ? 0.15 : met[i][j] ? 0.3 : 1} stroke="currentColor" strokeOpacity={0.3} />
                {met[i][j] ? (
                  <text x={cell * (j + 1.5)} y={cell * (i + 1.7)} fontSize={cell * 0.5} textAnchor="middle" fill="currentColor">
                    {met[i][j]}
                  </text>
                ) : null}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Readout>
        After {days} {days === 1 ? "day" : "days"}, {pairs} of the {(n * (n - 1)) / 2} pairs have walked together, each exactly once; the table shows the day. Each day covers {n} new pairs, so {(n - 1) / 2} days are needed.
      </Readout>
    </Viz>
  );
}
