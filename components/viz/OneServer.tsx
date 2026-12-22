"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { expDraw, rng } from "./prob";

const SERVICE = {
  regular: { label: "every service takes exactly 1", draw: () => 1, second: 1 },
  expo: { label: "exponential services", draw: (u: () => number) => expDraw(u, 1), second: 2 },
  wild: { label: "mostly 0.5, sometimes 5.5", draw: (u: () => number) => (u() < 0.9 ? 0.5 : 5.5), second: 0.9 * 0.25 + 0.1 * 30.25 },
} as const;
type Service = keyof typeof SERVICE;

/** Ross and Peköz, corollary 6.14: a queue with one server, the area under the number of customers, and Little's law. */
export function OneServer() {
  const [kind, setKind] = useState<Service>("expo");
  const [rho, setRho] = useState(16);
  const [seed, setSeed] = useState(1);
  const lam = rho / 20;
  const simulate = (count: number, u: () => number) => {
    let t = 0;
    let free = 0;
    const visits: [number, number][] = [];
    for (let i = 0; i < count; i++) {
      t += expDraw(u, lam);
      const start = Math.max(t, free);
      free = start + SERVICE[kind].draw(u);
      visits.push([t, free]);
    }
    return visits;
  };
  const T = 60;
  const shown = simulate(200, rng(seed * 13)).filter(([a]) => a < T);
  const events = shown.flatMap(([a, d]) => [[a, 1], [d, -1]] as [number, number][]).filter(([t]) => t < T).sort((x, y) => x[0] - y[0]);
  const steps: [number, number][] = [[0, 0]];
  let n = 0;
  let peak = 3;
  for (const [t, d] of events) {
    steps.push([t, n]);
    n += d;
    peak = Math.max(peak, n);
    steps.push([t, n]);
  }
  steps.push([T, n]);
  const long = simulate(60000, rng(77));
  let w = 0;
  for (const [a, d] of long) w += (d - a) / long.length;
  const wq = (lam * SERVICE[kind].second) / (2 * (1 - lam));
  return (
    <Viz label="a queue with one server">
      <Choice label="service" options={(Object.keys(SERVICE) as Service[]).map((k) => ({ value: k, label: SERVICE[k].label }))} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="arrivals per minute" value={rho} min={4} max={19} format={(v) => (v / 20).toFixed(2)} onChange={setRho} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another hour
        </button>
      </Controls>
      <Chart x={[0, T]} y={[0, peak + 0.5]} height={200} label="Number of customers present during one hour">
        {(s) => (
          <>
            <polygon points={`${s.x(0)},${s.y(0)} ${steps.map(([t, v]) => `${s.x(t)},${s.y(v)}`).join(" ")} ${s.x(T)},${s.y(0)}`} fill="var(--link)" opacity={0.2} />
            <polyline points={steps.map(([t, v]) => `${s.x(t)},${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Chart>
      <Readout>
        A service takes 1 minute on average, so the server is busy {Math.round(lam * 100)}% of the time. Over 60 000 customers: mean time in the shop {w.toFixed(2)} minutes, so by Little&apos;s law {(lam * w).toFixed(2)} customers are present on average. The formula of the lesson gives a mean time of {(wq + 1).toFixed(2)}, of which {wq.toFixed(2)} is waiting.
      </Readout>
    </Viz>
  );
}
