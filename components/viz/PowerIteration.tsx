"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Mat = "lay" | "pop" | "sym";
type Method = "power" | "inverse";
const MATS: Record<
  Mat,
  { label: string; a: [number, number, number, number] }
> = {
  lay: { label: "[6 5; 1 2]", a: [6, 5, 1, 2] },
  pop: { label: "[1.8 0.8; 0.2 1.2]", a: [1.8, 0.8, 0.2, 1.2] },
  sym: { label: "[2 −1; −1 2]", a: [2, -1, -1, 2] },
};

/** Lay 5.8 (the power method, example 2, the inverse power method) and Strang 7.3 (power methods, convergence ratio |λ₂/λ₁|, shifted inverse power): scaled iterates line up with an eigenvector, and the scaling factors converge to its eigenvalue. */
export function PowerIteration() {
  const [m, setM] = useState<Mat>("lay");
  const [method, setMethod] = useState<Method>("power");
  const [alpha, setAlpha] = useState(0);
  const [k, setK] = useState(3);
  const [a, b, c, d] = MATS[m].a;
  const tr = a + d;
  const det = a * d - b * c;
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
  const lams = [(tr + disc) / 2, (tr - disc) / 2];
  const evec = (l: number): [number, number] => {
    const v: [number, number] =
      Math.abs(b) > 1e-12
        ? [b, l - a]
        : Math.abs(c) > 1e-12
          ? [l - d, c]
          : l === a
            ? [1, 0]
            : [0, 1];
    const n = Math.hypot(v[0], v[1]);
    return [v[0] / n, v[1] / n];
  };
  const big = (v: [number, number]) =>
    Math.abs(v[0]) >= Math.abs(v[1]) ? v[0] : v[1];
  const xs: [number, number][] = [[0, 1]];
  const mus: number[] = [];
  let singular = false;
  for (let i = 0; i < k; i++) {
    const x = xs[i];
    let y: [number, number];
    if (method === "power") y = [a * x[0] + b * x[1], c * x[0] + d * x[1]];
    else {
      const p = a - alpha;
      const s = d - alpha;
      const dd = p * s - b * c;
      if (Math.abs(dd) < 1e-12) {
        singular = true;
        break;
      }
      y = [(s * x[0] - b * x[1]) / dd, (-c * x[0] + p * x[1]) / dd];
    }
    const mu = big(y);
    mus.push(method === "power" ? mu : alpha + 1 / mu);
    xs.push([y[0] / mu, y[1] / mu]);
  }
  const last = xs[xs.length - 1];
  const target =
    method === "power"
      ? Math.abs(lams[0]) >= Math.abs(lams[1])
        ? lams[0]
        : lams[1]
      : Math.abs(lams[0] - alpha) <= Math.abs(lams[1] - alpha)
        ? lams[0]
        : lams[1];
  const other = target === lams[0] ? lams[1] : lams[0];
  const ratio =
    method === "power"
      ? Math.abs(other / target)
      : Math.abs((target - alpha) / (other - alpha));

  return (
    <Viz label="The power method and the inverse power method">
      <Controls>
        <Choice
          label="matrix"
          options={(Object.keys(MATS) as Mat[]).map((key) => ({
            value: key,
            label: MATS[key].label,
          }))}
          value={m}
          onChange={(v) => setM(v as Mat)}
        />
      </Controls>
      <Controls>
        <Choice
          label="method"
          options={[
            { value: "power", label: "power: x → Ax" },
            { value: "inverse", label: "shifted inverse: solve (A − αI)y = x" },
          ]}
          value={method}
          onChange={(v) => setMethod(v as Method)}
        />
        {method === "inverse" && (
          <Stepper
            label="shift α"
            value={alpha}
            min={-2}
            max={8}
            step={0.5}
            onChange={setAlpha}
            format={(v) => fmt(v, 1)}
          />
        )}
        <Stepper
          label="steps k"
          value={k}
          min={0}
          max={8}
          step={1}
          onChange={setK}
        />
      </Controls>
      <Plot
        xmin={-1.5}
        xmax={1.5}
        ymin={-1.5}
        ymax={1.5}
        width={340}
        height={340}
        label="the eigenvector lines and the scaled iterates, each with largest entry 1"
      >
        {(s) => (
          <>
            {lams.map((l, i) => {
              const v = evec(l);
              return (
                <line
                  key={i}
                  x1={s.x(-3 * v[0])}
                  y1={s.y(-3 * v[1])}
                  x2={s.x(3 * v[0])}
                  y2={s.y(3 * v[1])}
                  stroke={l === target ? "var(--success)" : "currentColor"}
                  strokeDasharray="5 4"
                  opacity={l === target ? 1 : 0.4}
                />
              );
            })}
            {xs.map((x, i) => (
              <Arrow
                key={i}
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color={i === xs.length - 1 ? "var(--error)" : "var(--link)"}
                width={i === xs.length - 1 ? 2.6 : 1.4}
              />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        Eigenvalues {fmt(lams[0], 4)} and {fmt(lams[1], 4)}.{" "}
        {singular ? (
          "The shift equals an eigenvalue, so A − αI is singular: move α a little."
        ) : (
          <>
            After {xs.length - 1} steps the iterate is x = ({fmt(last[0], 4)},{" "}
            {fmt(last[1], 4)}) (red), and the estimates of the eigenvalue are{" "}
            {mus.length
              ? mus.map((u) => fmt(u, 4)).join(", ")
              : "not yet available"}
            . They approach {fmt(target, 4)} (its eigenvector is the green
            line). The error shrinks by about {fmt(ratio, 3)} per step
            {method === "power"
              ? ", the ratio |λ₂/λ₁|"
              : ", the ratio |λ − α|/|λ′ − α|"}
            {ratio > 0.95 ? ", so convergence is very slow or fails." : "."}
          </>
        )}
      </Readout>
    </Viz>
  );
}
