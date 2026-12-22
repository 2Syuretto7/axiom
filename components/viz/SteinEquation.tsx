"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { binomialPmf, phi, Phi } from "./prob";

/** Ross and Peköz, lemma 2.19: a softened step h, the solution f of f' − x f = h − E h(Z), and the error of the normal approximation read off from f. */
export function SteinEquation() {
  const [z10, setZ] = useState(5);
  const [a10, setA] = useState(5);
  const [n, setN] = useState(4);
  const z = z10 / 10;
  const a = a10 / 10;
  const h = (x: number) => Math.min(1, Math.max(0, (z + a - x) / a));
  // E[h(Z); Z <= x] in closed form
  const part = (x: number) => {
    const e = Math.min(x, z + a);
    if (e <= z) return Phi(e);
    return Phi(z) + ((z + a) * (Phi(e) - Phi(z)) + phi(e) - phi(z)) / a;
  };
  const eh = part(99);
  const f = (x: number) => (x > z + a ? (eh * (1 - Phi(x))) / phi(x) : (part(x) - eh * Phi(x)) / phi(x));
  const df = (x: number) => x * f(x) + h(x) - eh;
  let ehW = 0;
  let stein = 0;
  for (let k = 0; k <= n; k++) {
    const w = (2 * k - n) / Math.sqrt(n);
    const p = binomialPmf(n, 0.5, k);
    ehW += p * h(w);
    stein += p * (df(w) - w * f(w));
  }
  return (
    <Viz label="Stein's equation">
      <Controls>
        <Stepper label="step at" value={z10} min={-20} max={20} step={5} format={(v) => (v / 10).toFixed(1)} onChange={setZ} />
        <Stepper label="width of the slope" value={a10} min={1} max={20} step={2} format={(v) => (v / 10).toFixed(1)} onChange={setA} />
        <Stepper label="tosses in the sum" value={n} min={1} max={64} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[-4, 4]} y={[-0.2, 1.2]} width={320} height={210} label="The softened step h and the values of the standardised sum">
            {(s) => (
              <>
                {Array.from({ length: n + 1 }, (_, k) => [(2 * k - n) / Math.sqrt(n), binomialPmf(n, 0.5, k)]).map(([w, p], k) => (Math.abs(w) < 4 ? <line key={k} x1={s.x(w)} x2={s.x(w)} y1={s.y(0)} y2={s.y((p * Math.sqrt(n)) / 2)} stroke="var(--success)" strokeWidth={3} opacity={0.6} /> : null))}
                <path d={curve(phi, -4, 4, s, 120)} fill="none" stroke="currentColor" opacity={0.5} />
                <path d={curve(h, -4, 4, s, 320)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
              </>
            )}
          </Chart>
        </div>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[-4, 4]} y={[-0.8, 0.8]} width={320} height={210} label="The solution f and its derivative">
            {(s) => (
              <>
                <path d={curve(f, -4, 4, s, 320)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
                <path d={curve(df, -4, 4, s, 320)} fill="none" stroke="var(--error)" strokeWidth={1.6} />
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        Left: the step h (blue), the bell, and the standardised number of heads (green). Right: the solution f (blue) and its derivative (red). E h(W) − E h(Z) = {(ehW - eh).toFixed(5)}, and E(f′(W) − W f(W)) = {stein.toFixed(5)}: the same number, but on the right side only W occurs.
      </Readout>
    </Viz>
  );
}
