"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { lorenz, rk3 } from "./ode";

const RS = [0.5, 5, 12, 15, 20, 28, 40];

/** Strogatz section 9.1: the Malkus–Howard waterwheel. Its amplitude equations a₁′ = ωb₁ − Ka₁, b₁′ = −ωa₁ + q₁ − Kb₁, Iω′ = −νω + πgra₁ become the Lorenz equations with b = 1 after the scaling of Strogatz exercise 9.1.3, with x proportional to the angular velocity ω and r the Rayleigh number πgrq₁/(K²ν). Here σ = 10 and b = 1, so C± lose stability at r_H = σ(σ + b + 3)/(σ − b − 1) = 17.5. The plot shows the angular velocity x(t). */
export function Waterwheel({ r = "28" }: Record<string, string>) {
  const start = RS.indexOf(Number(r));
  const [k, setK] = useState(start >= 0 ? start : 5);
  const R = RS[k];
  const sigma = 10;
  const b = 1;
  const h = 0.01;
  const path = rk3(lorenz(sigma, R, b), [1, 0.5, 0], h, 6000);
  const w = path.map((p, i) => [i * h, p[0]] as [number, number]);
  let reversals = 0;
  for (let i = 3001; i < path.length; i++) if (Math.sign(path[i][0]) !== Math.sign(path[i - 1][0])) reversals++;
  const end = path[path.length - 1];
  const c = R > 1 ? Math.sqrt(b * (R - 1)) : 0;
  const atRest = Math.hypot(end[0], end[1]) < 1e-3;
  const steady = R > 1 && Math.hypot(Math.abs(end[0]) - c, Math.abs(end[1]) - c, end[2] - (R - 1)) < 1e-2;
  const ymax = Math.max(4, ...w.map(([, x]) => Math.abs(x))) * 1.1;
  let text: string;
  if (atRest) text = `r = ${R} is below 1: inflow cannot overcome leakage and friction, and the wheel comes to rest.`;
  else if (steady) text = `r = ${R} lies between 1 and r_H = 17.5: the wheel settles into steady rotation, here at x = ${fmt(end[0], 2)}, one of the two equilibria C± = (±√(r − 1), ±√(r − 1), r − 1). Started differently it could turn the other way.`;
  else text = `r = ${R}: the wheel never settles. In the second half of the run its angular velocity changed sign ${reversals} times: it turns one way for a few turns, slows, and reverses.`;
  return (
    <Viz label="A chaotic waterwheel">
      <Controls>
        <Stepper label="Rayleigh number r" value={k} min={0} max={RS.length - 1} onChange={setK} format={(i) => String(RS[i])} />
      </Controls>
      <Plot xmin={0} xmax={60} ymin={-ymax} ymax={ymax} width={520} height={280} label={`The angular velocity of the waterwheel against time for Rayleigh number ${R}.`}>
        {(s) => <polyline points={w.map(([t, x]) => `${s.x(t).toFixed(1)},${s.y(x).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.2} />}
      </Plot>
      <Readout>
        {text} Time runs across to t = 60; the vertical axis is the angular velocity, in the scaled units of the Lorenz equations with σ = 10 and b = 1.
      </Readout>
    </Viz>
  );
}
