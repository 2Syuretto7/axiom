"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "tan" | "sin";
const XT = [-3, -2, -1, -0.5, 0, 0.5, 1, 1.7321, 2, 3, 5, 10];
const XS = [-0.99, -0.866, -0.707, -0.5, 0, 0.5, 0.707, 0.866, 0.95, 0.99];

/** The area under 1/(1 + t²) or 1/√(1 − t²) from 0 to x is an angle: tan⁻¹x or sin⁻¹x, drawn on the unit circle. */
export function InverseTrigArea() {
  const [key, setKey] = useState<Key>("tan");
  const [i, setI] = useState(6);
  const xs = key === "tan" ? XT : XS;
  const x = xs[Math.min(i, xs.length - 1)];
  const f = key === "tan" ? (t: number) => 1 / (1 + t * t) : (t: number) => 1 / Math.sqrt(1 - t * t);
  const theta = key === "tan" ? Math.atan(x) : Math.asin(x);
  const region = (s: { x: (v: number) => number; y: (v: number) => number }) => {
    const K = 200;
    let d = `M${s.x(0)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const t = (x * k) / K;
      d += ` L${s.x(t)},${s.y(f(t))}`;
    }
    return d + ` L${s.x(x)},${s.y(0)} Z`;
  };
  const win = key === "tan" ? { x0: -10.5, x1: 10.5, y0: -0.2, y1: 1.3 } : { x0: -1.1, x1: 1.1, y0: -0.3, y1: 7.5 };
  const R = 70;
  const cx = 90;
  const cy = 90;
  const arc = () => {
    const K = 60;
    let d = `M${cx + R},${cy}`;
    for (let k = 1; k <= K; k++) {
      const a = (theta * k) / K;
      d += ` L${cx + R * Math.cos(a)},${cy - R * Math.sin(a)}`;
    }
    return d;
  };
  return (
    <Viz label="inverse trigonometric functions as areas">
      <Controls>
        <Choice label="Integrand" value={key} onChange={(k) => { setKey(k); setI(k === "tan" ? 6 : 6); }} options={[{ value: "tan", label: "1/(1 + t²)" }, { value: "sin", label: "1/√(1 − t²)" }]} />
        <Stepper label="x" value={Math.min(i, xs.length - 1)} min={0} max={xs.length - 1} onChange={setI} format={(n) => String(xs[n])} />
      </Controls>
      <p className="mono-line">
        ∫₀ˣ = {key === "tan" ? "tan⁻¹" : "sin⁻¹"} x = <span className="hot">{fmt(theta, 5)} radians = {fmt((theta * 180) / Math.PI, 3)}°</span> · limit {key === "tan" ? "as x → ∞" : "as x → 1"}: π/2 = {fmt(Math.PI / 2, 5)}
      </p>
      <Plot xmin={win.x0} xmax={win.x1} ymin={win.y0} ymax={win.y1} width={480} height={220} label={`The graph of ${key === "tan" ? "1/(1 + t²)" : "1/√(1 − t²)"} with the area from 0 to ${x} shaded; it equals ${fmt(theta, 4)}.`}>
        {(s) => (
          <>
            <path d={region(s)} fill={x >= 0 ? "var(--link)" : "var(--error)"} opacity={0.35} />
            <path d={curve(f, win.x0, win.x1, s, 600, 50)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <svg viewBox="0 0 180 180" role="img" aria-label={`Unit circle with the angle ${fmt(theta, 3)} radians marked.`} style={{ width: "100%", maxWidth: 180 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="currentColor" opacity={0.4} />
        <line x1={cx - R - 10} x2={cx + R + 10} y1={cy} y2={cy} stroke="currentColor" opacity={0.3} />
        <line x1={cx} x2={cx} y1={cy - R - 10} y2={cy + R + 10} stroke="currentColor" opacity={0.3} />
        <path d={arc()} fill="none" stroke={x >= 0 ? "var(--link)" : "var(--error)"} strokeWidth={4} />
        <line x1={cx} y1={cy} x2={cx + R * Math.cos(theta)} y2={cy - R * Math.sin(theta)} stroke="currentColor" strokeWidth={1.5} />
        {key === "tan" ? (
          <line x1={cx + R} y1={cy} x2={cx + R} y2={cy - R * Math.max(-1.25, Math.min(1.25, x))} stroke="var(--success)" strokeWidth={2} />
        ) : (
          <line x1={cx + R * Math.cos(theta)} y1={cy} x2={cx + R * Math.cos(theta)} y2={cy - R * x} stroke="var(--success)" strokeWidth={2} />
        )}
      </svg>
      <Readout>
        {key === "tan"
          ? `The shaded area equals the angle θ whose tangent is x (green: the tangent segment, cut off if long). However far x goes, the area never exceeds π/2: the whole area under 1/(1 + t²) is π.`
          : `The shaded area equals the angle θ whose sine is x (green: the height of the point on the circle), which is also the length of the blue arc. As x → 1 the curve shoots up, yet the area stays finite and tends to π/2.`}
      </Readout>
    </Viz>
  );
}
