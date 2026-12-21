"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "smooth" | "front" | "bumpy";
const PROFILES: Record<Key, { name: string; T: (t: number) => number }> = {
  smooth: { name: "a gentle day", T: (t) => 20 + 8 * Math.sin(t) + 3 * Math.cos(2 * t) + 2 * Math.sin(3 * t) },
  front: { name: "a weather front", T: (t) => 16 + 10 * Math.tanh(4 * Math.sin(t - 1)) + 2 * Math.cos(3 * t) },
  bumpy: { name: "a bumpy day", T: (t) => 18 + 4 * Math.sin(t) + 5 * Math.cos(3 * t) + 3 * Math.sin(5 * t + 0.4) },
};

/** The first zero of g on [0, π], found by scanning for a change of sign and then bisecting. */
function firstZero(g: (t: number) => number): number {
  const n = 720;
  let a = 0;
  for (let i = 1; i <= n; i++) {
    const b = (i * Math.PI) / n;
    if (g(a) === 0) return a;
    if (g(a) * g(b) <= 0) {
      let lo = a;
      let hi = b;
      for (let k = 0; k < 60; k++) {
        const m = (lo + hi) / 2;
        if (g(lo) * g(m) <= 0) hi = m;
        else lo = m;
      }
      return (lo + hi) / 2;
    }
    a = b;
  }
  return Math.PI;
}

/** Rudin 4.22 and Pugh section 2.5 (Corollary 45): a continuous temperature T on a circle, and g(θ) = T(θ) − T(θ + π). Since g(θ + π) = −g(θ), the continuous image of the connected interval [0, π] under g contains a value and its negative, hence 0: some pair of opposite points has equal temperature. */
export function AntipodalPoints() {
  const [key, setKey] = useState<Key>("smooth");
  const [deg, setDeg] = useState(30);
  const T = PROFILES[key].T;
  const g = (t: number) => T(t) - T(t + Math.PI);
  const th = (deg * Math.PI) / 180;
  const z = firstZero(g);
  const zdeg = (z * 180) / Math.PI;
  const twoPi = 2 * Math.PI;
  return (
    <Viz label="opposite points with equal temperature">
      <Controls>
        <Choice label="Temperature" value={key} onChange={setKey} options={(Object.keys(PROFILES) as Key[]).map((k) => ({ value: k, label: PROFILES[k].name }))} />
        <Stepper label="angle θ (degrees)" value={deg} min={0} max={180} step={5} onChange={setDeg} />
      </Controls>
      <Plot xmin={0} xmax={twoPi} ymin={-25} ymax={32} width={460} height={300} label={`The temperature T around the circle (solid) and the difference g(θ) = T(θ) − T(θ + π) (dashed), with θ = ${deg} degrees.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(twoPi)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeWidth={1} opacity={0.4} />
            <path d={curve(T, 0, twoPi, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve(g, 0, twoPi, s)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" />
            <line x1={s.x(th)} x2={s.x(th + Math.PI)} y1={s.y(T(th))} y2={s.y(T(th + Math.PI))} stroke="var(--error)" strokeWidth={1} opacity={0.6} />
            <circle cx={s.x(th)} cy={s.y(T(th))} r={5} fill="var(--error)" />
            <circle cx={s.x(th + Math.PI)} cy={s.y(T(th + Math.PI))} r={5} fill="var(--error)" />
            <circle cx={s.x(th)} cy={s.y(g(th))} r={4} fill="currentColor" />
            <circle cx={s.x(z)} cy={s.y(0)} r={5} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {`At θ = ${deg}°: T(θ) = ${fmt(T(th), 2)}, T(θ + 180°) = ${fmt(T(th + Math.PI), 2)}, so g(θ) = ${fmt(g(th), 2)}. At 0° g = ${fmt(g(0), 2)} and at 180° g = ${fmt(g(Math.PI), 2)}, the negative. The circled point is the first zero, θ ≈ ${fmt(zdeg, 2)}°, where the two opposite points share the temperature ${fmt(T(z), 2)}.`}
      </Readout>
    </Viz>
  );
}
