"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Rosen 8.1, Example 6: seven talks, sorted by end time (hours on a 24-hour clock). */
const TALKS = [
  { s: 8, e: 10 },
  { s: 9, e: 11 },
  { s: 10.5, e: 12 },
  { s: 9.5, e: 13 },
  { s: 8.5, e: 14 },
  { s: 11, e: 14 },
  { s: 13, e: 14 },
];

const WEIGHTS: Record<string, number[]> = {
  a: [20, 10, 50, 30, 15, 25, 40],
  b: [100, 5, 10, 20, 25, 40, 30],
  c: [2, 3, 8, 5, 4, 7, 10],
  d: [10, 8, 7, 25, 20, 30, 5],
};

const P = TALKS.map((t, j) => {
  let best = 0;
  for (let i = 0; i < j; i++) if (TALKS[i].e <= t.s) best = i + 1;
  return best;
});

/** Rosen 8.1, Algorithm 1: dynamic programming for the largest total attendance. */
export function TalkSchedule() {
  const [set, setSet] = useState("a");
  const [step, setStep] = useState(7);
  const w = WEIGHTS[set];
  const T = [0];
  for (let j = 1; j <= 7; j++) T.push(Math.max(w[j - 1] + T[P[j - 1]], T[j - 1]));
  const chosen: number[] = [];
  let j = step;
  while (j > 0) {
    if (w[j - 1] + T[P[j - 1]] >= T[j - 1]) {
      chosen.push(j);
      j = P[j - 1];
    } else j -= 1;
  }
  const X = (h: number) => ((h - 8) / 6) * 440 + 20;
  const cur = step;
  return (
    <Viz label="scheduling talks by dynamic programming">
      <Controls>
        <Choice
          label="attendances"
          options={Object.keys(WEIGHTS).map((k) => ({ value: k, label: `(${k}) ${WEIGHTS[k].join(", ")}` }))}
          value={set}
          onChange={setSet}
        />
      </Controls>
      <Controls>
        <Stepper label="computed up to talk j" value={step} min={1} max={7} onChange={setStep} />
      </Controls>
      <svg viewBox="0 0 480 200" style={{ width: "100%", maxWidth: 480, display: "block", margin: "0 auto" }}>
        {[8, 9, 10, 11, 12, 13, 14].map((h) => (
          <g key={h}>
            <line x1={X(h)} x2={X(h)} y1={0} y2={182} stroke="currentColor" opacity={0.15} />
            <text x={X(h)} y={196} fontSize={10} textAnchor="middle" fill="currentColor">
              {h}:00
            </text>
          </g>
        ))}
        {TALKS.map((t, i) => {
          const on = chosen.includes(i + 1);
          const active = i + 1 <= step;
          return (
            <g key={i} opacity={active ? 1 : 0.3}>
              <rect
                x={X(t.s)}
                y={8 + i * 25}
                width={X(t.e) - X(t.s)}
                height={18}
                rx={3}
                fill={on ? "var(--error)" : "var(--link)"}
                opacity={on ? 0.85 : 0.35}
              />
              <text x={X(t.s) + 4} y={21 + i * 25} fontSize={11} fill="currentColor">
                {`talk ${i + 1}: ${w[i]}`}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>j</th>
            {[1, 2, 3, 4, 5, 6, 7].map((k) => (
              <td key={k}>{k}</td>
            ))}
          </tr>
          <tr>
            <th>p(j)</th>
            {P.map((p, k) => (
              <td key={k}>{p}</td>
            ))}
          </tr>
          <tr>
            <th>T(j)</th>
            {T.slice(1).map((t, k) => (
              <td key={k} className={k + 1 === cur ? "hot" : undefined}>
                {k + 1 <= step ? t : ""}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`T(${cur}) = max(w${cur} + T(p(${cur})), T(${cur - 1})) = max(${w[cur - 1]} + ${T[P[cur - 1]]}, ${T[cur - 1]}) = ${T[cur]}. The best schedule of the first ${cur} talks (red) is talks ${[...chosen].reverse().join(", ")}, with ${T[cur]} attendees in all. Each T(j) is computed once from earlier values and stored, so the work is linear in the number of talks.`}
      </Readout>
    </Viz>
  );
}
