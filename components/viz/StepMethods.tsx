"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { pts, type Pt } from "./ode";

type Method = "euler" | "improved" | "rk4";
type Key = "exp" | "tan";

const EQ: Record<Key, { f: (t: number, x: number) => number; x0: number; exact: (t: number) => number; label: string; ymax: number }> = {
  exp: { f: (_t, x) => x, x0: 1, exact: (t) => Math.exp(t), label: "x′ = x, x(0) = 1", ymax: 3 },
  tan: { f: (t, x) => 2 * t * (1 + x * x), x0: 0, exact: (t) => Math.tan(t * t), label: "x′ = 2t(1 + x²), x(0) = 0", ymax: 2 },
};
const STEPS = [1, 0.5, 0.25, 0.1, 0.05, 0.01];

function run(m: Method, f: (t: number, x: number) => number, x0: number, dt: number): Pt[] {
  const n = Math.round(1 / dt);
  let t = 0;
  let x = x0;
  const out: Pt[] = [[0, x]];
  for (let k = 0; k < n; k++) {
    if (m === "euler") x += dt * f(t, x);
    else if (m === "improved") {
      const mk = f(t, x);
      const nk = f(t + dt, x + dt * mk);
      x += (dt * (mk + nk)) / 2;
    } else {
      const mk = f(t, x);
      const nk = f(t + dt / 2, x + (dt / 2) * mk);
      const pk = f(t + dt / 2, x + (dt / 2) * nk);
      const qk = f(t + dt, x + dt * pk);
      x += (dt * (mk + 2 * nk + 2 * pk + qk)) / 6;
    }
    t += dt;
    out.push([t, x]);
  }
  return out;
}

/** Strogatz 2.8 and Hirsch, Smale and Devaney's Exploration 7.5: Euler's method, the improved Euler method and fourth-order Runge–Kutta on x′ = x and on x′ = 2t(1 + x²), with the error at t = 1 and how it shrinks when the step is cut. */
export function StepMethods() {
  const [m, setM] = useState<Method>("euler");
  const [key, setKey] = useState<Key>("exp");
  const [i, setI] = useState(1);
  const E = EQ[key];
  const dt = STEPS[i];
  const path = run(m, E.f, E.x0, dt);
  const est = path[path.length - 1][1];
  const err = Math.abs(est - E.exact(1));
  const order = m === "euler" ? 1 : m === "improved" ? 2 : 4;
  const half = i + 1 < STEPS.length ? Math.abs(run(m, E.f, E.x0, STEPS[i + 1]).slice(-1)[0][1] - E.exact(1)) : null;
  return (
    <Viz label="Euler, improved Euler and Runge–Kutta">
      <Controls>
        <Choice
          label="method"
          value={m}
          onChange={setM}
          options={[
            { value: "euler", label: "Euler" },
            { value: "improved", label: "Improved Euler" },
            { value: "rk4", label: "Runge–Kutta" },
          ]}
        />
        <Choice
          label="equation"
          value={key}
          onChange={setKey}
          options={[
            { value: "exp", label: EQ.exp.label },
            { value: "tan", label: EQ.tan.label },
          ]}
        />
        <Stepper label="step Δt" value={i} min={0} max={STEPS.length - 1} onChange={setI} format={(v) => String(STEPS[v])} />
      </Controls>
      <Plot xmin={0} xmax={1.05} ymin={0} ymax={E.ymax} width={420} height={300} label={`The exact solution of ${E.label} and the approximation with step ${dt}.`}>
        {(s) => (
          <>
            <path d={curve(E.exact, 0, 1.05, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <polyline points={pts(path, s)} fill="none" stroke="var(--success)" strokeWidth={1.8} />
            {path.length < 30 && path.map(([t, x], k) => <circle key={k} cx={s.x(t)} cy={s.y(x)} r={3.5} fill="var(--success)" />)}
          </>
        )}
      </Plot>
      <Readout>
        With Δt = {dt}, the estimate of x(1) is {fmt(est, 8)} against the true {fmt(E.exact(1), 8)}: error {err < 1e-12 ? "below 10^−12" : err.toExponential(2)}.{" "}
        {half !== null && half > 0 ? `With the next smaller step, ${STEPS[i + 1]}, the error is ${half.toExponential(2)}, smaller by a factor of ${fmt(err / half, 1)}; a method of order ${order} should gain about (${fmt(dt / STEPS[i + 1], 1)})^${order} = ${fmt((dt / STEPS[i + 1]) ** order, 1)}.` : ""}
      </Readout>
    </Viz>
  );
}
