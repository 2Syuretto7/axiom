"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Case = "attract" | "repel" | "saddle" | "spiral" | "owls";
type M2 = [number, number, number, number];
const CASES: Record<Case, { label: string; A: (p: number) => M2; R: number }> =
  {
    attract: {
      label: "attractor [.8 0; 0 .64]",
      A: () => [0.8, 0, 0, 0.64],
      R: 3.3,
    },
    repel: {
      label: "repeller [1.44 0; 0 1.2]",
      A: () => [1.44, 0, 0, 1.2],
      R: 3.3,
    },
    saddle: {
      label: "saddle [1.25 −.75; −.75 1.25]",
      A: () => [1.25, -0.75, -0.75, 1.25],
      R: 3.3,
    },
    spiral: {
      label: "spiral [.8 .5; −.1 1]",
      A: () => [0.8, 0.5, -0.1, 1],
      R: 3.3,
    },
    owls: { label: "owls and rats", A: (p) => [0.5, 0.4, -p, 1.1], R: 3.3 },
  };

const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};

type Pair = [number, number];

/** Lay 5.6 (discrete dynamical systems: attractors, repellers, saddle points, spirals, the owl and wood rat model): trajectories x0, Ax0, A²x0, … from points round a box, with the eigenvector lines. */
export function DiscreteTrajectories() {
  const [c, setC] = useState<Case>("attract");
  const [p, setP] = useState(0.1);
  const [k, setK] = useState(8);
  const A = CASES[c].A(p);
  const R = CASES[c].R;
  const tr = A[0] + A[3];
  const det = A[0] * A[3] - A[1] * A[2];
  const disc = tr * tr - 4 * det;
  const real = disc >= -1e-12;
  const l1 = real ? (tr + Math.sqrt(Math.max(0, disc))) / 2 : tr / 2;
  const l2 = real ? (tr - Math.sqrt(Math.max(0, disc))) / 2 : tr / 2;
  const im = real ? 0 : Math.sqrt(-disc) / 2;
  const mods = real
    ? [Math.abs(l1), Math.abs(l2)]
    : [Math.hypot(l1, im), Math.hypot(l1, im)];
  const big = Math.max(...mods);
  const small = Math.min(...mods);
  const kind =
    big < 1 - 1e-9
      ? "an attractor"
      : small > 1 + 1e-9
        ? "a repeller"
        : small < 1 - 1e-9 && big > 1 + 1e-9
          ? "a saddle point"
          : "on the borderline: an eigenvalue has size exactly 1";
  const eigvec = (l: number): Pair =>
    Math.abs(A[1]) > 1e-12
      ? [A[1], l - A[0]]
      : Math.abs(A[2]) > 1e-12
        ? [l - A[3], A[2]]
        : Math.abs(l - A[0]) < 1e-9
          ? [1, 0]
          : [0, 1];

  // Starting points: round the boundary of the box with corners (±3, ±3), or near the origin for growth.
  const grows = big > 1 + 1e-9;
  const s0 = grows ? 0.4 : 3;
  const starts: Pair[] = [];
  for (let i = -2; i <= 2; i++) {
    starts.push([(s0 * i) / 2, s0], [(s0 * i) / 2, -s0]);
    if (Math.abs(i) < 2) starts.push([s0, (s0 * i) / 2], [-s0, (s0 * i) / 2]);
  }
  const trajectories = starts.map((x0) => {
    const pts: Pair[] = [x0];
    for (let j = 0; j < k; j++) {
      const [x, y] = pts[j];
      pts.push([A[0] * x + A[1] * y, A[2] * x + A[3] * y]);
    }
    return pts;
  });

  const line = (
    v: Pair,
    s: { x: (n: number) => number; y: (n: number) => number },
    colour: string,
  ) => {
    const t = (3 * R) / Math.hypot(...v);
    return (
      <line
        x1={s.x(-t * v[0])}
        y1={s.y(-t * v[1])}
        x2={s.x(t * v[0])}
        y2={s.y(t * v[1])}
        stroke={colour}
        strokeDasharray="6 4"
        strokeWidth={1.5}
      />
    );
  };

  return (
    <Viz label="Trajectories of x(k+1) = Ax(k)">
      <Controls>
        <Choice
          label="system"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        {c === "owls" ? (
          <Stepper
            label="predation p"
            value={p}
            min={0.05}
            max={0.6}
            step={0.025}
            onChange={setP}
            format={(n) => fmt(n)}
          />
        ) : null}
        <Stepper label="steps" value={k} min={1} max={25} onChange={setK} />
      </Controls>
      <p className="mono-line">
        A = [{fmt(A[0])} {fmt(A[1])}; {fmt(A[2])} {fmt(A[3])}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={420}
          height={420}
          label="trajectories in the plane"
        >
          {(s) => (
            <>
              {real ? line(eigvec(l1), s, "var(--error)") : null}
              {real && Math.abs(l1 - l2) > 1e-9
                ? line(eigvec(l2), s, "var(--link)")
                : null}
              {trajectories.map((pts, i) => (
                <g key={i}>
                  <polyline
                    points={pts
                      .map(([x, y]) => `${s.x(x)},${s.y(y)}`)
                      .join(" ")}
                    fill="none"
                    stroke="currentColor"
                    opacity={0.45}
                  />
                  {pts.map(([x, y], j) =>
                    Math.abs(x) < 2 * R && Math.abs(y) < 2 * R ? (
                      <circle
                        key={j}
                        cx={s.x(x)}
                        cy={s.y(y)}
                        r={j === 0 ? 3.5 : 2}
                        fill={j === 0 ? "var(--success)" : "currentColor"}
                      />
                    ) : null,
                  )}
                </g>
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        {real ? (
          <>
            Eigenvalues {fmt(l1)} (red line) and {fmt(l2)} (blue line).
          </>
        ) : (
          <>
            Complex eigenvalues {fmt(l1)} ± {fmt(im)}i of size {fmt(mods[0])}:
            no real eigenvector lines, and trajectories spiral.
          </>
        )}{" "}
        The origin is {kind}.
        {c === "owls"
          ? ` With p = ${fmt(p)}, ${big > 1 + 1e-9 ? `both populations eventually grow by a factor of about ${fmt(big)} a month, in the ratio of the red eigenvector` : big < 1 - 1e-9 ? "both populations eventually die out" : "the populations level off at a multiple of the red eigenvector"}. (Only the quarter with both populations positive makes sense for animals.)`
          : ""}
      </Readout>
    </Viz>
  );
}
