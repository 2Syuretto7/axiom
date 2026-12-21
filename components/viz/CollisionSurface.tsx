"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type S = [number, number, number, number];

/** Hirsch, Smale and Devaney section 13.7: McGehee's blow-up of the Newtonian central force problem. With u = r^{1/2}v and dt/dτ = r^{3/2} the equations become ṙ = r u_r, θ̇ = u_θ, u̇_r = ½u_r² + u_θ² − 1, u̇_θ = −½u_r u_θ, which are smooth at r = 0. On the collision surface Λ, where r = 0 and u_r² + u_θ² = 2, write u_r = √2 sin ψ and u_θ = √2 cos ψ: then θ̇ = √2 cos ψ and ψ̇ = cos ψ/√2, so every non-equilibrium orbit on the torus has slope dψ/dθ = ½ and runs from the circle of equilibria C₋ (ψ = −π/2) to C₊ (ψ = π/2). A near-collision ellipse, released from rest-like conditions at r = 1 with small angular momentum ℓ, shadows such an orbit: it falls in along a ray, sweeps almost the whole turn of 2π close to the origin, and climbs out again. */
export function CollisionSurface() {
  const [k, setK] = useState(4);
  const l = k / 20;
  const field = ([r, , ur, ut]: S): S => [r * ur, ut, 0.5 * ur * ur + ut * ut - 1, -0.5 * ur * ut];
  let st: S = [1, 0, 0, l];
  const torus: [number, number][] = [[0, 0]];
  const plane: [number, number][] = [[1, 0]];
  const dtau = 0.002;
  let near = 0;
  let tNear = 0;
  let tAll = 0;
  let rMin = 1;
  for (let i = 0; i < 60000 && st[1] < 2 * Math.PI; i++) {
    const k1 = field(st);
    const k2 = field(st.map((s, j) => s + (dtau / 2) * k1[j]) as S);
    const k3 = field(st.map((s, j) => s + (dtau / 2) * k2[j]) as S);
    const k4 = field(st.map((s, j) => s + dtau * k3[j]) as S);
    const before = st[1];
    st = st.map((s, j) => s + (dtau / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as S;
    const dt = Math.pow(st[0], 1.5) * dtau;
    tAll += dt;
    rMin = Math.min(rMin, st[0]);
    if (st[0] < 0.1) {
      near += st[1] - before;
      tNear += dt;
    }
    if (i % 3 === 0) {
      torus.push([st[1], Math.atan2(st[2], st[3])]);
      plane.push([st[0] * Math.cos(st[1]), st[0] * Math.sin(st[1])]);
    }
  }
  const flow: number[] = [];
  for (let c = -2 * Math.PI; c <= 2 * Math.PI + 1e-9; c += Math.PI / 4) flow.push(c);
  const line = (list: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }) =>
    list.map(([x, y]) => `${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ");
  const h = (l * l) / 2 - 1;
  const e = Math.sqrt(1 + 2 * h * l * l);
  return (
    <Viz label="Blowing up the collision">
      <Controls>
        <Stepper label="angular momentum ℓ" value={k} min={1} max={12} onChange={setK} format={(x) => fmt(x / 20, 2)} />
      </Controls>
      <Plot xmin={0} xmax={2 * Math.PI} ymin={-Math.PI} ymax={Math.PI} width={440} height={300} label="The collision torus in coordinates θ horizontally and ψ vertically, with its flow lines of slope one half and the shadow of a near-collision orbit.">
        {(s) => (
          <>
            {flow.map((c) => (
              <line key={c} x1={s.x(0)} y1={s.y(c)} x2={s.x(2 * Math.PI)} y2={s.y(c + Math.PI)} stroke="currentColor" strokeOpacity={0.25} />
            ))}
            {[-Math.PI / 2, Math.PI / 2].map((p) => (
              <line key={p} x1={s.x(0)} y1={s.y(p)} x2={s.x(2 * Math.PI)} y2={s.y(p)} stroke="var(--error)" strokeWidth={2} strokeOpacity={0.7} />
            ))}
            <polyline points={line(torus, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Plot xmin={-0.5} xmax={1.2} ymin={-0.6} ymax={0.6} width={440} height={320} label="The same orbit in the configuration plane: a thin ellipse with a focus at the origin.">
        {(s) => (
          <>
            <polyline points={line(plane, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            <circle cx={s.x(0)} cy={s.y(0)} r={3.5} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        Top: the torus Λ with θ across and ψ up (opposite edges identified). The red lines are the circles of equilibria C₋ (ψ = −π/2) and C₊ (ψ = π/2); every other orbit on Λ has slope ½ and climbs from C₋ to C₊ while θ grows by 2π. The blue curve is the ellipse with ℓ = {fmt(l, 2)} (eccentricity {fmt(e, 4)}, closest approach r = {fmt(rMin, 4)}) seen in the blown-up coordinates, with ψ = arg(u_θ + iu_r). It falls towards C₋, follows a flow line of Λ up to C₊ and leaves again. Of its full turn of 2π, it sweeps {fmt(near / (2 * Math.PI), 3)} of a turn while r &lt; 0.1, in {fmt((100 * tNear) / tAll, 2)}% of the period.
      </Readout>
    </Viz>
  );
}
