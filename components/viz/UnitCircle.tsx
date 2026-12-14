"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Circ, Label, Seg, Stage, type Pt } from "./geo";

const NICE: Record<number, string> = {
  0: "0",
  30: "π/6",
  45: "π/4",
  60: "π/3",
  90: "π/2",
  120: "2π/3",
  135: "3π/4",
  150: "5π/6",
  180: "π",
  210: "7π/6",
  225: "5π/4",
  240: "4π/3",
  270: "3π/2",
  300: "5π/3",
  315: "7π/4",
  330: "11π/6",
  360: "2π",
};

/** Turn a point round the unit circle: its coordinates are the cosine and sine of the angle. */
export function UnitCircle() {
  const [deg, setDeg] = useState(150);
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s0 = Math.sin(t);
  const P: Pt = { x: c, y: s0 };
  const clean = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v);
  const reduced = ((deg % 360) + 360) % 360;
  const rad = NICE[Math.abs(deg)] ? `${deg < 0 ? "−" : ""}${NICE[Math.abs(deg)]}` : t.toFixed(3);
  const quarter = reduced === 0 || reduced === 90 || reduced === 180 || reduced === 270 ? "on an axis" : reduced < 90 ? "first quarter" : reduced < 180 ? "second quarter" : reduced < 270 ? "third quarter" : "fourth quarter";
  // The arc from (1, 0) to P, drawn as a polyline, possibly more than a full turn.
  const arc = (s: { x: (v: number) => number; y: (v: number) => number }, r: number) => {
    const n = Math.max(2, Math.ceil(Math.abs(deg) / 3));
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (t * i) / n;
      const rr = r + (0.06 * Math.abs(a)) / (2 * Math.PI);
      d += `${i ? "L" : "M"}${s.x(rr * Math.cos(a)).toFixed(2)} ${s.y(rr * Math.sin(a)).toFixed(2)} `;
    }
    return d;
  };
  return (
    <Viz>
      <Controls>
        <Stepper label="Turn θ" value={deg} min={-360} max={720} step={15} onChange={setDeg} format={(v) => `${v}°`} />
      </Controls>
      <Stage xmin={-1.5} xmax={1.5} ymin={-1.4} ymax={1.4} width={380} grid={false} axes label={`P(θ) for θ = ${deg}°, which is ${rad} radians: cos θ = ${clean(c).toFixed(3)}, sin θ = ${clean(s0).toFixed(3)}, in the ${quarter}.`}>
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={1} s={s} width={1.5} />
            <path d={arc(s, 0.18)} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.55} />
            <Seg a={{ x: 0, y: 0 }} b={P} s={s} cls="tone-d" width={1.5} />
            <Seg a={{ x: 0, y: 0 }} b={{ x: c, y: 0 }} s={s} cls="tone-b" width={4} />
            <Seg a={{ x: c, y: 0 }} b={P} s={s} cls="tone-a" width={4} />
            <circle cx={s.x(1)} cy={s.y(0)} r={3.5} fill="currentColor" opacity={0.6} />
            <circle cx={s.x(c)} cy={s.y(s0)} r={7} fill="var(--link)" />
            <Label p={P} s={s} dx={c >= 0 ? 14 : -14} dy={s0 >= 0 ? -10 : 18} anchor={c >= 0 ? "start" : "end"}>
              P(θ)
            </Label>
          </>
        )}
      </Stage>
      <p className="mono-line">
        θ = {deg}° = {rad} rad
      </p>
      <p className="mono-line">
        <span className="tone-b">cos θ = {clean(c).toFixed(4)}</span> · <span className="tone-a">sin θ = {clean(s0).toFixed(4)}</span> · tan θ = {Math.abs(c) < 1e-9 ? "undefined" : clean(s0 / c).toFixed(4)}
      </p>
      <p className="mono-line">
        cos²θ + sin²θ = <span className="hot">{(c * c + s0 * s0).toFixed(4)}</span>
      </p>
      <Readout>
        {Math.abs(deg) >= 360
          ? `More than a full turn: P is at the same place as for ${reduced}°, so the sine and cosine repeat.`
          : deg < 0
            ? `A negative angle turns clockwise. P is in the ${quarter}; compare with ${-deg}°: the cosine is the same and the sine has changed sign.`
            : `P is in the ${quarter}. The small spiral shows the turn, ${Math.abs(t).toFixed(3)} radians, which is also the length of arc from (1, 0) to P. The horizontal leg is cos θ and the vertical leg is sin θ, signs included.`}
      </Readout>
    </Viz>
  );
}
