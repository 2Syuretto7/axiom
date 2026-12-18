"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const K = 1000;
const TMAX = 40;

/** Logistic growth P′ = rP(1 − P/K) − H, with constant harvesting H: equilibria, the exponential model for comparison, and collapse beyond the maximum sustainable yield rK/4. */
export function LogisticGrowth() {
  const [ri, setRi] = useState(3);
  const [p0i, setP0i] = useState(1);
  const [hi, setHi] = useState(0);
  const r = ri / 10;
  const P0 = [20, 50, 150, 300, 500, 800, 1300][p0i];
  const H = hi * 10;
  const f = (P: number) => r * P * (1 - P / K) - H;
  // numerical solution by RK4
  const N = 800;
  const dt = TMAX / N;
  const pts: [number, number][] = [[0, P0]];
  let P = P0;
  let died: number | null = null;
  for (let i = 0; i < N; i++) {
    const k1 = f(P), k2 = f(P + (dt * k1) / 2), k3 = f(P + (dt * k2) / 2), k4 = f(P + dt * k3);
    P += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    if (P <= 0) { died = (i + 1) * dt; pts.push([died, 0]); break; }
    pts.push([(i + 1) * dt, P]);
  }
  const disc = 1 - (4 * H) / (r * K);
  const eqs = disc >= 0 ? [(K / 2) * (1 - Math.sqrt(disc)), (K / 2) * (1 + Math.sqrt(disc))] : [];
  const msy = (r * K) / 4;
  return (
    <Viz label="logistic growth with harvesting">
      <Controls>
        <Stepper label="growth rate r" value={ri} min={1} max={8} onChange={setRi} format={(i) => fmt(i / 10, 1)} />
        <Stepper label="initial population" value={p0i} min={0} max={6} onChange={setP0i} format={(i) => String([20, 50, 150, 300, 500, 800, 1300][i])} />
        <Stepper label="harvest H per unit time" value={hi} min={0} max={25} onChange={setHi} format={(i) => String(i * 10)} />
      </Controls>
      <p className="mono-line">
        K = {K} · maximum sustainable yield rK/4 = {fmt(msy, 1)} ·{" "}
        <span className="hot">
          {eqs.length === 0
            ? `H > rK/4: no equilibrium, the population ${died !== null ? `dies out at t ≈ ${fmt(died, 2)}` : "collapses"}`
            : H === 0
              ? "equilibria 0 (unstable) and K (stable)"
              : `equilibria ${fmt(eqs[0], 1)} (unstable) and ${fmt(eqs[1], 1)} (stable)${died !== null ? `; this population dies out at t ≈ ${fmt(died, 2)}` : ""}`}
        </span>
      </p>
      <Plot xmin={0} xmax={TMAX} ymin={0} ymax={1400} width={520} height={300} label="Population against time for the logistic model with harvesting, with the equilibrium levels marked.">
        {(s) => (
          <>
            {eqs.map((e, i) => (
              <line key={i} x1={s.x(0)} x2={s.x(TMAX)} y1={s.y(e)} y2={s.y(e)} stroke="currentColor" strokeDasharray="5 4" opacity={0.5} />
            ))}
            {H === 0 ? <path d={curve((t) => P0 * Math.exp(r * t), 0, TMAX, s, 300, 1500)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.5} /> : null}
            <path d={"M" + pts.map(([t, p]) => `${s.x(t)},${s.y(Math.min(p, 1450))}`).join("L")} fill="none" stroke="var(--link)" strokeWidth={2.6} />
            {H === 0 && P0 < K / 2 ? <circle cx={s.x(Math.log((K - P0) / P0) / r)} cy={s.y(K / 2)} r={4.5} fill="var(--error)" /> : null}
          </>
        )}
      </Plot>
      <Readout>
        {H === 0
          ? `With no harvest, the solution P = KP₀e^(rt)/((K − P₀) + P₀e^(rt)) follows the exponential curve (grey) at first, then bends over and levels off at K. The red dot is the inflection point, at P = K/2, where the population grows fastest. Starting above K, the population falls to K.`
          : `Harvesting H shifts the parabola rP(1 − P/K) down by H. Its two zeros are the equilibria: populations above the lower one recover to the upper one, populations below it die out. As H rises to rK/4 the two equilibria merge, and beyond that every population collapses in finite time. Push H past ${fmt(msy, 0)} and watch.`}
      </Readout>
    </Viz>
  );
}
