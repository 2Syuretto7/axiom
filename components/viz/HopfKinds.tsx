"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Kind = { label: string; F: (m: number) => (p: Pt) => Pt; radial?: (m: number, r: number) => number; W: number; starts: Pt[]; text: string };

const KINDS: Record<string, Kind> = {
  super: {
    label: "supercritical",
    F: (m) => ([x, y]) => {
      const q = x * x + y * y;
      return [m * x - y - x * q, x + m * y - y * q];
    },
    radial: (m, r) => m * r - r * r * r,
    W: 1.6,
    starts: [[0.05, 0], [1.5, 0]],
    text: "r′ = μr − r³, θ′ = 1",
  },
  sub: {
    label: "subcritical",
    F: (m) => ([x, y]) => {
      const q = x * x + y * y;
      const g = m + q - q * q;
      return [g * x - y, x + g * y];
    },
    radial: (m, r) => m * r + r * r * r - r * r * r * r * r,
    W: 1.6,
    starts: [[0.05, 0], [0.55, 0], [1.5, 0]],
    text: "r′ = μr + r³ − r⁵, θ′ = 1",
  },
  degenerate: {
    label: "degenerate",
    F: (m) => ([x, y]) => [y, -Math.sin(x) + m * y],
    W: 3.2,
    starts: [[0.5, 0], [1.5, 0], [2.5, 0]],
    text: "x″ − μx′ + sin x = 0",
  },
};

/** Strogatz section 8.2: three ways a spiral can lose stability as a pair of eigenvalues μ ± i crosses the imaginary axis. In the supercritical case a small stable cycle of radius √μ grows out of the origin. In the subcritical case an unstable cycle shrinks onto the origin and solutions jump to a distant large cycle. In the degenerate case (a pendulum with negative damping) the system is conservative at μ = 0 and there are no limit cycles on either side. */
export function HopfKinds({ kind = "super" }: Record<string, string>) {
  const [key, setKey] = useState(KINDS[kind] ? kind : "super");
  const [k, setK] = useState(4);
  const K = KINDS[key];
  const m = k / 20;
  const F = K.F(m);
  const orbits = K.starts.map((s) => rk2(F, s, 0.01, 6000, 20));
  // Cycles are the positive zeros of the radial equation.
  const cycles: { r: number; stable: boolean }[] = [];
  if (K.radial) {
    const R = K.radial;
    for (let i = 1; i < 400; i++) {
      const a = (1.6 * i) / 400;
      const b = (1.6 * (i + 1)) / 400;
      if (R(m, a) * R(m, b) < 0) {
        let lo = a;
        let hi = b;
        for (let j = 0; j < 40; j++) {
          const c = (lo + hi) / 2;
          if (R(m, lo) * R(m, c) <= 0) hi = c;
          else lo = c;
        }
        cycles.push({ r: (lo + hi) / 2, stable: R(m, a) > 0 });
      }
    }
  }
  const origin = m < 0 ? "a stable spiral" : m > 0 ? "an unstable spiral" : key === "degenerate" ? "a nonlinear centre" : key === "super" ? "a weakly stable spiral (decay is only algebraic)" : "a weakly unstable spiral";
  return (
    <Viz label="Supercritical, subcritical and degenerate Hopf bifurcations">
      <Controls>
        <Choice label="kind" options={Object.entries(KINDS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="μ" value={k} min={-10} max={10} onChange={setK} format={(v) => fmt(v / 20, 2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Plot xmin={-K.W} xmax={K.W} ymin={-K.W} ymax={K.W} width={300} height={300} label={`Solutions of ${K.text} for μ = ${fmt(m, 2)}.`}>
          {(s) => (
            <>
              {cycles.map((c, i) => (
                <circle key={i} cx={s.x(0)} cy={s.y(0)} r={s.x(c.r) - s.x(0)} fill="none" stroke={c.stable ? "var(--success)" : "var(--error)"} strokeWidth={2} strokeDasharray={c.stable ? undefined : "5 4"} />
              ))}
              {orbits.map((o, i) => (
                <polyline key={i} points={pts(o, s)} fill="none" stroke="var(--link)" strokeWidth={1.1} strokeOpacity={0.85} />
              ))}
            </>
          )}
        </Plot>
        {K.radial && (
          <Plot xmin={0} xmax={1.6} ymin={-0.6} ymax={0.6} width={260} height={300} label="The radial equation r′ as a function of r; its positive zeros are the cycles.">
            {(s) => (
              <>
                <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1.6)} y2={s.y(0)} stroke="currentColor" strokeOpacity={0.4} />
                <path d={curve((r) => K.radial!(m, r), 0, 1.6, s, 200)} fill="none" stroke="var(--link)" strokeWidth={2} />
                {cycles.map((c, i) => (
                  <circle key={i} cx={s.x(c.r)} cy={s.y(0)} r={4} fill={c.stable ? "var(--success)" : "var(--error)"} />
                ))}
              </>
            )}
          </Plot>
        )}
      </div>
      <Readout>
        {K.text}, μ = {fmt(m, 2)}. The eigenvalues at the origin are {fmt(key === "degenerate" ? m / 2 : m, 3)} ± {key === "degenerate" ? fmt(Math.sqrt(Math.max(0, 1 - (m * m) / 4)), 3) : "1"}i, so the origin is {origin}.{" "}
        {K.radial
          ? cycles.length
            ? `Cycles: ${cycles.map((c) => `r = ${fmt(c.r, 3)} (${c.stable ? "stable" : "unstable"})`).join(", ")}.`
            : "There are no cycles."
          : m === 0
            ? "At μ = 0 the system is conservative and every orbit near the origin is closed: a continuous band of closed orbits, none of them a limit cycle."
            : "There are no closed orbits: the energy changes monotonically along every solution."}
      </Readout>
    </Viz>
  );
}
