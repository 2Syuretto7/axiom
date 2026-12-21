"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Arnold section 26 and Hirsch, Smale and Devaney section 6.3: the oscillator x'' + x = cos ωt started from rest. Off resonance the solution (cos ωt − cos t)/(1 − ω²) is bounded and beats; at ω = 1 the forcing frequency is an eigenvalue of the free equation and the solution t sin t / 2 is a quasi-polynomial that grows without bound. */
export function ForcedResonance({ omega = "0.8" }: Record<string, string>) {
  const [w20, setW] = useState(Math.round(20 * Number(omega)));
  const [T, setT] = useState(60);
  const w = w20 / 20;
  const resonant = w20 === 20;
  const x = (t: number) => (resonant ? (t * Math.sin(t)) / 2 : (Math.cos(w * t) - Math.cos(t)) / (1 - w * w));
  const env = (t: number) => (resonant ? t / 2 : Math.abs((2 * Math.sin(((1 - w) * t) / 2)) / (1 - w * w)));
  const Y = Math.min(32, Math.max(4, resonant ? T / 2 + 1 : 2 / Math.abs(1 - w * w) + 1));
  return (
    <Viz label="Forcing an oscillator at its own frequency">
      <Controls>
        <Stepper label="ω" value={w20} min={2} max={60} onChange={setW} format={(n) => fmt(n / 20, 2)} />
        <Stepper label="time shown" value={T} min={20} max={200} step={20} onChange={setT} />
      </Controls>
      <Plot xmin={0} xmax={T} ymin={-Y} ymax={Y} width={520} height={280} label={`The solution of x'' + x = cos(${fmt(w, 2)}t) from rest, for 0 ≤ t ≤ ${T}.`}>
        {(s) => (
          <>
            <path d={curve(env, 0, T, s, 600)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
            <path d={curve((t) => -env(t), 0, T, s, 600)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeDasharray="4 4" />
            <path d={curve(x, 0, T, s, 1600)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {resonant
          ? `ω = 1: the forcing has the natural frequency. The solution is x = t·sin t / 2, a quasi-polynomial whose amplitude grows linearly without bound (dashed envelope ±t/2). At t = ${T} the amplitude has reached ${fmt(T / 2, 1)}.`
          : `ω = ${fmt(w, 2)}: the solution x = (cos ωt − cos t)/(1 − ω²) = 2 sin((1 − ω)t/2)·sin((1 + ω)t/2)/(1 − ω²) stays bounded by 2/|1 − ω²| = ${fmt(2 / Math.abs(1 - w * w), 2)} (dashed envelope). It beats with period 2π/|1 − ω| = ${fmt((2 * Math.PI) / Math.abs(1 - w), 1)}. Move ω towards 1: the bound and the beat period both blow up, and in the limit the envelope becomes the straight line t/2.`}
      </Readout>
    </Viz>
  );
}
