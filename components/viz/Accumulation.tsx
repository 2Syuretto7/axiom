"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cos" | "line" | "bump" | "step";
const FN: Record<Key, { name: string; f: (t: number) => number; a: number; b: number; fy: [number, number]; Fy: [number, number] }> = {
  cos: { name: "cos t", f: Math.cos, a: 0, b: 2 * Math.PI, fy: [-1.3, 1.3], Fy: [-1.3, 1.3] },
  line: { name: "t − 2", f: (t) => t - 2, a: 0, b: 5, fy: [-2.5, 3.5], Fy: [-2.5, 3] },
  bump: { name: "4t e^(−t)", f: (t) => 4 * t * Math.exp(-t), a: 0, b: 6, fy: [-0.3, 1.8], Fy: [-0.3, 4.2] },
  step: { name: "1 on [0, 2), −1 after", f: (t) => (t < 2 ? 1 : -1), a: 0, b: 5, fy: [-1.5, 1.5], Fy: [-1.5, 2.5] },
};
const N = 40;
const HS = [1, 0.5, 0.1, 0.01];

/** The area function F(x) = ∫ₐˣ f(t) dt: watch it accumulate, and see that its slope at x is f(x). */
export function Accumulation() {
  const [key, setKey] = useState<Key>("cos");
  const [xi, setXi] = useState(10);
  const [hi, setHi] = useState(0);
  const F = FN[key];
  const at = (i: number) => F.a + ((F.b - F.a) * i) / N;
  const x = at(xi);
  const h = HS[hi];
  const area = (u: number) => {
    const M = 600;
    const d = (u - F.a) / M;
    let s = 0;
    for (let k = 0; k < M; k++) s += F.f(F.a + (k + 0.5) * d) * d;
    return s;
  };
  const Fx = area(x);
  const quotient = (area(x + h) - Fx) / h;
  const region = (s: { x: (v: number) => number; y: (v: number) => number }, lo: number, hi2: number) => {
    const K = 160;
    let d = `M${s.x(lo)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const t = lo + ((hi2 - lo) * k) / K;
      d += ` L${s.x(t)},${s.y(F.f(t))}`;
    }
    return d + ` L${s.x(hi2)},${s.y(0)} Z`;
  };
  return (
    <Viz label="the area function and its derivative">
      <Controls>
        <Choice label="Integrand" value={key} onChange={(k) => { setKey(k); setXi(10); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(t) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={xi} min={0} max={N - 4} onChange={setXi} format={(i) => fmt(at(i), 3)} />
        <Stepper label="h" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(i) => String(HS[i])} />
      </Controls>
      <p className="mono-line">
        F(x) = {fmt(Fx, 4)} · [F(x + h) − F(x)] / h = {fmt(quotient, 4)} · <span className="hot">f(x) = {fmt(F.f(x), 4)}</span>
      </p>
      <Plot xmin={F.a} xmax={F.b} ymin={F.fy[0]} ymax={F.fy[1]} width={480} height={200} label={`Graph of f(t) = ${F.name}, shaded from ${F.a} to x = ${fmt(x, 3)}, with a thin strip of width h.`}>
        {(s) => (
          <>
            <path d={region(s, F.a, x)} fill="var(--link)" opacity={0.3} />
            <path d={region(s, x, Math.min(F.b, x + h))} fill="var(--error)" opacity={0.45} />
            <path d={curve(F.f, F.a, F.b, s, 400, 1e4, 1)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Plot xmin={F.a} xmax={F.b} ymin={F.Fy[0]} ymax={F.Fy[1]} width={480} height={200} label={`Graph of the area function F, with the point (${fmt(x, 3)}, ${fmt(Fx, 3)}) and its tangent of slope ${fmt(F.f(x), 3)}.`}>
        {(s) => (
          <>
            <path d={curve(area, F.a, F.b, s, 120)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
            <line x1={s.x(x - 1)} y1={s.y(Fx - F.f(x))} x2={s.x(x + 1)} y2={s.y(Fx + F.f(x))} stroke="var(--error)" strokeWidth={1.6} />
            <circle cx={s.x(x)} cy={s.y(Fx)} r={4.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Top: the blue area is F(x); the red strip, of width h, is F(x + h) − F(x). It is nearly a rectangle of height f(x), so dividing by h gives nearly f(x). Bottom: the graph of F, whose tangent at x has slope f(x). `}
        {key === "step" ? "At t = 2 the integrand jumps; F has a corner there, and F′(2) does not exist. Part 1 needs f continuous." : F.f(x) > 0 ? "f(x) > 0 here, so F is rising." : F.f(x) < 0 ? "f(x) < 0 here: area below the axis is subtracted, and F is falling." : "f(x) = 0 here, so F is momentarily level."}
      </Readout>
    </Viz>
  );
}
