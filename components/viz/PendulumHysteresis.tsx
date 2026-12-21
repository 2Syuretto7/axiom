"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts } from "./ode";

const TAU = 2 * Math.PI;

/** Strogatz section 8.5: the driven pendulum (or Josephson junction) φ″ + αφ′ + sin φ = I on the cylinder, here with α = 0.2. For I > 1 there is a unique rotation. For small damping a rotation and a rest state coexist for I_c < I < 1, with I_c ≈ 4α/π, and the rotation is destroyed in a homoclinic bifurcation at I_c. The two highlighted solutions start at rest and spinning fast. */
export function PendulumHysteresis({ alpha = "0.2" }: Record<string, string>) {
  const al = Number(alpha) > 0 ? Number(alpha) : 0.2;
  const [k, setK] = useState(12);
  const I = k / 20;
  const F = (p: number, y: number): Pt => [y, I - Math.sin(p) - al * y];
  const run = (p0: number, y0: number) => {
    let p = p0;
    let y = y0;
    const h = 0.01;
    const segs: Pt[][] = [[]];
    let wrapped = ((p % TAU) + TAU) % TAU;
    let turns0 = 0;
    let ysum = 0;
    let n = 0;
    for (let i = 0; i < 20000; i++) {
      const k1 = F(p, y);
      const k2 = F(p + (h / 2) * k1[0], y + (h / 2) * k1[1]);
      const k3 = F(p + (h / 2) * k2[0], y + (h / 2) * k2[1]);
      const k4 = F(p + h * k3[0], y + h * k3[1]);
      p += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      y += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      const w = ((p % TAU) + TAU) % TAU;
      if (Math.abs(w - wrapped) > Math.PI) segs.push([]);
      wrapped = w;
      if (i % 3 === 0) segs[segs.length - 1].push([w, y]);
      if (i === 10000) turns0 = p;
      if (i > 10000) {
        ysum += y;
        n++;
      }
    }
    return { segs: segs.filter((g) => g.length > 1), spinning: p - turns0 > TAU, mean: ysum / n };
  };
  const rest = run(I < 1 ? Math.asin(I) + 0.3 : 0, 0);
  const spin = run(0, 4);
  const Ic = (4 * al) / Math.PI;
  return (
    <Viz label="Hysteresis in the driven pendulum">
      <Controls>
        <Stepper label="torque I" value={k} min={0} max={30} onChange={setK} format={(v) => fmt(v / 20, 2)} />
      </Controls>
      <Plot xmin={0} xmax={TAU} ymin={-1.5} ymax={5} width={460} height={340} label={`Solutions of φ″ + ${fmt(al, 2)}φ′ + sin φ = ${fmt(I, 2)} on the cylinder: φ horizontal (mod 2π), φ′ vertical. Blue starts at rest, green starts spinning.`}>
        {(s) => (
          <>
            {rest.segs.map((g, i) => (
              <polyline key={`r${i}`} points={pts(g, s)} fill="none" stroke="var(--link)" strokeWidth={1.2} />
            ))}
            {spin.segs.map((g, i) => (
              <polyline key={`s${i}`} points={pts(g, s)} fill="none" stroke="var(--success)" strokeWidth={1.2} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        α = {fmt(al, 2)}, I = {fmt(I, 2)}. Started at rest, the pendulum {rest.spinning ? "ends up whirling over the top" : "settles at rest"}; started spinning, it{" "}
        {spin.spinning ? `keeps whirling, with mean angular velocity ${fmt(spin.mean, 3)} (energy balance predicts about I/α = ${fmt(I / al, 3)})` : "slows down and comes to rest"}.{" "}
        {I > 1
          ? "For I > 1 there are no equilibria and the rotation is the unique attractor."
          : rest.spinning !== spin.spinning
            ? `Both states are stable: this is the bistable range I_c < I < 1, with I_c ≈ 4α/π = ${fmt(Ic, 3)}. Which one you see depends on the history.`
            : `Below I_c ≈ 4α/π = ${fmt(Ic, 3)} the rotation has been destroyed in a homoclinic bifurcation, and every solution comes to rest.`}
      </Readout>
    </Viz>
  );
}
