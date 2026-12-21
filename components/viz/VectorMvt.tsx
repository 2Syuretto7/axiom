"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Munkres section 7 and Hubbard section 1.6: the mean value theorem fails for vector-valued functions. For f(t) = (cos t, sin t) on [0, b], no c has f(b) − f(0) = b f′(c) once b > 0, but the mean value inequality |f(b) − f(0)| ≤ b sup|f′| always holds. */
export function VectorMvt() {
  const [deg, setDeg] = useState(360);
  const [cdeg, setCdeg] = useState(90);
  const b = (deg * Math.PI) / 180;
  const c = (cdeg * Math.PI) / 180;
  const chord: [number, number] = [Math.cos(b) - 1, Math.sin(b)];
  const avg: [number, number] = [chord[0] / b, chord[1] / b];
  const vel: [number, number] = [-Math.sin(c), Math.cos(c)];
  const ts = Array.from({ length: 200 }, (_, i) => (b * i) / 199);
  const p = [Math.cos(c), Math.sin(c)];
  return (
    <Viz label="No mean value point for a curve">
      <Controls>
        <Stepper label="b (degrees)" value={deg} min={30} max={360} step={30} onChange={setDeg} />
        <Stepper label="c (degrees)" value={cdeg} min={0} max={360} step={15} onChange={setCdeg} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-1.6} ymax={1.6} width={340} height={340} label={`The arc f(t) = (cos t, sin t) for 0 ≤ t ≤ b, its chord, and the velocity f′(c) at c.`}>
        {(s) => (
          <>
            <polyline points={ts.map((t) => `${s.x(Math.cos(t))},${s.y(Math.sin(t))}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} />
            <line x1={s.x(1)} y1={s.y(0)} x2={s.x(Math.cos(b))} y2={s.y(Math.sin(b))} stroke="var(--error)" strokeWidth={2} />
            <line x1={s.x(p[0])} y1={s.y(p[1])} x2={s.x(p[0] + vel[0] * 0.6)} y2={s.y(p[1] + vel[1] * 0.6)} stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`The average velocity (f(b) − f(0))/b is (${fmt(avg[0], 3)}, ${fmt(avg[1], 3)}), of length ${fmt(Math.hypot(...avg), 3)}. The velocity at c is (${fmt(vel[0], 3)}, ${fmt(vel[1], 3)}), always of length 1, so the two are never equal. The inequality |f(b) − f(0)| ≤ b · sup|f′| still holds: ${fmt(Math.hypot(...chord), 3)} ≤ ${fmt(b, 3)}.`}
      </Readout>
    </Viz>
  );
}
