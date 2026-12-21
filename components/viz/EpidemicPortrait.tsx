"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

/** Hirsch, Smale and Devaney section 11.1: the SIR model S′ = −βSI, I′ = βSI − νI (here β = 1) and the SIRS model, in which recovered individuals lose immunity at rate μ and the population is τ = S + I + R. In the SIR model I + S − (ν/β) log S is constant on solutions, which gives the final number of susceptibles; an epidemic occurs only if S starts above the threshold ν/β. In the SIRS model the disease becomes endemic when τ exceeds the threshold. */
export function EpidemicPortrait({ model = "sir" }: Record<string, string>) {
  const [key, setKey] = useState(model === "sirs" ? "sirs" : "sir");
  const [kn, setKn] = useState(5);
  const nu = kn / 10;
  const beta = 1;
  const tau = 2;
  const mu = 0.5;
  const F =
    key === "sir"
      ? ([S, I]: Pt): Pt => [-beta * S * I, beta * S * I - nu * I]
      : ([S, I]: Pt): Pt => [-beta * S * I + mu * (tau - S - I), beta * S * I - nu * I];
  const starts: Pt[] = key === "sir" ? [[0.99, 0.01], [0.7, 0.01], [0.45, 0.01], [0.3, 0.2]] : [[1.95, 0.05], [0.2, 0.2], [0.5, 1.4]];
  const orbits = starts.map((s) => rk2(F, s, 0.02, 4000, 10));
  const main = orbits[0];
  const peak = Math.max(...main.map(([, I]) => I));
  // Final size: solve S − (ν/β) ln S = S0 + I0 − (ν/β) ln S0 on (0, ν/β).
  const [S0, I0] = starts[0];
  const c = S0 + I0 - (nu / beta) * Math.log(S0);
  let lo = 1e-9;
  let hi = Math.min(nu / beta, S0);
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2;
    if (m - (nu / beta) * Math.log(m) > c) lo = m;
    else hi = m;
  }
  const Sinf = (lo + hi) / 2;
  const R0 = (beta * S0) / nu;
  const Sstar = nu / beta;
  const Istar = (mu * (tau - nu / beta)) / (nu + mu);
  const W = key === "sir" ? 1 : tau;
  return (
    <Viz label="Epidemic models">
      <Controls>
        <Choice label="model" options={[{ value: "sir", label: "SIR" }, { value: "sirs", label: "SIRS" }]} value={key} onChange={setKey} />
        <Stepper label="recovery rate ν" value={kn} min={1} max={key === "sir" ? 12 : 25} onChange={setKn} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={0} xmax={W} ymin={0} ymax={W} width={400} height={360} label={`Solutions of the ${key.toUpperCase()} model in the (S, I) plane, with the threshold line S = ν/β.`}>
        {(s) => (
          <>
            {Sstar < W && <line x1={s.x(Sstar)} y1={s.y(0)} x2={s.x(Sstar)} y2={s.y(W)} stroke="var(--error)" strokeDasharray="5 4" />}
            {key === "sirs" && <path d={curve((S) => (mu * (tau - S)) / (beta * S + mu), 0, tau, s, 200)} fill="none" stroke="var(--success)" strokeWidth={1.4} />}
            {key === "sirs" && <line x1={s.x(0)} y1={s.y(tau)} x2={s.x(tau)} y2={s.y(0)} stroke="currentColor" strokeOpacity={0.35} />}
            {orbits.map((o, i) => (
              <polyline key={i} points={pts(o, s)} fill="none" stroke={i === 0 ? "var(--link)" : "currentColor"} strokeOpacity={i === 0 ? 1 : 0.45} strokeWidth={i === 0 ? 1.8 : 1.1} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {key === "sir"
          ? `β = 1, ν = ${fmt(nu, 1)}, threshold ν/β = ${fmt(Sstar, 2)}. Starting with S = 0.99 and I = 0.01 the reproduction number βS₀/ν is ${fmt(R0, 2)}; ${R0 > 1 ? `an epidemic peaks at I ≈ ${fmt(peak, 3)} and burns out leaving S∞ ≈ ${fmt(Sinf, 3)} never infected, the root below the threshold of S − (ν/β) log S = constant.` : "there is no epidemic: the infected population declines from the start."}`
          : `β = 1, μ = 0.5, τ = 2, ν = ${fmt(nu, 1)}. ${tau > Sstar ? `The population exceeds the threshold ν/β, so the disease is endemic: every solution in the triangle tends to (S*, I*) = (${fmt(Sstar, 3)}, ${fmt(Istar, 3)}), and (τ, 0) is a saddle.` : "The population is below the threshold ν/β, so every solution tends to the disease-free state (τ, 0)."}`}
      </Readout>
    </Viz>
  );
}
