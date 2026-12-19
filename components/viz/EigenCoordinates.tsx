"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Pair = [number, number];
type Case = "sym" | "tri" | "reflect";
const CASES: Record<
  Case,
  {
    label: string;
    A: [number, number, number, number];
    l: Pair;
    x1: Pair;
    x2: Pair;
  }
> = {
  sym: {
    label: "[1.25 .75; .75 1.25]",
    A: [1.25, 0.75, 0.75, 1.25],
    l: [2, 0.5],
    x1: [1, 1],
    x2: [-1, 1],
  },
  tri: {
    label: "[.5 1; 0 1.5]",
    A: [0.5, 1, 0, 1.5],
    l: [1.5, 0.5],
    x1: [1, 1],
    x2: [1, 0],
  },
  reflect: {
    label: "[.6 .8; .8 −.6]",
    A: [0.6, 0.8, 0.8, -0.6],
    l: [1, -1],
    x1: [2, 1],
    x2: [-1, 2],
  },
};

// A small house, so that turning and flipping are visible.
const HOUSE: Pair[] = [
  [0.2, 0.2],
  [1, 0.2],
  [1, 0.8],
  [0.6, 1.2],
  [0.2, 0.8],
];

const f2 = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r < 0 ? `−${-r}` : String(r);
};

/** Lay 5.4 (theorem 8, diagonal matrix representation), Treil 4.2: in the basis of eigenvectors the map x ↦ Ax only stretches the coordinate axes. */
export function EigenCoordinates() {
  const [c, setC] = useState<Case>("sym");
  const [k, setK] = useState(1);
  const { A, l, x1, x2 } = CASES[c];
  const apply = ([x, y]: Pair, times: number): Pair => {
    let p: Pair = [x, y];
    for (let i = 0; i < times; i++)
      p = [A[0] * p[0] + A[1] * p[1], A[2] * p[0] + A[3] * p[1]];
    return p;
  };
  // Eigen-coordinates: solve c1 x1 + c2 x2 = p.
  const det = x1[0] * x2[1] - x2[0] * x1[1];
  const coords = ([x, y]: Pair): Pair => [
    (x * x2[1] - x2[0] * y) / det,
    (x1[0] * y - x * x1[1]) / det,
  ];
  const before = HOUSE;
  const after = HOUSE.map((p) => apply(p, k));
  const cBefore = before.map(coords);
  const cAfter = after.map(coords);
  const span = (pts: Pair[]) =>
    Math.max(2, ...pts.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)])) * 1.15;
  const R1 = span([...before, ...after]);
  const R2 = span([...cBefore, ...cAfter]);
  const pts = (
    p: Pair[],
    s: { x: (n: number) => number; y: (n: number) => number },
  ) => p.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  const axis = (
    v: Pair,
    R: number,
    s: { x: (n: number) => number; y: (n: number) => number },
    color: string,
  ) => {
    const t = (3 * R) / Math.hypot(...v);
    return (
      <line
        x1={s.x(-t * v[0])}
        y1={s.y(-t * v[1])}
        x2={s.x(t * v[0])}
        y2={s.y(t * v[1])}
        stroke={color}
        strokeDasharray="6 4"
        opacity={0.7}
      />
    );
  };

  return (
    <Viz label="The same map in standard and in eigenvector coordinates">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
        <Stepper
          label="apply A, times"
          value={k}
          min={0}
          max={4}
          onChange={setK}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={-R1}
          xmax={R1}
          ymin={-R1}
          ymax={R1}
          width={320}
          height={320}
          label="standard coordinates: the house and its image"
        >
          {(s) => (
            <>
              {axis(x1, R1, s, "var(--error)")}
              {axis(x2, R1, s, "var(--success)")}
              <polygon
                points={pts(before, s)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.6}
              />
              <polygon
                points={pts(after, s)}
                fill="var(--link)"
                fillOpacity={0.2}
                stroke="var(--link)"
                strokeWidth={2}
              />
              <circle
                cx={s.x(after[3][0])}
                cy={s.y(after[3][1])}
                r={4}
                fill="var(--link)"
              />
            </>
          )}
        </Plot>
        <Plot
          xmin={-R2}
          xmax={R2}
          ymin={-R2}
          ymax={R2}
          width={320}
          height={320}
          label="eigenvector coordinates: the same house and its image"
        >
          {(s) => (
            <>
              <line
                x1={s.x(-R2)}
                y1={s.y(0)}
                x2={s.x(R2)}
                y2={s.y(0)}
                stroke="var(--error)"
                strokeDasharray="6 4"
                opacity={0.7}
              />
              <line
                x1={s.x(0)}
                y1={s.y(-R2)}
                x2={s.x(0)}
                y2={s.y(R2)}
                stroke="var(--success)"
                strokeDasharray="6 4"
                opacity={0.7}
              />
              <polygon
                points={pts(cBefore, s)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.6}
              />
              <polygon
                points={pts(cAfter, s)}
                fill="var(--link)"
                fillOpacity={0.2}
                stroke="var(--link)"
                strokeWidth={2}
              />
              <circle
                cx={s.x(cAfter[3][0])}
                cy={s.y(cAfter[3][1])}
                r={4}
                fill="var(--link)"
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        left: x and y as usual, with the eigenvector lines (red: x1, green: x2)
        · right: coordinates c1, c2 with x = c1x1 + c2x2, so the eigenvector
        lines are the axes · dashed: the house · filled: after A<sup>{k}</sup>
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        x1 = ({f2(x1[0])}, {f2(x1[1])}), λ1 = {f2(l[0])} · x2 = ({f2(x2[0])},{" "}
        {f2(x2[1])}), λ2 = {f2(l[1])} · matrix in the eigenbasis: [
        {f2(l[0] ** k)} 0; 0 {f2(l[1] ** k)}]
      </p>
      <Readout>
        {k === 0
          ? "Nothing applied yet. Step up the number of applications."
          : `On the left the house is sheared and turned. On the right the same motion is just a stretch by ${f2(l[0] ** k)} along the c1 axis and by ${f2(l[1] ** k)} along the c2 axis${l[1] < 0 ? " (a negative factor is a flip)" : ""}: in the eigenvector basis the matrix of the map is diagonal.`}
      </Readout>
    </Viz>
  );
}
