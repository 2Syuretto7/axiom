"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const FORCES: Record<string, { label: string; f: (t: number) => number; text: string }> = {
  pulse: { label: "push for t < 2", f: (t) => (t < 2 ? 1 : 0), text: "f(t) = 1 for 0 ≤ t < 2, then 0" },
  resonant: { label: "cos t", f: (t) => Math.cos(t), text: "f(t) = cos t" },
  fast: { label: "cos 3t", f: (t) => Math.cos(3 * t), text: "f(t) = cos 3t" },
};

const T = 20;

/** Arnold section 29 and Hirsch, Smale and Devaney section 6.5: variation of constants for x'' + x = f(t) from rest, x(t) = ∫₀ᵗ sin(t − τ) f(τ) dτ. The forcing is chopped into N kicks; each kick f(τ)Δτ at time τ starts a free oscillation f(τ)Δτ·sin(t − τ), and their sum approaches the solution. */
export function DuhamelKicks({ force = "pulse" }: Record<string, string>) {
  const [key, setKey] = useState(FORCES[force] ? force : "pulse");
  const [N, setN] = useState(40);
  const f = FORCES[key].f;
  const dt = T / N;
  const kicks = Array.from({ length: N }, (_, i) => (i + 0.5) * dt);
  const sumAt = (t: number) => kicks.reduce((s, tau) => (tau <= t ? s + f(tau) * dt * Math.sin(t - tau) : s), 0);
  const exactAt = (t: number) => {
    const m = 800;
    const h = t / m;
    let s = 0;
    for (let i = 0; i < m; i++) {
      const tau = (i + 0.5) * h;
      s += f(tau) * Math.sin(t - tau) * h;
    }
    return s;
  };
  const samples = Array.from({ length: 401 }, (_, i) => (T * i) / 400);
  const exact = samples.map(exactAt);
  const sum = samples.map(sumAt);
  const Y = Math.max(2.5, ...exact.map(Math.abs), ...sum.map(Math.abs)) * 1.08;
  const err = Math.max(...exact.map((v, i) => Math.abs(v - sum[i])));
  const line = (ys: number[], s: { x: (v: number) => number; y: (v: number) => number }) => ys.map((y, i) => `${s.x(samples[i]).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ");
  return (
    <Viz label="Solving a forced equation by kicks">
      <Controls>
        <Choice label="force" options={Object.entries(FORCES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="kicks N" value={N} min={4} max={160} step={4} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={T} ymin={-Y} ymax={Y} width={540} height={280} label={`The response of x'' + x = f(t) from rest, with ${FORCES[key].text}, built from ${N} kicks.`}>
        {(s) => (
          <>
            {kicks.slice(0, 40).map((tau, i) => (
              <polyline
                key={i}
                points={samples
                  .filter((t) => t >= tau)
                  .map((t) => `${s.x(t).toFixed(1)},${s.y(f(tau) * dt * Math.sin(t - tau)).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.18}
              />
            ))}
            <polyline points={line(samples.map(f), s)} fill="none" stroke="var(--success)" strokeWidth={1} strokeDasharray="3 3" />
            <polyline points={line(exact, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <polyline points={line(sum, s)} fill="none" stroke="var(--error)" strokeWidth={1.4} strokeDasharray="6 3" />
          </>
        )}
      </Plot>
      <Readout>
        {FORCES[key].text} (dotted green). Each of the {N} kicks of size f(τ)Δτ, with Δτ = {fmt(dt, 3)}, starts a free oscillation f(τ)Δτ·sin(t − τ) (faint grey{N > 40 ? ", the first 40 shown" : ""}). Their sum (dashed red) differs from the exact solution x(t) = ∫ sin(t − τ) f(τ) dτ (solid blue) by at most {fmt(err, 3)}; more kicks make the sum a better Riemann sum.{" "}
        {key === "resonant" ? "The kicks arrive in step with the free oscillation, so they all add up: the amplitude grows like t/2." : key === "fast" ? "The kicks arrive out of step, cancel, and the response stays bounded: (cos t − cos 3t)/8." : "After the push stops, the mass swings freely with amplitude 2 sin 1 ≈ 1.68."}
      </Readout>
    </Viz>
  );
}
