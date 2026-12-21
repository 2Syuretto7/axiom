"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Strogatz section 12.5: the forced double-well oscillator x″ + δx′ − x + x³ = F cos ωt, with δ = 0.25 and ω = 1. For weak forcing (F = 0.18) a solution can stay in one well, oscillating periodically; for F = 0.40 it hops irregularly between the wells. The Poincaré section, plotting (x, x′) once per forcing period, shows a single point, a finite set or a fractal strange attractor. */
export function DoubleWellSection({ force = "0.4" }: Record<string, string>) {
  const [k, setK] = useState(Math.round((Number(force) || 0.4) * 100));
  const F = k / 100;
  const d = 0.25;
  const f = (t: number, x: number, v: number) => [v, -d * v + x - x * x * x + F * Math.cos(t)];
  const steps = 100;
  const h = (2 * Math.PI) / steps;
  let x = 1;
  let v = 0;
  let t = 0;
  const section: [number, number][] = [];
  let hops = 0;
  let side = 1;
  for (let p = 0; p < 2300; p++) {
    for (let i = 0; i < steps; i++) {
      const k1 = f(t, x, v);
      const k2 = f(t + h / 2, x + (h / 2) * k1[0], v + (h / 2) * k1[1]);
      const k3 = f(t + h / 2, x + (h / 2) * k2[0], v + (h / 2) * k2[1]);
      const k4 = f(t + h, x + h * k3[0], v + h * k3[1]);
      x += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
      t += h;
      if (p >= 300 && Math.sign(x) !== side && Math.abs(x) > 0.5) {
        hops++;
        side = Math.sign(x);
      }
      if (p < 300) side = Math.sign(x) || 1;
    }
    if (p >= 300) section.push([x, v]);
  }
  const distinct: [number, number][] = [];
  for (const q of section.slice(-200)) if (!distinct.some((r) => Math.hypot(r[0] - q[0], r[1] - q[1]) < 1e-3)) distinct.push(q);
  return (
    <Viz label="The forced double-well oscillator">
      <Controls>
        <Stepper label="forcing F" value={k} min={10} max={50} step={2} onChange={setK} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-1.2} ymax={1.2} width={460} height={300} label={`The Poincaré section of the forced double-well oscillator with forcing ${fmt(F, 2)}.`}>
        {(s) => <path d={section.map(([p, q]) => `M${s.x(p).toFixed(1)} ${s.y(q).toFixed(1)}h1.4`).join("")} stroke="var(--link)" strokeWidth={1.4} fill="none" />}
      </Plot>
      <Readout>
        F = {fmt(F, 2)}, δ = 0.25. The plot shows (x, x′) at the times t = 2πn for 2000 forcing periods after a transient.{" "}
        {distinct.length <= 16 ? `The section is ${distinct.length === 1 ? "a single point" : `${distinct.length} points`}: the response is periodic, with ${distinct.length === 1 ? "the period of the forcing" : `${distinct.length} times the period of the forcing`}${hops === 0 ? ", staying in one well" : ""}.` : `The section is a strange attractor: the oscillator hopped between the wells ${hops} times, never settling into a pattern, and the points trace out a folded fractal set.`}
      </Readout>
    </Viz>
  );
}
