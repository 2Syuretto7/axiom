"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type P = { name: string; f: (t: number) => number; R: number; a: number; b: number; note: string };

const PI = Math.PI;
const CURVES: Record<string, P> = {
  cardioid: { name: "cardioid: r = 2 + 2 cos θ", f: (t) => 2 + 2 * Math.cos(t), R: 4.5, a: 0, b: 24, note: "The whole cardioid, θ from 0 to 2π, encloses 6π ≈ 18.850." },
  rose: { name: "rose: r = 3 sin 2θ", f: (t) => 3 * Math.sin(2 * t), R: 3.4, a: 0, b: 6, note: "One petal, θ from 0 to π/2, has area 9π/8 ≈ 3.534. Push β past π/2 and r turns negative: the sectors then fill the petal in the fourth quadrant, and ½∫r² dθ still counts it positively." },
  circle: { name: "circle: r = 4 cos θ", f: (t) => 4 * Math.cos(t), R: 4.5, a: -6, b: 6, note: "θ from −π/2 to π/2 traces the circle of radius 2 once: area 4π ≈ 12.566. Going on to 3π/2 would trace it again and double the integral." },
  limacon: { name: "limaçon: r = 1 + 2 cos θ", f: (t) => 1 + 2 * Math.cos(t), R: 3.4, a: 8, b: 16, note: "From 2π/3 to 4π/3, r < 0 and the sectors (drawn on the far side of the pole) fill the inner loop, of area π − 3√3/2 ≈ 0.544. Integrating over [0, 2π] counts the inner loop twice." },
  spiral: { name: "spiral: r = θ", f: (t) => t, R: 6.6, a: 0, b: 24, note: "The region swept by the radius as θ goes from 0 to 2π has area ½∫θ² dθ = 4π³/3 ≈ 41.34." },
};

const STEP = PI / 12;

function sector(s: Scale, r: number, a: number, b: number): string {
  const n = 12;
  let d = `M${s.x(0).toFixed(1)},${s.y(0).toFixed(1)}`;
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n;
    d += `L${s.x(r * Math.cos(t)).toFixed(1)},${s.y(r * Math.sin(t)).toFixed(1)}`;
  }
  return d + "Z";
}

/** Area enclosed by a polar curve, approximated by circular sectors and compared with ½∫r² dθ. */
export function PolarArea() {
  const [key, setKey] = useState("rose");
  const [a, setA] = useState(CURVES.rose.a);
  const [b, setB] = useState(CURVES.rose.b);
  const [n, setN] = useState(8);
  const c = CURVES[key];
  const lo = Math.min(a, b) * STEP;
  const hi = Math.max(a, b) * STEP;
  const dt = (hi - lo) / n;
  let sum = 0;
  const mids: number[] = [];
  for (let i = 0; i < n; i++) {
    const m = lo + (i + 0.5) * dt;
    mids.push(m);
    sum += 0.5 * c.f(m) ** 2 * dt;
  }
  let exact = 0;
  const M = 2000;
  for (let i = 0; i < M; i++) {
    const m = lo + ((i + 0.5) * (hi - lo)) / M;
    exact += (0.5 * c.f(m) ** 2 * (hi - lo)) / M;
  }
  const lab = (k: number) => {
    const q = k / 12;
    return `${fmt(k * STEP, 3)} (${fmt(q, 3)}π)`;
  };
  return (
    <Viz label="Area in polar coordinates">
      <Controls>
        <Choice label="Curve" value={key} onChange={(v) => { setKey(v); setA(CURVES[v].a); setB(CURVES[v].b); }} options={Object.keys(CURVES).map((q) => ({ value: q, label: CURVES[q].name }))} />
        <Stepper label="α" value={a} min={-12} max={24} onChange={setA} format={lab} />
        <Stepper label="β" value={b} min={-12} max={24} onChange={setB} format={lab} />
        <Stepper label="sectors n" value={n} min={1} max={64} onChange={setN} />
      </Controls>
      <p className="mono-line">
        sum of {n} sectors ½ r² Δθ = {fmt(sum, 4)} · <span className="hot">½∫ r² dθ = {fmt(exact, 4)}</span> · error {fmt(Math.abs(sum - exact), 4)}
      </p>
      <Plot xmin={-c.R} xmax={c.R} ymin={-c.R} ymax={c.R} width={400} height={400} label={`${c.name} with ${n} sectors approximating the area from θ = ${fmt(lo, 3)} to ${fmt(hi, 3)}.`}>
        {(s) => {
          let d = "";
          for (let i = 0; i <= 720; i++) {
            const t = (i / 720) * 4 * PI - PI;
            const r = c.f(t);
            d += `${i ? "L" : "M"}${s.x(r * Math.cos(t)).toFixed(1)},${s.y(r * Math.sin(t)).toFixed(1)}`;
          }
          const far = 2 * c.R;
          return (
            <>
              {mids.map((m, i) => (
                <path key={`sec${i}`} d={sector(s, c.f(m), m - dt / 2, m + dt / 2)} fill={c.f(m) < 0 ? "var(--error)" : "var(--link)"} opacity={0.22} stroke={c.f(m) < 0 ? "var(--error)" : "var(--link)"} strokeWidth={0.6} />
              ))}
              <path d={d} fill="none" stroke="currentColor" opacity={0.55} strokeWidth={1.6} />
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(far * Math.cos(lo))} y2={s.y(far * Math.sin(lo))} stroke="var(--success)" strokeDasharray="4 3" />
              <line x1={s.x(0)} y1={s.y(0)} x2={s.x(far * Math.cos(hi))} y2={s.y(far * Math.sin(hi))} stroke="var(--success)" strokeDasharray="4 3" />
            </>
          );
        }}
      </Plot>
      <Readout>{`Each sector has angle Δθ and radius |r| at the middle of its angle, so area ½ r² Δθ; sectors where r < 0 are red and sit across the pole. The green rays are θ = α and θ = β. ${c.note}`}</Readout>
    </Viz>
  );
}
