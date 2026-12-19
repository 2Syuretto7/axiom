"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot } from "./plot";
import { matmul, num } from "./linalg";

const MAPS = {
  rot: { m: [[0, -1], [1, 0]], label: "turn 90°" },
  shear: { m: [[1, 1], [0, 1]], label: "shear" },
  flip: { m: [[1, 0], [0, -1]], label: "flip" },
  stretch: { m: [[2, 0], [0, 1]], label: "stretch x" },
} as const;
type Key = keyof typeof MAPS;

// An F, so that turns and flips can be told apart.
const SHAPE = [
  [0, 0], [0, 3], [2, 3], [2, 2.4], [0.6, 2.4], [0.6, 1.8], [1.6, 1.8], [1.6, 1.2], [0.6, 1.2], [0.6, 0],
];

const path = (m: number[][], s: { x: (v: number) => number; y: (v: number) => number }) =>
  SHAPE.map(([x, y]) => `${s.x(m[0][0] * x + m[0][1] * y)},${s.y(m[1][0] * x + m[1][1] * y)}`).join(" ");

const mstr = (m: number[][]) => `[${m.map((r) => r.map((x) => num(x)).join(" ")).join("; ")}]`;

/** Treil 1.5 and Strang 1.4: doing B and then A is the single matrix AB, and order matters. */
export function ComposeMaps() {
  const [a, setA] = useState<Key>("rot");
  const [b, setB] = useState<Key>("shear");
  const A = MAPS[a].m.map((r) => [...r]);
  const B = MAPS[b].m.map((r) => [...r]);
  const AB = matmul(A, B);
  const BA = matmul(B, A);
  const same = AB.every((r, i) => r.every((x, j) => x === BA[i][j]));
  const opts = (Object.keys(MAPS) as Key[]).map((k) => ({ value: k, label: MAPS[k].label }));
  return (
    <Viz label="Doing B, then A">
      <Controls>
        <span className="stepper-label">first B</span>
        <Choice label="B" value={b} onChange={(k: Key) => setB(k)} options={opts} />
      </Controls>
      <Controls>
        <span className="stepper-label">then A</span>
        <Choice label="A" value={a} onChange={(k: Key) => setA(k)} options={opts} />
      </Controls>
      <Plot xmin={-6} xmax={6} ymin={-6} ymax={6} width={420} height={420} label={`The letter F (grey), after B (green), and after B then A (red). AB = ${mstr(AB)}.`}>
        {(s) => (
          <>
            <polygon points={path([[1, 0], [0, 1]], s)} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.5} />
            <polygon points={path(B, s)} fill="var(--success)" fillOpacity={0.15} stroke="var(--success)" />
            <polygon points={path(AB, s)} fill="var(--error)" fillOpacity={0.2} stroke="var(--error)" strokeWidth={2} />
            <polygon points={path(BA, s)} fill="none" stroke="var(--link)" strokeDasharray="5 4" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        A = {mstr(A)} · B = {mstr(B)}
        <br />
        <span className="hot">AB = {mstr(AB)}</span> · BA = {mstr(BA)}
      </p>
      <Readout>
        {`Grey: the original F. Green: after B. Red: after B and then A, which is the single matrix AB (the columns of AB are A times the columns of B). Dashed blue: the other order, BA. ${same ? "Here the two orders agree: AB = BA." : "The two orders give different shapes, so AB ≠ BA."}`}
      </Readout>
    </Viz>
  );
}
