"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** RK4 for m x'' + b x' + k x = F0 cos(w t), sampled on [0, T]. */
function simulate(m: number, b: number, k: number, F0: number, w: number, x0: number, v0: number, T: number, n: number) {
  const acc = (t: number, x: number, v: number) => (F0 * Math.cos(w * t) - b * v - k * x) / m;
  const h = T / n;
  const xs = [x0];
  let x = x0;
  let v = v0;
  for (let i = 0; i < n; i++) {
    const t = i * h;
    const k1x = v;
    const k1v = acc(t, x, v);
    const k2x = v + (h / 2) * k1v;
    const k2v = acc(t + h / 2, x + (h / 2) * k1x, v + (h / 2) * k1v);
    const k3x = v + (h / 2) * k2v;
    const k3v = acc(t + h / 2, x + (h / 2) * k2x, v + (h / 2) * k2v);
    const k4x = v + h * k3v;
    const k4v = acc(t + h, x + h * k3x, v + h * k3v);
    x += (h / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    xs.push(x);
  }
  return xs;
}

/** A damped, driven spring: the picture of the mass at a chosen moment, its motion x(t), and the steady-state amplitude as a function of the driving frequency. */
export function SpringMass() {
  const [m, setM] = useState(1);
  const [b, setB] = useState(1);
  const [k, setK] = useState(16);
  const [F0, setF0] = useState(0);
  const [w, setW] = useState(4);
  const [x0, setX0] = useState(0.5);
  const [time, setTime] = useState(2);
  const T = 20;
  const N = 2000;
  const xs = useMemo(() => simulate(m, b, k, F0, w, x0, 0, T, N), [m, b, k, F0, w, x0]);
  const disc = b * b - 4 * m * k;
  const w0 = Math.sqrt(k / m);
  const regime = b === 0 ? "undamped: simple harmonic motion" : Math.abs(disc) < 1e-9 ? "critically damped" : disc > 0 ? "overdamped" : "underdamped";
  const amp = (W: number) => (F0 === 0 ? 1 : F0) / Math.sqrt((k - m * W * W) ** 2 + (b * W) ** 2);
  const xNow = xs[Math.round((time / T) * N)];
  const range = Math.max(0.6, Math.min(4, 1.15 * Math.max(...xs.map(Math.abs))));
  // The spring: a zigzag from the ceiling to the top of the mass.
  const W = 120;
  const H = 300;
  const top = 20;
  const rest = 150;
  const scale = 90 / range;
  const yMass = rest + scale * xNow;
  const coils = 12;
  let zig = `M${W / 2},${top} L${W / 2},${top + 10}`;
  for (let i = 1; i <= coils; i++) {
    const y = top + 10 + ((yMass - top - 20) * i) / coils;
    zig += ` L${W / 2 + (i === coils ? 0 : i % 2 ? 14 : -14)},${y}`;
  }
  zig += ` L${W / 2},${yMass}`;
  const ampMax = Math.min(30, Math.max(0.5, 1.2 * Math.max(...Array.from({ length: 160 }, (_, i) => amp(0.05 + (i * 7.95) / 159)).filter(Number.isFinite))));
  const peakW = b > 0 && k / m - (b * b) / (2 * m * m) > 0 ? Math.sqrt(k / m - (b * b) / (2 * m * m)) : null;
  return (
    <Viz label="A damped, driven spring">
      <Controls>
        <Stepper label="mass m (kg)" value={m} min={0.5} max={4} step={0.5} onChange={setM} format={(v) => fmt(v, 1)} />
        <Stepper label="damping b (kg/s)" value={b} min={0} max={20} step={0.5} onChange={setB} format={(v) => fmt(v, 1)} />
        <Stepper label="spring k (N/m)" value={k} min={1} max={40} step={1} onChange={setK} />
        <Stepper label="force F₀ (N)" value={F0} min={0} max={10} step={1} onChange={setF0} />
        <Stepper label="driving ω (rad/s)" value={w} min={0.5} max={8} step={0.25} onChange={setW} format={(v) => fmt(v, 2)} />
        <Stepper label="start x(0) (m)" value={x0} min={-1} max={1} step={0.25} onChange={setX0} format={(v) => fmt(v, 2)} />
        <Stepper label="time t (s)" value={time} min={0} max={T} step={0.25} onChange={setTime} format={(v) => fmt(v, 2)} />
      </Controls>
      <p className="mono-line">
        {fmt(m)}x″ + {fmt(b)}x′ + {fmt(k)}x = {F0 ? `${F0} cos ${fmt(w)}t` : "0"}; b² − 4mk = {fmt(disc)}: <span className="hot">{regime}</span>; natural angular frequency √(k/m) = {fmt(w0, 3)} rad/s
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "flex-start" }}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The mass at time ${time} s, ${fmt(xNow, 3)} m from equilibrium (down is positive).`} style={{ width: 110, flex: "0 0 auto" }}>
          <line x1={10} x2={W - 10} y1={top} y2={top} stroke="currentColor" strokeWidth={3} />
          <line x1={0} x2={W} y1={rest + 20} y2={rest + 20} stroke="currentColor" strokeDasharray="3 4" opacity={0.4} />
          <path d={zig} fill="none" stroke="currentColor" strokeWidth={1.6} />
          <rect x={W / 2 - 22} y={yMass} width={44} height={40} rx={4} fill="var(--link)" opacity={0.85} />
        </svg>
        <div style={{ flex: "2 1 300px", maxWidth: 460 }}>
          <Plot xmin={0} xmax={T} ymin={-range} ymax={range} width={460} height={220} label={`Position x(t) for 0 ≤ t ≤ ${T} s.`}>
            {(s) => (
              <>
                <path d={curve((t) => xs[Math.round((t / T) * N)], 0, T, s, N, 50)} fill="none" stroke="var(--link)" strokeWidth={2} />
                <circle cx={s.x(time)} cy={s.y(xNow)} r={4.5} fill="var(--error)" />
              </>
            )}
          </Plot>
        </div>
        <div style={{ flex: "1 1 220px", maxWidth: 300 }}>
          <Plot xmin={0} xmax={8} ymin={0} ymax={ampMax} width={300} height={220} label={`Steady-state amplitude ${F0 ? "" : "per newton of force "}against driving frequency.`}>
            {(s) => (
              <>
                <path d={curve(amp, 0.05, 8, s, 400, 1e3)} fill="none" stroke="var(--success)" strokeWidth={2} />
                <line x1={s.x(w)} x2={s.x(w)} y1={s.y(0)} y2={s.y(amp(w))} stroke="var(--error)" strokeWidth={1.5} strokeDasharray="3 3" />
                <circle cx={s.x(w)} cy={s.y(amp(w))} r={4} fill="var(--error)" />
              </>
            )}
          </Plot>
        </div>
      </div>
      <Readout>{`Down is positive, and x = 0 (dashed line) is the equilibrium where gravity and the stretched spring balance. The mass starts at rest ${fmt(x0)} m from equilibrium. ${F0 === 0 ? "With no driving force, damping decides the motion: lower b below 2√(mk) = " + fmt(2 * Math.sqrt(m * k), 3) + " and the mass oscillates with shrinking swings; raise it above and the mass creeps back without crossing equilibrium more than once." : "The driving force makes the transient (the free motion) die away, leaving a steady oscillation at the driving frequency. The green curve on the right is the steady amplitude F₀/√((k − mω²)² + b²ω²) for each driving frequency ω; the red dot is the current ω."} ${peakW ? `With this damping the amplitude peaks near ω = ${fmt(peakW, 3)} rad/s, just below √(k/m).` : ""} Set b = 0 and ω = √(k/m) for pure resonance: the swings grow without limit.`}</Readout>
    </Viz>
  );
}
