"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "gauss" | "sinc" | "fresnel" | "li";
type Ex = { name: string; F: string; f: (t: number) => number; a: number; xmax: number; ymin: number; ymax: number; note: string };
const EX: Record<Key, Ex> = {
  gauss: { name: "e^(−t²)", F: "∫₀ˣ e^(−t²) dt", f: (t) => Math.exp(-t * t), a: 0, xmax: 3, ymin: -0.1, ymax: 1.1, note: "F rises steeply at first and then levels off towards √π/2 ≈ 0.8862. Up to a factor 2/√π this is the error function of probability." },
  sinc: { name: "sin t / t", F: "Si(x) = ∫₀ˣ (sin t / t) dt", f: (t) => (Math.abs(t) < 1e-9 ? 1 : Math.sin(t) / t), a: 0, xmax: 15, ymin: -0.4, ymax: 2, note: "F climbs while sin t / t is positive and falls while it is negative, so it has local maxima at π, 3π, 5π, … and settles towards π/2 ≈ 1.5708." },
  fresnel: { name: "sin(t²)", F: "∫₀ˣ sin(t²) dt", f: (t) => Math.sin(t * t), a: 0, xmax: 5, ymin: -1.1, ymax: 1.1, note: "The integrand oscillates faster and faster, so F wobbles less and less and settles towards √(π/8) ≈ 0.6267. This is a Fresnel integral, from the optics of diffraction." },
  li: { name: "1 / ln t", F: "∫₂ˣ dt / ln t", f: (t) => 1 / Math.log(t), a: 2, xmax: 60, ymin: -1, ymax: 21, note: "F grows a little more slowly than x. The number of primes up to x is close to F(x): for x = 60 there are 17 primes, and F(60) ≈ 19.9; the ratio of the two tends to 1 as x grows, which is the prime number theorem." },
};

const STEPS = 30;

/** A function defined by an integral: F(x) is the signed area under f from a to x, computed numerically, for integrands with no elementary antiderivative. */
export function IntegralFunction() {
  const [key, setKey] = useState<Key>("gauss");
  const [k, setK] = useState(12);
  const E = EX[key];
  const X = E.a + ((E.xmax - E.a) * k) / STEPS;
  const n = 600;
  const h = (E.xmax - E.a) / n;
  const Fv: number[] = [0];
  for (let i = 0; i < n; i++) {
    const t0 = E.a + i * h;
    Fv.push(Fv[i] + (h / 6) * (E.f(t0) + 4 * E.f(t0 + h / 2) + E.f(t0 + h)));
  }
  const F = (x: number) => {
    const j = Math.min(n - 1, Math.max(0, Math.floor((x - E.a) / h)));
    const r = (x - E.a - j * h) / h;
    return Fv[j] + r * (Fv[j + 1] - Fv[j]);
  };
  const FX = F(X);
  return (
    <Viz label="a function defined by an integral">
      <Controls>
        <Choice label="Integrand" value={key} onChange={(v) => { setKey(v); setK(12); }} options={(Object.keys(EX) as Key[]).map((v) => ({ value: v, label: EX[v].name }))} />
        <Stepper label="x" value={k} min={0} max={STEPS} onChange={setK} format={(i) => fmt(E.a + ((E.xmax - E.a) * i) / STEPS, 3)} />
      </Controls>
      <p className="mono-line">
        <span style={{ color: "var(--link)" }}>shaded area</span> = <span className="hot">{E.F} = {fmt(FX, 4)}</span> at x = {fmt(X, 3)}
      </p>
      <Plot xmin={E.a - (E.xmax - E.a) * 0.03} xmax={E.xmax} ymin={E.ymin} ymax={E.ymax} width={520} height={280} label={`The integrand ${E.name} (thin curve), the shaded signed area from ${E.a} to ${fmt(X, 2)}, and the function F (thick curve) traced so far.`}>
        {(s) => {
          const pts: string[] = [`${s.x(E.a)},${s.y(0)}`];
          for (let i = 0; i <= 300; i++) { const t = E.a + ((X - E.a) * i) / 300; pts.push(`${s.x(t)},${s.y(E.f(t))}`); }
          pts.push(`${s.x(X)},${s.y(0)}`);
          return (
            <>
              <polygon points={pts.join(" ")} fill="var(--link)" opacity={0.25} />
              <path d={curve(E.f, E.a + 1e-6, E.xmax, s, 600)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.7} />
              <path d={curve(F, E.a, X, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2.6} />
              <circle cx={s.x(X)} cy={s.y(FX)} r={4.5} fill="var(--success)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`The thin curve is the integrand; the thick green curve is F, the area function, traced from ${E.a} to x. No formula built from powers, roots, exponentials, logarithms and trigonometric functions gives F, yet F is a perfectly good function: continuous, differentiable with F′ = f by the fundamental theorem, and computable to any accuracy. ${E.note}`}
      </Readout>
    </Viz>
  );
}
