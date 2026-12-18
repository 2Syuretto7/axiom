"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** The partial sums of Σ (iθ)ⁿ/n! as a path in the plane: each term is the previous one turned through a right angle and shrunk, and the path spirals in to cos θ + i sin θ on the unit circle. */
export function EulerSpiral() {
  const [deg, setDeg] = useState(120);
  const [n, setN] = useState(6);
  const th = (deg * Math.PI) / 180;
  const pts: [number, number][] = [[0, 0]];
  let term: [number, number] = [1, 0];
  let sum: [number, number] = [0, 0];
  for (let k = 0; k <= n; k++) {
    sum = [sum[0] + term[0], sum[1] + term[1]];
    pts.push(sum);
    // Multiply by iθ/(k + 1): rotate by 90 degrees and scale.
    term = [(-term[1] * th) / (k + 1), (term[0] * th) / (k + 1)];
  }
  const err = Math.hypot(sum[0] - Math.cos(th), sum[1] - Math.sin(th));
  return (
    <Viz label="Euler's formula from the exponential series">
      <Controls>
        <Stepper label="θ (degrees)" value={deg} min={0} max={360} step={30} onChange={setDeg} />
        <Stepper label="terms" value={n} min={0} max={20} onChange={setN} format={(v) => String(v + 1)} />
      </Controls>
      <Plot xmin={-2.6} xmax={2.2} ymin={-2.4} ymax={2.4} width={360} height={360} label={`The unit circle, the point at angle ${deg} degrees, and the path of the first ${n + 1} partial sums of the series for e to the power iθ.`}>
        {(s) => (
          <>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(1) - s.x(0)} fill="none" stroke="currentColor" opacity={0.35} />
            <path d={pts.map(([x, y], k) => `${k ? "L" : "M"} ${s.x(x)} ${s.y(y)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {pts.slice(1).map(([x, y], k) => (
              <circle key={k} cx={s.x(x)} cy={s.y(y)} r={3} fill="var(--link)" />
            ))}
            <circle cx={s.x(Math.cos(th))} cy={s.y(Math.sin(th))} r={6} fill="none" stroke="var(--success)" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        partial sum = {fmt(sum[0], 6)} {sum[1] < 0 ? "−" : "+"} {fmt(Math.abs(sum[1]), 6)}i · cos θ + i sin θ = {fmt(Math.cos(th), 6)} {Math.sin(th) < 0 ? "−" : "+"} {fmt(Math.abs(Math.sin(th)), 6)}i · distance {err.toExponential(2)}
      </p>
      <Readout>
        {`Each term (iθ)ᵏ/k! is the previous one multiplied by iθ/k: turned a quarter turn anticlockwise and scaled by θ/k. Once k > θ the steps shrink and the path spirals in. The real parts of the steps are the terms of the cosine series, 1 − θ²/2! + ⋯, and the imaginary parts those of the sine series, θ − θ³/3! + ⋯. So e^(iθ) = cos θ + i sin θ.`}
      </Readout>
    </Viz>
  );
}
