"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cube" | "sin" | "wig";
const FN: Record<Key, { name: string; g: (x: number) => number; f: (x: number) => number; a: number; b: number; ymin: number; ymax: number }> = {
  cube: { name: "g(x) = x³/3, f = x² on [0, 2]", g: (x) => x ** 3 / 3, f: (x) => x * x, a: 0, b: 2, ymin: -0.3, ymax: 4.3 },
  sin: { name: "g(x) = −cos x, f = sin x on [0, 3]", g: (x) => -Math.cos(x), f: Math.sin, a: 0, b: 3, ymin: -0.3, ymax: 1.3 },
  wig: { name: "g(x) = x² sin(1/x), f = g′ on [0, 0.5] (f discontinuous at 0)", g: (x) => (x === 0 ? 0 : x * x * Math.sin(1 / x)), f: (x) => (x === 0 ? 0 : 2 * x * Math.sin(1 / x) - Math.cos(1 / x)), a: 0, b: 0.5, ymin: -1.6, ymax: 1.9 },
};

/** Find x in (lo, hi) with f(x) = target by scanning for a sign change of f − target. */
function mvtPoint(f: (x: number) => number, lo: number, hi: number, target: number): number {
  const N = 400;
  let prev = f(lo + (hi - lo) / (2 * N)) - target;
  for (let k = 1; k < N; k++) {
    const x = lo + ((hi - lo) * (k + 0.5)) / N;
    const v = f(x) - target;
    if (v === 0 || v * prev < 0) {
      let l = x - (hi - lo) / N;
      let r = x;
      for (let i = 0; i < 60; i++) {
        const mid = (l + r) / 2;
        if ((f(l) - target) * (f(mid) - target) <= 0) r = mid;
        else l = mid;
      }
      return (l + r) / 2;
    }
    prev = v;
  }
  return (lo + hi) / 2;
}

/** The second fundamental theorem: on each piece the mean value theorem picks x_i with f(x_i)Δt = Δg, so this Riemann sum telescopes to g(b) − g(a). */
export function TelescopeMVT() {
  const [key, setKey] = useState<Key>("cube");
  const [n, setN] = useState(4);
  const F = FN[key];
  const t = Array.from({ length: n + 1 }, (_, i) => F.a + ((F.b - F.a) * i) / n);
  const bars = t.slice(1).map((ti, i) => {
    const t0 = t[i];
    const slope = (F.g(ti) - F.g(t0)) / (ti - t0);
    return { t0, t1: ti, x: mvtPoint(F.f, t0, ti, slope), h: slope };
  });
  const sum = bars.reduce((s, b) => s + b.h * (b.t1 - b.t0), 0);
  return (
    <Viz label="the second fundamental theorem">
      <Controls>
        <Choice label="Pair" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="pieces" value={n} min={1} max={12} onChange={setN} />
      </Controls>
      <Plot xmin={F.a - 0.05 * (F.b - F.a)} xmax={F.b + 0.05 * (F.b - F.a)} ymin={F.ymin} ymax={F.ymax} width={460} height={280} label={`f = g′ for ${F.name}, with a rectangle on each of ${n} pieces at the height f(xᵢ) given by the mean value theorem.`}>
        {(s) => (
          <>
            {bars.map((b) => (
              <g key={b.t0}>
                <rect x={s.x(b.t0)} y={s.y(Math.max(b.h, 0))} width={s.x(b.t1) - s.x(b.t0)} height={Math.abs(s.y(b.h) - s.y(0))} fill="var(--success)" opacity={0.3} stroke="var(--success)" strokeWidth={0.5} />
                <circle cx={s.x(b.x)} cy={s.y(b.h)} r={3} fill="var(--link)" />
              </g>
            ))}
            <path d={curve(F.f, F.a + 1e-4, F.b, s, 1500)} fill="none" stroke="currentColor" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        Σ f(xᵢ)(tᵢ − tᵢ₋₁) = {fmt(sum, 8)} · g(b) − g(a) = {fmt(F.g(F.b) - F.g(F.a), 8)}
      </p>
      <Readout>
        {`On each piece the mean value theorem gives a point xᵢ (blue dot) with f(xᵢ)(tᵢ − tᵢ₋₁) = g(tᵢ) − g(tᵢ₋₁). Adding, the sum telescopes to g(b) − g(a) exactly, for every partition. This Riemann sum lies between L(f, P) and U(f, P), so g(b) − g(a) lies between every lower and upper sum: it is the integral.${key === "wig" ? " Here f is not continuous at 0, so the first fundamental theorem does not apply, but the argument still works because f is integrable and is a derivative." : ""}`}
      </Readout>
    </Viz>
  );
}
