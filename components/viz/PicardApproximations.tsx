"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const EQS: Record<string, { label: string; F: (t: number, x: number) => number; x0: number; T: number; exact: (t: number) => number; Y: [number, number]; text: string }> = {
  exp: { label: "x' = x", F: (_t, x) => x, x0: 1, T: 2, exact: (t) => Math.exp(t), Y: [0, 8], text: "x' = x, x(0) = 1, whose solution is e^t" },
  square: { label: "x' = x²", F: (_t, x) => x * x, x0: 1, T: 0.9, exact: (t) => 1 / (1 - t), Y: [0, 10], text: "x' = x², x(0) = 1, whose solution 1/(1 − t) blows up at t = 1" },
  cos: { label: "x' = cos x", F: (_t, x) => Math.cos(x), x0: 0, T: 3, exact: (t) => Math.asin(Math.tanh(t)), Y: [0, 1.8], text: "x' = cos x, x(0) = 0, whose solution is arcsin(tanh t)" },
  forced: { label: "x' = t − x", F: (t, x) => t - x, x0: 1, T: 3, exact: (t) => t - 1 + 2 * Math.exp(-t), Y: [0, 2.5], text: "x' = t − x, x(0) = 1, whose solution is t − 1 + 2e^(−t)" },
};

const M = 400;

/** Hirsch, Smale and Devaney section 7.2 and Arnold section 31: Picard's successive approximations u_{k+1}(t) = x0 + ∫₀ᵗ F(s, u_k(s)) ds, computed on a grid by the trapezoidal rule, converging to the solution. */
export function PicardApproximations({ eq = "exp" }: Record<string, string>) {
  const [key, setKey] = useState(EQS[eq] ? eq : "exp");
  const [k, setK] = useState(3);
  const E = EQS[key];
  const ts = Array.from({ length: M + 1 }, (_, i) => (E.T * i) / M);
  const iterates: number[][] = [ts.map(() => E.x0)];
  for (let j = 0; j < k; j++) {
    const u = iterates[j];
    const next = [E.x0];
    let acc = 0;
    for (let i = 1; i <= M; i++) {
      acc += ((E.F(ts[i - 1], u[i - 1]) + E.F(ts[i], u[i])) / 2) * (E.T / M);
      next.push(E.x0 + acc);
    }
    iterates.push(next);
  }
  const exact = ts.map(E.exact);
  const err = (u: number[]) => Math.max(...u.map((v, i) => Math.abs(v - exact[i])));
  const errs = iterates.map(err);
  const [y0, y1] = E.Y;
  const line = (u: number[], s: { x: (v: number) => number; y: (v: number) => number }) => u.map((v, i) => `${s.x(ts[i]).toFixed(1)},${s.y(Math.max(y0 - 1, Math.min(y1 + 1, v))).toFixed(1)}`).join(" ");
  return (
    <Viz label="Picard's successive approximations">
      <Controls>
        <Choice label="equation" options={Object.entries(EQS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="iterations k" value={k} min={0} max={12} onChange={setK} />
      </Controls>
      <Plot xmin={0} xmax={E.T} ymin={y0} ymax={y1} width={520} height={300} label={`Picard iterates u_0, ..., u_${k} for ${E.text}.`}>
        {(s) => (
          <>
            <polyline points={line(exact, s)} fill="none" stroke="var(--success)" strokeWidth={3} strokeOpacity={0.5} />
            {iterates.slice(0, -1).map((u, j) => (
              <polyline key={j} points={line(u, s)} fill="none" stroke="currentColor" strokeOpacity={0.25} />
            ))}
            <polyline points={line(iterates[k], s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
          </>
        )}
      </Plot>
      <Readout>
        {E.text} (thick green). Start from the constant u_0 = {E.x0} and repeatedly integrate: u_(k+1)(t) = x0 + ∫₀ᵗ F(s, u_k(s)) ds. The iterate u_{k} (blue) is within {fmt(errs[k], 4)} of the solution on [0, {E.T}]; the errors so far are {errs.map((e) => fmt(e, 3)).join(", ")}.{" "}
        {key === "exp"
          ? "Here u_k is the Taylor polynomial of e^t of degree k, and the error falls like 2^(k+1)/(k+1)!: faster than any geometric rate."
          : key === "square"
            ? "Close to the blow-up time the convergence is slow: the contraction argument only guarantees convergence on a short interval, and no interval beyond t = 1 is possible."
            : "Each iteration adds roughly one more correct term of the Taylor series at 0, and the error shrinks quickly."}
      </Readout>
    </Viz>
  );
}
