"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const T = 30;
const N = 3000;

/** RK4 for the pendulum θ'' = −sin θ together with its equation of variations u'' = −cos θ(t)·u. */
function run(theta0: number, d: number) {
  const h = T / N;
  let th = theta0;
  let w = 0;
  let u = 1;
  let v = 0;
  let ph = theta0 + d;
  let pw = 0;
  const out: { base: number; pert: number; lin: number }[] = [{ base: th, pert: ph, lin: th + d * u }];
  const F = (s: number[]) => [s[1], -Math.sin(s[0]), s[3], -Math.cos(s[0]) * s[2], s[5], -Math.sin(s[4])];
  for (let i = 0; i < N; i++) {
    const s = [th, w, u, v, ph, pw];
    const k1 = F(s);
    const k2 = F(s.map((x, j) => x + (h / 2) * k1[j]));
    const k3 = F(s.map((x, j) => x + (h / 2) * k2[j]));
    const k4 = F(s.map((x, j) => x + h * k3[j]));
    const n = s.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    [th, w, u, v, ph, pw] = n;
    out.push({ base: th, pert: ph, lin: th + d * u });
  }
  return out;
}

/** Hirsch, Smale and Devaney section 7.4 and Arnold section 7.3: the solution through a nearby initial point is approximated by X(t) + U(t), where U solves the variational equation along X. For the pendulum the error is of second order in the displacement for each fixed t, but it grows with t because the periods differ. */
export function VariationalPrediction({ amplitude = "1.5" }: Record<string, string>) {
  const [a10, setA] = useState(Math.round(10 * Number(amplitude)));
  const [dk, setD] = useState(2);
  const theta0 = a10 / 10;
  const d = 0.4 / 2 ** dk;
  const path = run(theta0, d);
  const at = (t: number) => path[Math.round((t / T) * N)];
  const err = (t: number) => Math.abs(at(t).pert - at(t).lin);
  const Y = Math.max(...path.map((p) => Math.max(Math.abs(p.base), Math.abs(p.pert)))) * 1.1 + 0.1;
  const line = (f: (p: { base: number; pert: number; lin: number }) => number, s: { x: (v: number) => number; y: (v: number) => number }) =>
    path
      .filter((_, i) => i % 5 === 0)
      .map((p, i) => `${s.x((i * 5 * T) / N).toFixed(1)},${s.y(Math.max(-Y, Math.min(Y, f(p)))).toFixed(1)}`)
      .join(" ");
  return (
    <Viz label="Predicting nearby solutions">
      <Controls>
        <Stepper label="θ(0)" value={a10} min={1} max={30} onChange={setA} format={(n) => fmt(n / 10, 1)} />
        <Stepper label="displacement δ" value={dk} min={0} max={5} onChange={setD} format={(n) => fmt(0.4 / 2 ** n, 4)} />
      </Controls>
      <Plot xmin={0} xmax={T} ymin={-Y} ymax={Y} width={540} height={280} label={`The pendulum solution from θ(0) = ${fmt(theta0, 1)}, the solution from θ(0) = ${fmt(theta0 + d, 4)}, and the linear prediction.`}>
        {(s) => (
          <>
            <polyline points={line((p) => p.base, s)} fill="none" stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.2} />
            <polyline points={line((p) => p.pert, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <polyline points={line((p) => p.lin, s)} fill="none" stroke="var(--error)" strokeWidth={1.4} strokeDasharray="5 3" />
          </>
        )}
      </Plot>
      <Readout>
        Grey: the pendulum θ&apos;&apos; = −sin θ started at rest from θ(0) = {fmt(theta0, 1)}. Blue: started from θ(0) + δ with δ = {fmt(d, 4)}. Dashed red: the prediction θ(t) + δ·u(t), where u solves the variational equation u&apos;&apos; = −cos θ(t)·u with u(0) = 1, u&apos;(0) = 0. The prediction errs by {fmt(err(5), 5)} at t = 5 (that is {fmt(err(5) / (d * d), 3)}·δ²) and by {fmt(err(T), 4)} at t = {T}. Halve δ and the error at a fixed time drops by about four: it is of second order. But for fixed δ it grows with t, because the larger swing has a longer period and the two solutions drift out of phase while u grows linearly.
      </Readout>
    </Viz>
  );
}
