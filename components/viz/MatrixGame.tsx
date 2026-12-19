"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "hands" | "three" | "small" | "poker";
const GAMES: Record<Key, { label: string; A: number[][] }> = {
  hands: {
    label: "one or two hands",
    A: [
      [-10, 20],
      [10, -10],
    ],
  },
  three: {
    label: "three hands",
    A: [
      [-10, 20, 60],
      [10, -10, 80],
    ],
  },
  small: {
    label: "a 2 × 3 game",
    A: [
      [3, 4, 1],
      [2, 0, 3],
    ],
  },
  poker: {
    label: "simplified poker",
    A: [
      [0, 1, -1, 0],
      [1, 0, -1, -2],
    ],
  },
};

/** The smallest value over y in [0, 1] of the upper envelope max_j (y a_1j + (1 − y) a_2j), and where it occurs. */
function minimax(A: number[][]): { y: number; v: number } {
  const n = A[0].length;
  const g = (y: number) =>
    Math.max(
      ...Array.from({ length: n }, (_, j) => y * A[0][j] + (1 - y) * A[1][j]),
    );
  const cand = [0, 1];
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = A[0][i] - A[1][i] - (A[0][j] - A[1][j]);
      if (Math.abs(d) > 1e-12) {
        const y = (A[1][j] - A[1][i]) / d;
        if (y > 0 && y < 1) cand.push(y);
      }
    }
  let best = { y: 0, v: Infinity };
  for (const y of cand) if (g(y) < best.v - 1e-12) best = { y, v: g(y) };
  return best;
}

/** Strang 8.5 (mixed strategies, minimax, the value of a matrix game): the row player mixes two rows to make the column player's best reply as small as possible. */
export function MatrixGame() {
  const [key, setKey] = useState<Key>("hands");
  const [y, setY] = useState(0.5);
  const { A } = GAMES[key];
  const n = A[0].length;
  const line = (j: number, t: number) => t * A[0][j] + (1 - t) * A[1][j];
  const here = Array.from({ length: n }, (_, j) => line(j, y));
  const worst = Math.max(...here);
  const reply = here.indexOf(worst);
  const opt = minimax(A);
  const all = A.flat();
  const lo = Math.min(...all) - 5;
  const hi = Math.max(...all) + 5;
  const colours = [
    "var(--link)",
    "var(--success)",
    "var(--error)",
    "currentColor",
  ];

  return (
    <Viz label="Mixed strategies and the value of a game">
      <Controls>
        <Choice
          label="game"
          options={(Object.keys(GAMES) as Key[]).map((k) => ({
            value: k,
            label: GAMES[k].label,
          }))}
          value={key}
          onChange={setKey}
        />
        <Stepper
          label="y (weight on row 1)"
          value={y}
          min={0}
          max={1}
          step={0.05}
          onChange={setY}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <Plot
        xmin={0}
        xmax={1}
        ymin={lo}
        ymax={hi}
        width={420}
        height={300}
        label="for each column, the expected payment as a function of the row player's weight y, with the upper envelope"
      >
        {(s) => (
          <>
            {Array.from({ length: n }, (_, j) => (
              <line
                key={j}
                x1={s.x(0)}
                y1={s.y(line(j, 0))}
                x2={s.x(1)}
                y2={s.y(line(j, 1))}
                stroke={colours[j]}
                strokeWidth={j === reply ? 2.5 : 1.5}
                strokeOpacity={j === reply ? 1 : 0.6}
              />
            ))}
            <polyline
              points={Array.from({ length: 201 }, (_, k) => {
                const t = k / 200;
                return `${s.x(t)},${s.y(Math.max(...Array.from({ length: n }, (_, j) => line(j, t))))}`;
              }).join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              strokeDasharray="5 3"
            />
            <circle cx={s.x(opt.y)} cy={s.y(opt.v)} r={5} fill="currentColor" />
            <line
              x1={s.x(y)}
              y1={s.y(lo)}
              x2={s.x(y)}
              y2={s.y(hi)}
              stroke="currentColor"
              strokeOpacity={0.4}
            />
            <circle cx={s.x(y)} cy={s.y(worst)} r={5} fill={colours[reply]} />
          </>
        )}
      </Plot>
      <Readout>
        Payoff matrix (payments to X; Y picks the row, X the column): [
        {A.map((r) => r.join("  ")).join(" ; ")}]. Y plays row 1 with
        probability y = {fmt(y, 2)}. Against that, column{" "}
        {here.map((v, j) => `${j + 1} pays ${fmt(v, 2)}`).join(", column ")}, so
        X replies with column {reply + 1} and Y loses {fmt(worst, 2)} on
        average. The dashed upper envelope is Y&apos;s loss for each y; its
        lowest point (black dot) is y* = {fmt(opt.y, 3)} with loss{" "}
        {fmt(opt.v, 3)}. That number is the value of the game: Y can hold X to
        it, and X can guarantee it.
      </Readout>
    </Viz>
  );
}
