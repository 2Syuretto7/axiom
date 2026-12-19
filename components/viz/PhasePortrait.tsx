"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Case = "sink" | "saddle" | "spiral" | "centre" | "source" | "diffusion";
type M2 = [number, number, number, number];
const CASES: Record<Case, { label: string; A: M2 }> = {
  sink: { label: "sink [−1.5 .5; 1 −1]", A: [-1.5, 0.5, 1, -1] },
  saddle: { label: "saddle [4 −5; −2 1]", A: [4, -5, -2, 1] },
  spiral: { label: "spiral [−2 −2.5; 10 −2]", A: [-2, -2.5, 10, -2] },
  centre: { label: "centre [0 −1; 1 0]", A: [0, -1, 1, 0] },
  source: { label: "source [7 −1; 3 3]", A: [7, -1, 3, 3] },
  diffusion: { label: "diffusion [−2 1; 1 −2]", A: [-2, 1, 1, -2] },
};

type Pair = [number, number];
const fmt = (n: number, d = 3) => {
  const r = Math.round(n * 10 ** d) / 10 ** d;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};

/** Runge–Kutta steps of x' = Ax, stopping once the point leaves a large box. */
function flow(A: M2, x0: Pair, T: number, h: number): Pair[] {
  const f = ([x, y]: Pair): Pair => [A[0] * x + A[1] * y, A[2] * x + A[3] * y];
  const pts: Pair[] = [x0];
  const n = Math.round(Math.abs(T) / h);
  const s = Math.sign(T) * h;
  let p = x0;
  for (let i = 0; i < n; i++) {
    const k1 = f(p);
    const k2 = f([p[0] + (s / 2) * k1[0], p[1] + (s / 2) * k1[1]]);
    const k3 = f([p[0] + (s / 2) * k2[0], p[1] + (s / 2) * k2[1]]);
    const k4 = f([p[0] + s * k3[0], p[1] + s * k3[1]]);
    p = [
      p[0] + (s / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      p[1] + (s / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
    ];
    pts.push(p);
    if (Math.abs(p[0]) > 50 || Math.abs(p[1]) > 50) break;
  }
  return pts;
}

/** Lay 5.7 (applications to differential equations: sink, saddle, spiral, eigenfunctions) and Strang 5.4 (stability of du/dt = Au decided by the real parts of the eigenvalues): trajectories of x' = Ax through points round a square, with each point carried forward for time t. */
export function PhasePortrait() {
  const [c, setC] = useState<Case>("sink");
  const [t, setT] = useState(0.5);
  const A = CASES[c].A;
  const R = 4;
  const tr = A[0] + A[3];
  const det = A[0] * A[3] - A[1] * A[2];
  const disc = tr * tr - 4 * det;
  const real = disc >= 0;
  const l1 = real ? (tr + Math.sqrt(disc)) / 2 : tr / 2;
  const l2 = real ? (tr - Math.sqrt(disc)) / 2 : tr / 2;
  const im = real ? 0 : Math.sqrt(-disc) / 2;
  const reals = [l1, l2];
  const kind =
    Math.max(...reals) < 0
      ? real
        ? "a sink (attractor): every solution decays, since both eigenvalues are negative"
        : "a spiral sink: the real part is negative, so solutions decay while they turn"
      : Math.min(...reals) > 0
        ? real
          ? "a source (repeller): both eigenvalues are positive"
          : "a spiral source"
        : Math.max(...reals) > 0 && Math.min(...reals) < 0
          ? "a saddle: one positive and one negative eigenvalue"
          : real
            ? "neutrally stable: one eigenvalue is 0, so a whole line of points stands still"
            : "a centre: purely imaginary eigenvalues, so solutions go round closed ellipses";
  const eigvec = (l: number): Pair =>
    Math.abs(A[1]) > 1e-12 ? [A[1], l - A[0]] : [l - A[3], A[2]];

  const starts: Pair[] = [];
  for (let i = -2; i <= 2; i++) {
    starts.push([(3 * i) / 2, 3], [(3 * i) / 2, -3]);
    if (Math.abs(i) < 2) starts.push([3, (3 * i) / 2], [-3, (3 * i) / 2]);
  }
  const h = 0.01;
  const curves = starts.map((x0) => [
    ...flow(A, x0, -6, h).reverse(),
    ...flow(A, x0, 6, h).slice(1),
  ]);
  const moved = starts.map((x0) => {
    const pts = flow(A, x0, t, h);
    return pts[pts.length - 1];
  });

  const line = (
    v: Pair,
    s: { x: (n: number) => number; y: (n: number) => number },
    colour: string,
  ) => {
    const k = (3 * R) / Math.hypot(...v);
    return (
      <line
        x1={s.x(-k * v[0])}
        y1={s.y(-k * v[1])}
        x2={s.x(k * v[0])}
        y2={s.y(k * v[1])}
        stroke={colour}
        strokeDasharray="6 4"
        strokeWidth={1.5}
      />
    );
  };

  return (
    <Viz label="Trajectories of dx/dt = Ax">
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
        <Stepper
          label="t"
          value={t}
          min={0}
          max={3}
          step={0.05}
          onChange={setT}
          format={(n) => fmt(n, 2)}
        />
      </Controls>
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
              {curves.map((pts, i) => (
                <polyline
                  key={i}
                  points={pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                  fill="none"
                  stroke="currentColor"
                  opacity={0.35}
                />
              ))}
              {starts.map(([x, y], i) => (
                <circle
                  key={`s${i}`}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={3}
                  fill="var(--success)"
                />
              ))}
              {moved.map(([x, y], i) => (
                <circle
                  key={`m${i}`}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={3.5}
                  fill="currentColor"
                />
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
            Eigenvalues {fmt(l1)} ± {fmt(im)}i: the real part {fmt(l1)} sets the
            growth or decay, the imaginary part {fmt(im)} the turning.
          </>
        )}{" "}
        The origin is {kind}. Green points are the starting points x(0); black
        points are x({fmt(t, 2)}) = e^(At) x(0).
      </Readout>
    </Viz>
  );
}
