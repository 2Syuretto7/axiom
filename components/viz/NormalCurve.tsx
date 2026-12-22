"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { Phi, phi } from "./prob";

/** Blitzstein and Hwang, section 5.4: every normal curve is the standard one, moved and stretched, so probabilities depend only on z-scores. */
export function NormalCurve() {
  const [m2, setM] = useState(0);
  const [s4, setS] = useState(4);
  const [a2, setA] = useState(-2);
  const [b2, setB] = useState(2);
  const m = m2 / 2;
  const sd = s4 / 4;
  const a = Math.min(a2, b2) / 2;
  const b = Math.max(a2, b2) / 2;
  const za = (a - m) / sd;
  const zb = (b - m) / sd;
  const f = (x: number) => phi((x - m) / sd) / sd;
  const p = Phi(zb) - Phi(za);
  return (
    <Viz label="the normal distribution">
      <Controls>
        <Stepper label="mean" value={m2} min={-6} max={6} onChange={setM} format={(v) => (v / 2).toFixed(1)} />
        <Stepper label="standard deviation" value={s4} min={2} max={12} onChange={setS} format={(v) => (v / 4).toFixed(2)} />
      </Controls>
      <Controls>
        <Stepper label="from a" value={a2} min={-14} max={14} onChange={setA} format={(v) => (v / 2).toFixed(1)} />
        <Stepper label="to b" value={b2} min={-14} max={14} onChange={setB} format={(v) => (v / 2).toFixed(1)} />
      </Controls>
      <Chart x={[-7, 7]} y={[0, 0.85]} label="Normal density with the area from a to b shaded" height={230}>
        {(s) => (
          <>
            <path d={`M ${s.x(a)} ${s.y(0)} ${Array.from({ length: 81 }, (_, i) => a + ((b - a) * i) / 80).map((x) => `L ${s.x(x)} ${s.y(f(x))}`).join(" ")} L ${s.x(b)} ${s.y(0)} Z`} fill="var(--link)" opacity={0.3} />
            <path d={curve((x) => phi(x), -7, 7, s)} fill="none" stroke="currentColor" opacity={0.4} strokeDasharray="4 4" />
            <path d={curve(f, -7, 7, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {[-1, 1].map((k) => (
              <circle key={k} cx={s.x(m + k * sd)} cy={s.y(f(m + sd))} r={4} fill="var(--error)" />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        X ~ N({m.toFixed(1)}, {sd.toFixed(2)}²). In standard deviations from the mean, the ends are {za.toFixed(2)} and {zb.toFixed(2)}, so P({a.toFixed(1)} &lt; X &lt; {b.toFixed(1)}) = Φ({zb.toFixed(2)}) − Φ({za.toFixed(2)}) = {p.toFixed(4)}. The dashed curve is N(0, 1). The red dots, at μ ± σ, are where the curve stops bending down and starts bending up.
      </Readout>
    </Viz>
  );
}
