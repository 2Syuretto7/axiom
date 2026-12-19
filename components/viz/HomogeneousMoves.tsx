"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type M3 = number[][];

const C30 = Math.cos(Math.PI / 6);
const OPS: Record<string, { label: string; m: M3; linear: boolean }> = {
  rot30: {
    label: "rotate 30°",
    m: [
      [C30, -0.5, 0],
      [0.5, C30, 0],
      [0, 0, 1],
    ],
    linear: true,
  },
  rot90: {
    label: "rotate 90°",
    m: [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
    linear: true,
  },
  scale: {
    label: "scale by 1.5",
    m: [
      [1.5, 0, 0],
      [0, 1.5, 0],
      [0, 0, 1],
    ],
    linear: true,
  },
  shear: {
    label: "shear x by 0.25y",
    m: [
      [1, 0.25, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    linear: true,
  },
  reflect: {
    label: "reflect in y-axis",
    m: [
      [-1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
    linear: true,
  },
  right: {
    label: "translate by (2, 1)",
    m: [
      [1, 0, 2],
      [0, 1, 1],
      [0, 0, 1],
    ],
    linear: false,
  },
  left: {
    label: "translate by (−2, −1)",
    m: [
      [1, 0, -2],
      [0, 1, -1],
      [0, 0, 1],
    ],
    linear: false,
  },
};
type OpKey = keyof typeof OPS;

const I3: M3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const mul = (A: M3, B: M3): M3 =>
  A.map((r) =>
    [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]),
  );
const apply = (M: M3, [x, y]: [number, number]): [number, number] => [
  M[0][0] * x + M[0][1] * y + M[0][2],
  M[1][0] * x + M[1][1] * y + M[1][2],
];

// A small house with a door, drawn as a closed outline plus a door: vertices in the data matrix.
const HOUSE: [number, number][] = [
  [0, 0],
  [2, 0],
  [2, 1.5],
  [1, 2.5],
  [0, 1.5],
  [0, 0],
];
const DOOR: [number, number][] = [
  [0.8, 0],
  [0.8, 0.8],
  [1.2, 0.8],
  [1.2, 0],
];

const path = (
  pts: [number, number][],
  s: { x: (v: number) => number; y: (v: number) => number },
) => pts.map(([x, y], i) => `${i ? "L" : "M"}${s.x(x)},${s.y(y)}`).join(" ");

/** Lay 2.7: homogeneous coordinates turn translations into matrices, and a sequence of moves into one product. */
export function HomogeneousMoves() {
  const [ops, setOps] = useState<OpKey[]>(["rot90", "right"]);
  const M = ops.reduce((acc, k) => mul(OPS[k].m, acc), I3);
  const steps = ops.map((_, i) =>
    ops.slice(0, i + 1).reduce((acc, k) => mul(OPS[k].m, acc), I3),
  );
  const add = (k: OpKey) => setOps(ops.length >= 6 ? ops : [...ops, k]);
  const anyTranslate = ops.some((k) => !OPS[k].linear);
  const fixesOrigin = Math.abs(M[0][2]) < 1e-9 && Math.abs(M[1][2]) < 1e-9;
  const R = 6;

  return (
    <Viz label="Moving a figure with 3 × 3 matrices">
      <Controls>
        {(Object.keys(OPS) as OpKey[]).map((k) => (
          <button
            key={k}
            type="button"
            className="choice-option"
            onClick={() => add(k)}
            disabled={ops.length >= 6}
          >
            {OPS[k].label}
          </button>
        ))}
      </Controls>
      <Controls>
        <button
          type="button"
          className="choice-option"
          onClick={() => setOps(ops.slice(0, -1))}
          disabled={ops.length === 0}
        >
          undo last move
        </button>
        <button
          type="button"
          className="choice-option"
          onClick={() => setOps([])}
          disabled={ops.length === 0}
        >
          clear
        </button>
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        moves, first to last:{" "}
        {ops.length
          ? ops.map((k) => OPS[k].label).join(" → ")
          : "none yet (the identity)"}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the house before and after the moves"
        >
          {(s) => (
            <>
              <path
                d={path(HOUSE, s)}
                fill="currentColor"
                fillOpacity={0.06}
                stroke="currentColor"
                strokeWidth={2}
              />
              <path
                d={path(DOOR, s)}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              />
              {steps.slice(0, -1).map((S, i) => (
                <path
                  key={i}
                  d={path(
                    HOUSE.map((p) => apply(S, p)),
                    s,
                  )}
                  fill="none"
                  stroke="var(--link)"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  opacity={0.7}
                />
              ))}
              <path
                d={path(
                  HOUSE.map((p) => apply(M, p)),
                  s,
                )}
                fill="var(--error)"
                fillOpacity={0.1}
                stroke="var(--error)"
                strokeWidth={2.5}
              />
              <path
                d={path(
                  DOOR.map((p) => apply(M, p)),
                  s,
                )}
                fill="none"
                stroke="var(--error)"
                strokeWidth={2.5}
              />
            </>
          )}
        </Plot>
        <table className="viz-table" aria-label="the composite 3 by 3 matrix">
          <tbody>
            {M.map((row, i) => (
              <tr key={i}>
                {row.map((t, j) => (
                  <td
                    key={j}
                    className={j === 2 && i < 2 ? "hot" : undefined}
                    style={{ textAlign: "center", minWidth: 52 }}
                  >
                    {fmt(t)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        black: original · dashed blue: after each earlier move · red: after all
        the moves · highlighted: the translation column
      </p>
      <Readout>
        {ops.length === 0
          ? "Add moves with the buttons. Each move is a 3 × 3 matrix acting on (x, y, 1); the whole sequence is their product, with the first move on the right."
          : `The composite matrix is the product of the ${ops.length} move${ops.length > 1 ? "s" : ""}, with the first move rightmost. Its top-left 2 × 2 block is the linear part, ${fmt(M[0][0])}, ${fmt(M[0][1])}; ${fmt(M[1][0])}, ${fmt(M[1][1])}, and its last column (${fmt(M[0][2])}, ${fmt(M[1][2])}) is where the origin goes. ${
              fixesOrigin
                ? anyTranslate
                  ? "The translations cancelled out, so the origin is fixed and the whole sequence is a linear map after all."
                  : "With no translation, the origin stays put: this is an ordinary linear map, padded with a row and column of the identity."
                : "The origin moves, so no 2 × 2 matrix could do this; the third coordinate makes it a matrix product all the same."
            } Try the moves in a different order: matrices do not commute, and nor do the pictures.`}
      </Readout>
    </Viz>
  );
}
