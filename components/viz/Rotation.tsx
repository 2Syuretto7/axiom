"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Circ, Handle, Seg, Stage, f, type Pt } from "./geo";

/** Rotate a point through any angle: (x, y) → (x cos θ − y sin θ, x sin θ + y cos θ). */
export function Rotation() {
  const [P, setP] = useState<Pt>({ x: 3, y: 1 });
  const [deg, setDeg] = useState(60);
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s0 = Math.sin(t);
  const Q: Pt = { x: P.x * c - P.y * s0, y: P.x * s0 + P.y * c };
  const r = Math.hypot(P.x, P.y);
  const n = (v: number) => (Math.abs(v) < 1e-9 ? "0" : v.toFixed(3).replace(/\.?0+$/, "").replace("-", "−"));
  const arcPath = (s: { x: (v: number) => number; y: (v: number) => number }) => {
    const phi = Math.atan2(P.y, P.x);
    const rr = Math.max(0.6, r * 0.35);
    const steps = 40;
    let d = "";
    for (let i = 0; i <= steps; i++) {
      const a = phi + (t * i) / steps;
      d += `${i ? "L" : "M"}${s.x(rr * Math.cos(a)).toFixed(2)} ${s.y(rr * Math.sin(a)).toFixed(2)} `;
    }
    return d;
  };
  return (
    <Viz>
      <Controls>
        <Stepper label="Turn θ" value={deg} min={-180} max={360} step={15} onChange={setDeg} format={(v) => `${v}°`} />
      </Controls>
      <Stage xmin={-5} xmax={5} ymin={-5} ymax={5} width={400} grid axes label={`P = (${f(P.x)}, ${f(P.y)}) rotated through ${deg}° about the origin lands at (${n(Q.x)}, ${n(Q.y)}).`}>
        {(s) => (
          <>
            {r > 0 ? <Circ c={{ x: 0, y: 0 }} r={r} s={s} cls="tone-e" width={1} dash="4 4" /> : null}
            <Seg a={{ x: 0, y: 0 }} b={P} s={s} cls="tone-d" width={1.5} />
            <Seg a={{ x: 0, y: 0 }} b={Q} s={s} cls="tone-a" width={1.5} />
            {r > 0 ? <path d={arcPath(s)} fill="none" stroke="var(--success)" strokeWidth={2} /> : null}
            <circle cx={s.x(Q.x)} cy={s.y(Q.y)} r={7} fill="var(--link)" />
            <text x={s.x(Q.x) + 10} y={s.y(Q.y) - 10} className="geo-label">
              P′
            </text>
            <Handle p={P} s={s} name="P" onMove={setP} step={0.5} snap={0.5} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        cos θ = {n(c)} · sin θ = {n(s0)}
      </p>
      <p className="mono-line">
        x′ = x cos θ − y sin θ = {f(P.x)}·{n(c)} − {f(P.y)}·{n(s0)} = <span className="hot">{n(Q.x)}</span>
      </p>
      <p className="mono-line">
        y′ = x sin θ + y cos θ = {f(P.x)}·{n(s0)} + {f(P.y)}·{n(c)} = <span className="hot">{n(Q.y)}</span>
      </p>
      <Readout>
        P′ is as far from the origin as P ({r.toFixed(3)}), turned {deg >= 0 ? "anticlockwise" : "clockwise"} through {Math.abs(deg)}°.
        {deg === 90 ? " At a quarter turn the formula is (x, y) → (−y, x), the rule from C0.3." : deg === 180 ? " At a half turn it is (x, y) → (−x, −y)." : ""}
      </Readout>
    </Viz>
  );
}
