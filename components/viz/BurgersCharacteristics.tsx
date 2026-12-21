"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const PROFILES: Record<string, { label: string; u0: (x: number) => number; min: number; text: string }> = {
  falling: { label: "u = −arctan x", u0: (x) => -Math.atan(x), min: -1, text: "u(0, x) = −arctan x" },
  rising: { label: "u = arctan x", u0: (x) => Math.atan(x), min: Infinity, text: "u(0, x) = arctan x" },
  bump: { label: "u = e^(−x²)", u0: (x) => Math.exp(-x * x), min: -Math.SQRT2 * Math.exp(-0.5), text: "u(0, x) = e^(−x²)" },
};

/** Arnold section 11.4: a medium of noninteracting particles, u_t + u u_x = 0. Each particle keeps its velocity, so the graph of u(t, ·) is the graph of u(0, ·) with each point moved right by u t. Where the initial velocity decreases, faster particles catch slower ones and the graph overturns at t = −1/min u′. */
export function BurgersCharacteristics({ profile = "falling" }: Record<string, string>) {
  const [key, setKey] = useState(PROFILES[profile] ? profile : "falling");
  const [t10, setT] = useState(5);
  const P = PROFILES[key];
  const t = t10 / 10;
  const breakTime = Number.isFinite(P.min) ? -1 / P.min : Infinity;
  const xs = Array.from({ length: 241 }, (_, i) => -6 + (12 * i) / 240);
  const graph = xs.map((a) => [a + P.u0(a) * t, P.u0(a)] as [number, number]);
  const overturned = t > breakTime;
  return (
    <Viz label="Particles that keep their speed">
      <Controls>
        <Choice label="initial velocity" options={Object.entries(PROFILES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="t" value={t10} min={0} max={30} onChange={setT} format={(n) => fmt(n / 10, 1)} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-1.8} ymax={1.8} width={520} height={240} label={`The velocity field u(t, x) at t = ${fmt(t, 1)} for ${P.text}.`}>
        {(s) => (
          <>
            <polyline points={xs.map((a) => `${s.x(a).toFixed(1)},${s.y(P.u0(a)).toFixed(1)}`).join(" ")} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 3" />
            <polyline points={graph.map(([x, u]) => `${s.x(Math.max(-9, Math.min(9, x))).toFixed(1)},${s.y(u).toFixed(1)}`).join(" ")} fill="none" stroke={overturned ? "var(--error)" : "var(--link)"} strokeWidth={2} />
          </>
        )}
      </Plot>
      <Plot xmin={-5} xmax={5} ymin={0} ymax={3} width={520} height={200} label="Characteristics x = a + u(0, a)t in the (x, t) plane.">
        {(s) => (
          <>
            {Array.from({ length: 25 }, (_, i) => -6 + i * 0.5).map((a) => (
              <line key={a} x1={s.x(a)} y1={s.y(0)} x2={s.x(a + P.u0(a) * 3)} y2={s.y(3)} stroke="var(--link)" strokeOpacity={0.6} />
            ))}
            <line x1={s.x(-5)} x2={s.x(5)} y1={s.y(t)} y2={s.y(t)} stroke="var(--error)" strokeDasharray="5 3" />
          </>
        )}
      </Plot>
      <Readout>
        {P.text} (dashed grey). Each particle starting at a keeps its velocity u(0, a) and is at x = a + u(0, a)t at time t: the characteristics (below) are straight lines. The graph of u(t, ·) is the initial graph with each point shifted right by its own height times t.{" "}
        {Number.isFinite(breakTime)
          ? overturned
            ? `At t = ${fmt(t, 1)} > ${fmt(breakTime, 3)} the characteristics have crossed: faster particles have overtaken slower ones, the graph has overturned (red), and u is no longer a function of x. The smooth solution exists only for t < −1/min u′(0, ·) = ${fmt(breakTime, 3)}.`
            : `The characteristics converge, and they first cross at t = −1/min u′(0, ·) = ${fmt(breakTime, 3)}, when the graph becomes vertical. Until then the solution is smooth.`
          : "The initial velocity increases with x, so the characteristics spread apart and never cross: the solution exists for all t ≥ 0, flattening as it goes."}
      </Readout>
    </Viz>
  );
}
