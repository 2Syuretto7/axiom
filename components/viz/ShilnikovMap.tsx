"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const ES = [0, 0.0005, 0.002, 0.01, 0.03];
const UMAX = 40;

function curves(eps: number, sign: number) {
  const lhs: [number, number][] = [];
  const rhs: [number, number][] = [];
  const fixed: [number, number][] = [];
  let prev = NaN;
  for (let i = 0; i <= 2500; i++) {
    const u = Math.log(2) * 0.5 + (UMAX * i) / 2500;
    const z = Math.exp(-2 * u);
    const disc = z - 4 * (z - eps) * (z - eps);
    if (disc < 0) {
      prev = NaN;
      continue;
    }
    const th = (sign * Math.sqrt(disc)) / 2;
    const l = Math.cos(th - u);
    const r = (2 * (z - eps)) / Math.sqrt(z);
    lhs.push([u, l]);
    rhs.push([u, r]);
    const d = l - r;
    if (!Number.isNaN(prev) && Math.sign(d) !== Math.sign(prev) && Math.sin(th - u) * sign >= 0) fixed.push([u, l]);
    prev = d;
  }
  return { lhs, rhs, fixed };
}

/** Fixed points of the return map near a Shilnikov homoclinic orbit (Hirsch, Smale and Devaney sections 16.1 and 16.4), written in u = −log √z. With θ = ½√(z − 4(z − ε)²), a fixed point needs cos(θ + log √z) = 2(z − ε)/√z. The left side oscillates as u grows; for ε = 0 the right side 2e^(−u) tends to 0 and they cross infinitely often, while for ε > 0 the admissible range of z is bounded below and only finitely many crossings remain. */
export function ShilnikovMap() {
  const [k, setK] = useState(0);
  const eps = ES[k];
  const plus = curves(eps, 1);
  const minus = curves(eps, -1);
  const total = plus.fixed.length + minus.fixed.length;
  const zmin = 0.125 + eps - Math.sqrt(1 + 16 * eps) / 8;
  const line = (pts: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }) => pts.map(([u, v]) => `${s.x(u).toFixed(1)},${s.y(v).toFixed(1)}`).join(" ");
  return (
    <Viz label="Fixed points near a Shilnikov orbit">
      <Controls>
        <Stepper label="ε" value={k} min={0} max={ES.length - 1} onChange={setK} format={(i) => String(ES[i])} />
      </Controls>
      <Plot xmin={0} xmax={UMAX + 0.5} ymin={-1.3} ymax={1.3} width={460} height={300} label={`The two sides of the fixed-point equation against u = −log √z, for ε = ${eps}.`}>
        {(s) => (
          <g>
            <line x1={s.x(0)} x2={s.x(UMAX + 0.5)} y1={s.y(0)} y2={s.y(0)} stroke="var(--ink)" strokeWidth={0.5} />
            <polyline points={line(plus.lhs, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
            <polyline points={line(minus.lhs, s)} fill="none" stroke="var(--link)" strokeWidth={0.8} strokeDasharray="3 3" />
            <polyline points={line(plus.rhs, s)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
            {[...plus.fixed, ...minus.fixed].map(([u, v], i) => (
              <circle key={i} cx={s.x(u)} cy={s.y(v)} r={2.5} fill="var(--ink)" />
            ))}
          </g>
        )}
      </Plot>
      <Readout>
        Blue: cos(±½√(z − 4(z − ε)²) + log √z), for both signs. Red: 2(z − ε)/√z. A crossing at which sin(θ + log √z) has the same sign as θ, marked by a dot, is a fixed point of the return map, a periodic orbit that winds round the z-axis about u/2π times before following the homoclinic loop.{" "}
        {eps === 0 ? `With ε = 0 the red curve 2e^(−u) dies away while the blue ones keep oscillating, so there are infinitely many fixed points; ${total} are visible up to u = ${UMAX}, and more appear further right.` : `With ε = ${eps} the homoclinic orbit is broken: z must stay above ${zmin.toPrecision(2)}, so the curves stop at u ≈ ${(-0.5 * Math.log(zmin)).toFixed(1)}, and there are only ${total} fixed points. Smaller ε gives more of them.`}
      </Readout>
    </Viz>
  );
}
