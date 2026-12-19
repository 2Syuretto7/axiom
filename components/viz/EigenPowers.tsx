"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";

type Case = "markov" | "decay" | "grow";
type Pair = [number, number];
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
  markov: {
    label: "[.8 .3; .2 .7]",
    A: [0.8, 0.3, 0.2, 0.7],
    l: [1, 0.5],
    x1: [0.6, 0.4],
    x2: [1, -1],
  },
  decay: {
    label: "[.6 .9; .1 .6]",
    A: [0.6, 0.9, 0.1, 0.6],
    l: [0.9, 0.3],
    x1: [3, 1],
    x2: [3, -1],
  },
  grow: {
    label: "[1 .5; .5 1]",
    A: [1, 0.5, 0.5, 1],
    l: [1.5, 0.5],
    x1: [1, 1],
    x2: [1, -1],
  },
};

const f2 = (n: number) => {
  const r = Math.round(n * 1000) / 1000;
  return r < 0 ? `−${-r}` : String(r);
};

/** Strang 5.2 (powers A^k = SΛ^kS^{-1}), Lay 5.3 (diagonalization), Treil 4.2: split u0 into eigenvectors and each piece is multiplied by its own λ at every step. */
export function EigenPowers() {
  const [c, setC] = useState<Case>("markov");
  const [u1, setU1] = useState(1);
  const [u2, setU2] = useState(0);
  const [k, setK] = useState(0);
  const { l, x1, x2 } = CASES[c];
  // Solve c1 x1 + c2 x2 = u0.
  const det = x1[0] * x2[1] - x2[0] * x1[1];
  const c1 = (u1 * x2[1] - x2[0] * u2) / det;
  const c2 = (x1[0] * u2 - u1 * x1[1]) / det;
  const p1: Pair = [c1 * l[0] ** k * x1[0], c1 * l[0] ** k * x1[1]];
  const p2: Pair = [c2 * l[1] ** k * x2[0], c2 * l[1] ** k * x2[1]];
  const uk: Pair = [p1[0] + p2[0], p1[1] + p2[1]];
  const trail: Pair[] = Array.from({ length: k + 1 }, (_, j) => [
    c1 * l[0] ** j * x1[0] + c2 * l[1] ** j * x2[0],
    c1 * l[0] ** j * x1[1] + c2 * l[1] ** j * x2[1],
  ]);
  const R =
    Math.max(
      1.5,
      ...trail.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)]),
      ...[p1, p2].flatMap(([x, y]) => [Math.abs(x), Math.abs(y)]),
    ) * 1.15;
  const line = (
    v: Pair,
    s: { x: (n: number) => number; y: (n: number) => number },
  ) => {
    const t = (3 * R) / Math.hypot(...v);
    return (
      <line
        x1={s.x(-t * v[0])}
        y1={s.y(-t * v[1])}
        x2={s.x(t * v[0])}
        y2={s.y(t * v[1])}
        stroke="currentColor"
        strokeDasharray="5 4"
        opacity={0.4}
      />
    );
  };

  return (
    <Viz label="Powers of a matrix through its eigenvectors">
      <Controls>
        <Choice
          label="matrix"
          value={c}
          onChange={(v) => {
            setC(v);
            setK(0);
          }}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="u0, first"
          value={u1}
          min={-2}
          max={2}
          step={0.5}
          onChange={setU1}
          format={f2}
        />
        <Stepper
          label="u0, second"
          value={u2}
          min={-2}
          max={2}
          step={0.5}
          onChange={setU2}
          format={f2}
        />
        <Stepper label="k" value={k} min={0} max={12} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="u_k and its two eigenvector pieces"
        >
          {(s) => (
            <>
              {line(x1, s)}
              {line(x2, s)}
              <polyline
                points={trail.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                fill="none"
                stroke="currentColor"
                opacity={0.35}
              />
              {trail.map(([x, y], j) => (
                <circle
                  key={j}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={2.5}
                  fill="currentColor"
                  opacity={0.45}
                />
              ))}
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p1[0]}
                y1={p1[1]}
                color="var(--error)"
                width={2}
              />
              <Arrow
                s={s}
                x0={p1[0]}
                y0={p1[1]}
                x1={uk[0]}
                y1={uk[1]}
                color="var(--success)"
                width={2}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={uk[0]}
                y1={uk[1]}
                color="var(--link)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: u<sub>k</sub> = A<sup>k</sup>u<sub>0</sub> · red: c<sub>1</sub>λ
        <sub>1</sub>
        <sup>k</sup>x<sub>1</sub> · green: c<sub>2</sub>λ<sub>2</sub>
        <sup>k</sup>x<sub>2</sub> · dashed: the eigenvector lines · dots: the
        earlier u<sub>j</sub>
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        λ = {f2(l[0])}, {f2(l[1])} · x1 = ({f2(x1[0])}, {f2(x1[1])}), x2 = (
        {f2(x2[0])}, {f2(x2[1])}) · c1 = {f2(c1)}, c2 = {f2(c2)}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        u{k} = {f2(c1)}·({f2(l[0])})^{k} x1 + {f2(c2)}·({f2(l[1])})^{k} x2 = (
        {f2(uk[0])}, {f2(uk[1])})
      </p>
      <Readout>
        {u1 === 0 && u2 === 0
          ? "u0 = 0 stays at 0. Choose a nonzero starting vector."
          : c1 === 0 || c2 === 0
            ? "u0 lies on an eigenvector line, so every power just rescales it."
            : `Each piece is multiplied by its own eigenvalue at every step. ${
                l[0] === 1
                  ? "The λ = 1 piece never changes and the λ = ½ piece halves each time, so u_k settles on the steady state c1x1."
                  : l[0] > 1
                    ? "The λ = 1.5 piece grows and the λ = 0.5 piece dies, so u_k turns towards the x1 line while it grows."
                    : "Both eigenvalues are below 1, so u_k shrinks to 0, and the faster-dying 0.3 piece leaves it along the x1 line."
              }`}
      </Readout>
    </Viz>
  );
}
