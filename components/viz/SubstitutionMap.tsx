"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cos" | "gauss" | "root" | "sin";
const EX: Record<
  Key,
  { left: string; right: string; g: (x: number) => number; dg: (x: number) => number; f: (u: number) => number; a: number; b: number; xy: [number, number]; uw: [number, number, number, number] }
> = {
  cos: { left: "∫₀¹ cos(x²) · 2x dx", right: "∫₀¹ cos u du", g: (x) => x * x, dg: (x) => 2 * x, f: Math.cos, a: 0, b: 1, xy: [-0.2, 1.4], uw: [-0.1, 1.1, -0.2, 1.2] },
  gauss: { left: "∫₀² e^(−x²) · 2x dx", right: "∫₀⁴ e^(−u) du", g: (x) => x * x, dg: (x) => 2 * x, f: (u) => Math.exp(-u), a: 0, b: 2, xy: [-0.1, 1], uw: [-0.2, 4.2, -0.1, 1.1] },
  root: { left: "∫₀¹ √(3x + 1) · 3 dx", right: "∫₁⁴ √u du", g: (x) => 3 * x + 1, dg: () => 3, f: (u) => Math.sqrt(u), a: 0, b: 1, xy: [-0.3, 6.5], uw: [0, 4.3, -0.2, 2.3] },
  sin: { left: "∫₀^π sin²x · cos x dx", right: "∫₀⁰ u² du", g: Math.sin, dg: Math.cos, f: (u) => u * u, a: 0, b: Math.PI, xy: [-0.5, 0.5], uw: [-0.2, 1.2, -0.1, 1.1] },
};
const N = 10;

/** Substitution as a change of scale: each strip in x is carried by u = g(x) to a strip in u of the same area. */
export function SubstitutionMap() {
  const [key, setKey] = useState<Key>("cos");
  const [i, setI] = useState(5);
  const E = EX[key];
  const h = (x: number) => E.f(E.g(x)) * E.dg(x);
  const dx = (E.b - E.a) / N;
  const x0 = E.a + i * dx;
  const x1 = x0 + dx;
  const u0 = E.g(x0);
  const u1 = E.g(x1);
  const integ = (fn: (t: number) => number, p: number, q: number) => {
    const M = 400;
    const d = (q - p) / M;
    let s = 0;
    for (let k = 0; k < M; k++) s += fn(p + (k + 0.5) * d) * d;
    return s;
  };
  const stripX = integ(h, x0, x1);
  const stripU = integ(E.f, u0, u1);
  const total = integ(h, E.a, E.b);
  const region = (fn: (t: number) => number, p: number, q: number, s: { x: (v: number) => number; y: (v: number) => number }) => {
    const K = 120;
    let d = `M${s.x(p)},${s.y(0)}`;
    for (let k = 0; k <= K; k++) {
      const t = p + ((q - p) * k) / K;
      d += ` L${s.x(t)},${s.y(fn(t))}`;
    }
    return d + ` L${s.x(q)},${s.y(0)} Z`;
  };
  const [ua, ub, uy0, uy1] = E.uw;
  return (
    <Viz label="substitution as a change of variable">
      <Controls>
        <Choice label="Integral" value={key} onChange={(k) => { setKey(k); setI(5); }} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: `${EX[k].left} = ${EX[k].right}` }))} />
        <Stepper label="strip" value={i} min={0} max={N - 1} onChange={setI} format={(n) => String(n + 1)} />
      </Controls>
      <p className="mono-line">
        strip in x: [{fmt(x0, 3)}, {fmt(x1, 3)}], area {fmt(stripX, 5)} · <span className="hot">strip in u: [{fmt(u0, 3)}, {fmt(u1, 3)}], area {fmt(stripU, 5)}</span>
      </p>
      <Plot xmin={E.a - 0.05 * (E.b - E.a)} xmax={E.b + 0.05 * (E.b - E.a)} ymin={E.xy[0]} ymax={E.xy[1]} width={480} height={200} label={`The integrand ${E.left} in x, with strip ${i + 1} highlighted.`}>
        {(s) => (
          <>
            <path d={region(h, E.a, E.b, s)} fill="var(--link)" opacity={0.2} />
            <path d={region(h, x0, x1, s)} fill="var(--error)" opacity={0.5} />
            <path d={curve(h, E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Plot xmin={ua} xmax={ub} ymin={uy0} ymax={uy1} width={480} height={200} label={`The integrand f(u) in u, with the image of strip ${i + 1} highlighted.`}>
        {(s) => (
          <>
            <path d={region(E.f, Math.min(E.g(E.a), E.g(E.b)), Math.max(E.g(E.a), E.g(E.b)), s)} fill="var(--link)" opacity={0.2} />
            <path d={region(E.f, Math.min(u0, u1), Math.max(u0, u1), s)} fill="var(--error)" opacity={0.5} />
            <path d={curve(E.f, ua, ub, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        {`Top, in x: the total signed area is ${fmt(total, 5)}. Bottom, in u = g(x): the strip of width ${fmt(dx, 3)} is carried to a strip of width ${fmt(u1 - u0, 4)}, about g′(x)·dx. It is wider or narrower, but f is evaluated at the same points, so the signed areas agree. `}
        {u1 < u0 ? "Here g is decreasing, so the u-strip is traversed backwards and its area counts with the opposite sign: the strips on the way back cancel the ones on the way out." : ""}
      </Readout>
    </Viz>
  );
}
