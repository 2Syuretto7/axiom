"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** t = tan(x/2) is where the line from (−1, 0) through (cos x, sin x) meets the vertical axis: a rational parametrisation of the circle. */
export function TanHalf() {
  const [deg, setDeg] = useState(60);
  const x = (deg * Math.PI) / 180;
  const t = Math.tan(x / 2);
  const c = Math.cos(x);
  const s0 = Math.sin(x);
  return (
    <Viz label="The substitution t = tan(x/2)">
      <Controls>
        <Stepper label="x (degrees)" value={deg} min={-170} max={170} step={10} onChange={setDeg} />
      </Controls>
      <Plot xmin={-1.6} xmax={1.6} ymin={-2.4} ymax={2.4} width={320} height={400} label={`The unit circle, the point at angle ${deg} degrees, and the line through (−1, 0) and that point, which crosses the vertical axis at t = ${fmt(t, 4)}.`}>
        {(s) => (
          <>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(1) - s.x(0)} fill="none" stroke="currentColor" strokeWidth={1.5} />
            <line x1={s.x(-1)} y1={s.y(0)} x2={s.x(1.5)} y2={s.y(2.5 * t)} stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(-1)} cy={s.y(0)} r={4} fill="currentColor" />
            <circle cx={s.x(c)} cy={s.y(s0)} r={5} fill="var(--success)" />
            <circle cx={s.x(0)} cy={s.y(t)} r={5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        t = tan(x/2) = {fmt(t, 5)} · 2t/(1 + t²) = {fmt((2 * t) / (1 + t * t), 5)} = sin x · (1 − t²)/(1 + t²) = {fmt((1 - t * t) / (1 + t * t), 5)} = cos x
      </p>
      <Readout>
        {`The angle at (−1, 0) is half the angle at the centre (an inscribed angle), so the slope of the blue line is tan(x/2) = t. Solving for where that line meets the circle again gives (cos x, sin x) as rational functions of t, which is why this substitution turns any rational function of sin x and cos x into a rational function of t. As x approaches 180 degrees, t runs off to infinity.`}
      </Readout>
    </Viz>
  );
}
