"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const P_VALUES = [1, 1.25, 1.5, 2, 3, 4, 8, Infinity];

function pnorm(x: number, y: number, p: number) {
  if (p === Infinity) return Math.max(Math.abs(x), Math.abs(y));
  return (Math.abs(x) ** p + Math.abs(y) ** p) ** (1 / p);
}

/** Halmos 86 and 87 (convergence of vectors and norms) and the equivalence of norms on a finite-dimensional space: the unit balls of the p-norms on R² for p = 1, 2, ∞ and a chosen p, all nested between multiples of one another, so that every norm defines the same convergent sequences. */
export function NormBalls() {
  const [pi, setPi] = useState(3);
  const [deg, setDeg] = useState(30);
  const p = P_VALUES[pi];
  const th = (deg * Math.PI) / 180;
  const u = [Math.cos(th), Math.sin(th)];
  const R = 1.6;

  const ball = (q: number) => {
    const pts: string[] = [];
    for (let k = 0; k <= 360; k += 2) {
      const t = (k * Math.PI) / 180;
      const c = Math.cos(t);
      const s = Math.sin(t);
      const r = 1 / pnorm(c, s, q);
      pts.push(`${r * c},${r * s}`);
    }
    return pts;
  };
  const n1 = pnorm(u[0], u[1], 1);
  const n2 = 1;
  const ninf = pnorm(u[0], u[1], Infinity);
  const np = pnorm(u[0], u[1], p);
  const pLabel = p === Infinity ? "∞" : String(p);

  return (
    <Viz label="Unit balls of p-norms on R²">
      <Controls>
        <Stepper label="p" value={pi} min={0} max={P_VALUES.length - 1} onChange={setPi} format={(i) => (P_VALUES[i] === Infinity ? "∞" : String(P_VALUES[i]))} />
        <Stepper label="direction of x" value={deg} min={0} max={345} step={15} onChange={setDeg} format={(d) => `${d}°`} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label="unit balls of the 1-norm, 2-norm, ∞-norm and the chosen p-norm, with a Euclidean unit vector x">
          {(sc) => {
            const poly = (pts: string[]) =>
              pts
                .map((q) => {
                  const [x, y] = q.split(",").map(Number);
                  return `${sc.x(x)},${sc.y(y)}`;
                })
                .join(" ");
            return (
              <>
                <polygon points={poly(ball(1))} fill="none" stroke="var(--success)" strokeDasharray="5 4" />
                <polygon points={poly(ball(2))} fill="none" stroke="currentColor" opacity={0.5} />
                <polygon points={poly(ball(Infinity))} fill="none" stroke="var(--error)" strokeDasharray="5 4" />
                <polygon points={poly(ball(p))} fill="var(--link)" fillOpacity={0.08} stroke="var(--link)" strokeWidth={2.2} />
                <line x1={sc.x(0)} y1={sc.y(0)} x2={sc.x(u[0])} y2={sc.y(u[1])} stroke="currentColor" strokeWidth={2} />
                <circle cx={sc.x(u[0])} cy={sc.y(u[1])} r={4} fill="currentColor" />
                <circle cx={sc.x(u[0] / np)} cy={sc.y(u[1] / np)} r={4} fill="var(--link)" />
              </>
            );
          }}
        </Plot>
      </div>
      <Readout>
        Green dashed: ‖x‖₁ = 1 (a diamond). Grey: ‖x‖₂ = 1 (the circle). Red dashed: ‖x‖∞ = 1 (a square). Blue: ‖x‖<sub>{pLabel}</sub> = 1. For the Euclidean unit vector x at {deg}°: ‖x‖₁ = {fmt(n1)}, ‖x‖₂ = {fmt(n2)}, ‖x‖∞ = {fmt(ninf)}, ‖x‖<sub>{pLabel}</sub> = {fmt(np)}; the blue dot is x/‖x‖<sub>{pLabel}</sub>, on the blue curve. Every ball sits between the square and the diamond, which illustrates ‖x‖∞ ≤ ‖x‖<sub>p</sub> ≤ ‖x‖₁ ≤ 2‖x‖∞: on a finite-dimensional space any two norms are within constant factors of each other.
      </Readout>
    </Viz>
  );
}
