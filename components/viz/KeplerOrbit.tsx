"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Solve Kepler's equation M = E − e sin E for the eccentric anomaly E. */
function eccentricAnomaly(M: number, e: number) {
  let E = e < 0.8 ? M : Math.PI;
  for (let i = 0; i < 50; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

/** A planet on an ellipse with the Sun at a focus: equal areas in equal times. */
export function KeplerOrbit() {
  const [e, setE] = useState(0.5);
  const [k, setK] = useState(3);
  const a = 4;
  const b = a * Math.sqrt(1 - e * e);
  const c = a * e;
  const N = 12;
  const pos = (j: number): [number, number] => {
    const E = eccentricAnomaly((2 * Math.PI * j) / N, e);
    return [a * Math.cos(E) - c, b * Math.sin(E)];
  };
  const P = Array.from({ length: N + 1 }, (_, j) => pos(j));
  const dist = (p: [number, number]) => Math.hypot(p[0], p[1]);
  // Sector area by the shoelace formula on a fine subdivision.
  const sector = (j: number) => {
    let A = 0;
    const m = 60;
    let prev = pos(j);
    for (let i = 1; i <= m; i++) {
      const q = pos(j + i / m);
      A += 0.5 * (prev[0] * q[1] - prev[1] * q[0]);
      prev = q;
    }
    return A;
  };
  const Ak = sector(k);
  const A0 = sector(0);
  const total = Math.PI * a * b;
  return (
    <Viz label="Kepler's second law">
      <Controls>
        <Stepper label="eccentricity e" value={e} min={0} max={0.85} step={0.05} onChange={setE} format={(v) => fmt(v, 2)} />
        <Stepper label="interval" value={k} min={0} max={N - 1} onChange={setK} format={(v) => `${v + 1} of ${N}`} />
      </Controls>
      <p className="mono-line">
        orbit r = a(1 − e²)/(1 + e cos θ) with a = {a}, e = {fmt(e, 2)} · perihelion {fmt(a * (1 - e), 3)}, aphelion {fmt(a * (1 + e), 3)}
      </p>
      <p className="mono-line">
        <span className="hot">area swept in interval {k + 1}: {fmt(Ak, 4)}</span> · in interval 1: {fmt(A0, 4)} · each is 1/{N} of πab = {fmt(total / N, 4)} · distance from the Sun {fmt(dist(P[k]), 3)} to {fmt(dist(P[k + 1]), 3)}
      </p>
      <Plot xmin={-a - c - 0.8} xmax={a - c + 0.8} ymin={-b - 0.8} ymax={b + 0.8} width={480} height={Math.round((480 * (2 * b + 1.6)) / (2 * a + 1.6))} label={`An elliptical orbit of eccentricity ${fmt(e, 2)} with the Sun at a focus, and the positions of the planet at ${N} equally spaced times.`}>
        {(s) => {
          const ell: string[] = [];
          for (let i = 0; i <= 200; i++) {
            const th = (i * 2 * Math.PI) / 200;
            ell.push(`${i ? "L" : "M"}${s.x(a * Math.cos(th) - c).toFixed(1)},${s.y(b * Math.sin(th)).toFixed(1)}`);
          }
          const wedge = (j: number) => {
            let d = `M${s.x(0)},${s.y(0)}`;
            for (let i = 0; i <= 30; i++) { const q = pos(j + i / 30); d += `L${s.x(q[0]).toFixed(1)},${s.y(q[1]).toFixed(1)}`; }
            return d + "Z";
          };
          return (
            <>
              <path d={wedge(0)} fill="var(--link)" fillOpacity={0.18} stroke="none" />
              <path d={wedge(k)} fill="var(--error)" fillOpacity={0.25} stroke="none" />
              <path d={ell.join("")} fill="none" stroke="var(--link)" strokeWidth={1.8} />
              {P.slice(0, N).map((q, j) => <circle key={j} cx={s.x(q[0])} cy={s.y(q[1])} r={j === k || j === k + 1 ? 4.5 : 3} fill={j === k ? "var(--error)" : "currentColor"} />)}
              <circle cx={s.x(0)} cy={s.y(0)} r={7} fill="var(--warning, orange)" />
              <circle cx={s.x(-2 * c)} cy={s.y(0)} r={2} fill="currentColor" opacity={0.4} />
            </>
          );
        }}
      </Plot>
      <Readout>{`The large dot is the Sun, at a focus of the ellipse (the faint dot is the other focus). The small dots are the planet's positions at ${N} equally spaced times. They crowd together far from the Sun and spread out near it: the planet moves fastest at perihelion. Yet the red wedge, swept in one time interval, always has the same area as the blue one. That is Kepler's second law, and it holds because r × v is constant for any central force.`}</Readout>
    </Viz>
  );
}
