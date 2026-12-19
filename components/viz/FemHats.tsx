"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Load = "two" | "x" | "x2" | "sin";
const LOADS: Record<
  Load,
  { label: string; f: (x: number) => number; u: (x: number) => number }
> = {
  two: { label: "f = 2", f: () => 2, u: (x) => x - x * x },
  x: { label: "f = x", f: (x) => x, u: (x) => (x - x * x * x) / 6 },
  x2: { label: "f = 12x²", f: (x) => 12 * x * x, u: (x) => x - x ** 4 },
  sin: {
    label: "f = π² sin πx",
    f: (x) => Math.PI * Math.PI * Math.sin(Math.PI * x),
    u: (x) => Math.sin(Math.PI * x),
  },
};

/** Simpson's rule with m (even) panels. */
function simpson(g: (x: number) => number, a: number, b: number, m = 40) {
  const h = (b - a) / m;
  let sum = g(a) + g(b);
  for (let i = 1; i < m; i++) sum += (i % 2 ? 4 : 2) * g(a + i * h);
  return (sum * h) / 3;
}

/** Strang 6.5 (trial functions, linear finite elements, the stiffness matrix, example 1, problems 1 and 2): hat functions turn −u″ = f into the tridiagonal system Ay = b with b_j = ∫V_j f. */
export function FemHats() {
  const [n, setN] = useState(2);
  const [load, setLoad] = useState<Load>("two");
  const { f, u } = LOADS[load];
  const res = useMemo(() => {
    const h = 1 / (n + 1);
    const nodes = Array.from({ length: n + 2 }, (_, j) => j * h);
    const hat = (j: number) => (x: number) =>
      Math.max(0, 1 - Math.abs(x - nodes[j]) / h);
    const b = Array.from({ length: n }, (_, k) => {
      const j = k + 1;
      const g = (x: number) => hat(j)(x) * f(x);
      return (
        simpson(g, nodes[j - 1], nodes[j]) + simpson(g, nodes[j], nodes[j + 1])
      );
    });
    // Thomas algorithm for (1/h) tridiag(−1, 2, −1) y = b
    const cp: number[] = [];
    const dp: number[] = [];
    for (let k = 0; k < n; k++) {
      const diag = 2 / h - (k > 0 ? (-1 / h) * cp[k - 1] : 0);
      cp[k] = -1 / h / diag;
      dp[k] = (b[k] - (k > 0 ? (-1 / h) * dp[k - 1] : 0)) / diag;
    }
    const y = new Array<number>(n);
    for (let k = n - 1; k >= 0; k--)
      y[k] = dp[k] - (k < n - 1 ? cp[k] * y[k + 1] : 0);
    const vals = [0, ...y, 0];
    const U = (x: number) => {
      const j = Math.min(n, Math.floor(x / h));
      const t = (x - nodes[j]) / h;
      return vals[j] * (1 - t) + vals[j + 1] * t;
    };
    let nodeErr = 0;
    for (let k = 0; k < n; k++)
      nodeErr = Math.max(nodeErr, Math.abs(y[k] - u(nodes[k + 1])));
    let maxErr = 0;
    let where = 0;
    for (let i = 0; i <= 600; i++) {
      const x = i / 600;
      const e = Math.abs(U(x) - u(x));
      if (e > maxErr) {
        maxErr = e;
        where = x;
      }
    }
    let yKy = 0;
    for (let k = 0; k < n; k++) {
      yKy += (2 / h) * y[k] * y[k];
      if (k > 0) yKy += (-2 / h) * y[k] * y[k - 1];
    }
    const PU = 0.5 * yKy - y.reduce((s, v, k) => s + v * b[k], 0);
    const Pu = -0.5 * simpson((x) => f(x) * u(x), 0, 1, 400);
    return { h, nodes, y, vals, U, nodeErr, maxErr, where, PU, Pu };
  }, [n, f, u]);
  const ymax =
    load === "x" ? 0.1 : load === "sin" ? 1.2 : load === "x2" ? 0.6 : 0.3;

  return (
    <Viz label="Finite elements with hat functions">
      <Controls>
        <Choice
          label="load"
          options={(Object.keys(LOADS) as Load[]).map((k) => ({
            value: k,
            label: LOADS[k].label,
          }))}
          value={load}
          onChange={(v) => setLoad(v as Load)}
        />
      </Controls>
      <Controls>
        <Stepper
          label="hat functions n"
          value={n}
          min={1}
          max={9}
          step={1}
          onChange={setN}
        />
      </Controls>
      <Plot
        xmin={0}
        xmax={1}
        ymin={-ymax / 12}
        ymax={ymax}
        width={460}
        height={300}
        label="the exact solution, the finite element solution as a broken line, and the scaled hat functions that build it"
      >
        {(s) => (
          <>
            {res.y.map((v, k) => (
              <polyline
                key={k}
                points={[k, k + 1, k + 2]
                  .map((j, i) => `${s.x(res.nodes[j])},${s.y(i === 1 ? v : 0)}`)
                  .join(" ")}
                fill="none"
                stroke="var(--success)"
                strokeDasharray="4 3"
                opacity={0.8}
              />
            ))}
            <path
              d={curve(u, 0, 1, s)}
              fill="none"
              stroke="var(--error)"
              strokeWidth={2}
            />
            <polyline
              points={res.vals
                .map((v, j) => `${s.x(res.nodes[j])},${s.y(v)}`)
                .join(" ")}
              fill="none"
              stroke="var(--link)"
              strokeWidth={2.5}
            />
            {res.y.map((v, k) => (
              <circle
                key={k}
                cx={s.x(res.nodes[k + 1])}
                cy={s.y(v)}
                r={4}
                fill="var(--link)"
              />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        With h = 1/{n + 1}, the heights y = (
        {res.y.map((v) => fmt(v, 4)).join(", ")}) solve (1/h)·tridiag(−1, 2, −1)
        y = b, b<sub>j</sub> = ∫V<sub>j</sub>f. The blue broken line U is the
        sum of the scaled hats y<sub>j</sub>V<sub>j</sub> (dashed green); the
        red curve is the exact u. Largest error at a node:{" "}
        {res.nodeErr < 1e-7 ? "zero, up to rounding" : fmt(res.nodeErr, 5)}.
        Largest error anywhere: {fmt(res.maxErr, 5)}, near x ={" "}
        {fmt(res.where, 2)}, between nodes. Energies: P(U) = {fmt(res.PU, 5)} ≥
        P(u) = {fmt(res.Pu, 5)}.
      </Readout>
    </Viz>
  );
}
