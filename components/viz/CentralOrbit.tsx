"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { zeros } from "./ode";

type S = [number, number, number, number];

/** Hirsch, Smale and Devaney sections 13.3 to 13.5 and the exploration 13.8: a particle in the plane under the central force of the potential U = −1/r^ν, started at (1, 0) with velocity (0, v). Energy h = ½v² − 1 and angular momentum ℓ = v are constant, so the motion is confined to the annulus α ≤ r ≤ β where 2h + 2/r^ν − ℓ²/r² ≥ 0, inside the zero velocity circle r^ν = −1/h. For ν = 1 the orbit is a conic of eccentricity √(1 + 2hℓ²); for other ν it does not close and traces a rosette. The step is taken proportional to r^{3/2}, the time change that blows up the singularity. */
export function CentralOrbit({ nu = "1" }: Record<string, string>) {
  const [k, setK] = useState(Math.round(Math.min(1.6, Math.max(0.6, Number(nu) || 1)) * 10));
  const [w, setW] = useState(8);
  const n = k / 10;
  const v = w / 10;
  const h = (v * v) / 2 - 1;
  const l = v;
  const acc = (x: number, y: number) => {
    const r = Math.hypot(x, y);
    const c = -n / Math.pow(r, n + 2);
    return [c * x, c * y];
  };
  const field = ([x, y, p, q]: S): S => {
    const [a, b] = acc(x, y);
    return [p, q, a, b];
  };
  const orbit: [number, number][] = [[1, 0]];
  let st: S = [1, 0, 0, v];
  let t = 0;
  let angle = 0;
  let prev = 0;
  for (let i = 0; i < 40000 && t < 400; i++) {
    const r = Math.hypot(st[0], st[1]);
    if (r > 40) break;
    const dt = 0.004 * Math.pow(r, 1.5);
    const k1 = field(st);
    const k2 = field(st.map((s, j) => s + (dt / 2) * k1[j]) as S);
    const k3 = field(st.map((s, j) => s + (dt / 2) * k2[j]) as S);
    const k4 = field(st.map((s, j) => s + dt * k3[j]) as S);
    st = st.map((s, j) => s + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) as S;
    t += dt;
    const ang = Math.atan2(st[1], st[0]);
    let d = ang - prev;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    angle += d;
    prev = ang;
    if (i % 4 === 0) orbit.push([st[0], st[1]]);
    if (n === 1 && angle >= 2 * Math.PI) break;
    if (angle >= 24 * Math.PI) break;
  }
  orbit.push([st[0], st[1]]);
  const radial = (r: number) => 2 * h + 2 / Math.pow(r, n) - (l * l) / (r * r);
  const roots = zeros(radial, 0.02, 60, 6000);
  const bound = h < 0;
  const zero = bound ? Math.pow(-1 / h, 1 / n) : 0;
  const ecc = Math.sqrt(Math.max(0, 1 + 2 * h * l * l));
  const circle = (r: number, key: string, dash: string, colour: string, s: { x: (v: number) => number; y: (v: number) => number }) => (
    <ellipse key={key} cx={s.x(0)} cy={s.y(0)} rx={Math.abs(s.x(r) - s.x(0))} ry={Math.abs(s.y(r) - s.y(0))} fill="none" stroke={colour} strokeDasharray={dash} strokeOpacity={0.7} />
  );
  let text: string;
  if (n === 1) {
    const kind = ecc < 1e-9 ? "a circle" : h < 0 ? "an ellipse" : "a hyperbola";
    text = `ν = 1, the Newtonian force. h = ${fmt(h, 3)} and ℓ = ${fmt(l, 2)}, so the orbit is ${kind} of eccentricity √(1 + 2hℓ²) = ${fmt(ecc, 3)} with a focus at the origin.`;
    if (bound && roots.length >= 2) text += ` It stays in the annulus ${fmt(roots[0], 3)} ≤ r ≤ ${fmt(roots[roots.length - 1], 3)} and closes after one turn.`;
    if (!bound) text += " The energy is not negative, so the particle escapes to infinity.";
  } else {
    text = `ν = ${fmt(n, 1)}, a non-Newtonian power law. h = ${fmt(h, 3)} and ℓ = ${fmt(l, 2)}.`;
    if (bound && roots.length >= 2) text += ` The orbit is confined to the annulus ${fmt(roots[0], 3)} ≤ r ≤ ${fmt(roots[roots.length - 1], 3)}, but in general it does not close: each return to r = α happens at a different angle, and the orbit fills out a rosette.`;
    else text += " The particle is not confined to an annulus.";
  }
  return (
    <Viz label="Orbits in a central force field">
      <Controls>
        <Stepper label="power ν in U = −1/r^ν" value={k} min={6} max={16} step={2} onChange={setK} format={(x) => fmt(x / 10, 1)} />
        <Stepper label="launch speed v" value={w} min={5} max={16} onChange={setW} format={(x) => fmt(x / 10, 1)} />
      </Controls>
      <Plot xmin={-5.5} xmax={2} ymin={-3.75} ymax={3.75} width={440} height={440} label={`The orbit of a particle launched from (1, 0) with speed ${fmt(v, 1)} under the potential −1/r^${fmt(n, 1)}, with the annulus and the zero velocity circle.`}>
        {(s) => (
          <>
            {bound && circle(zero, "z", "2 4", "var(--error)", s)}
            {bound && roots.length >= 2 && circle(roots[0], "a", "5 4", "currentColor", s)}
            {bound && roots.length >= 2 && circle(roots[roots.length - 1], "b", "5 4", "currentColor", s)}
            <polyline points={orbit.map(([x, y]) => `${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.3} />
            <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
            <circle cx={s.x(1)} cy={s.y(0)} r={3.5} fill="var(--success)" />
          </>
        )}
      </Plot>
      <Readout>
        {text} {bound ? `The red dotted circle is the zero velocity curve r = ${fmt(zero, 2)}; the dashed circles bound the annulus.` : ""}
      </Readout>
    </Viz>
  );
}
