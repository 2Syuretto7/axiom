"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "cubic" | "ellipse" | "sinx";
const PAIRS: Record<Key, { name: string; g: (t: number) => number; f: (t: number) => number; gp: (t: number) => number; fp: (t: number) => number; a: number; b: number }> = {
  cubic: { name: "g(t) = t², f(t) = t³ on [0.2, 1.4]", g: (t) => t * t, f: (t) => t ** 3, gp: (t) => 2 * t, fp: (t) => 3 * t * t, a: 0.2, b: 1.4 },
  ellipse: { name: "g(t) = 2cos t, f(t) = sin t on [0.3, 2.6]", g: (t) => 2 * Math.cos(t), f: Math.sin, gp: (t) => -2 * Math.sin(t), fp: Math.cos, a: 0.3, b: 2.6 },
  sinx: { name: "g(t) = t, f(t) = sin t on [0, 2.5] (the ordinary MVT)", g: (t) => t, f: Math.sin, gp: () => 1, fp: Math.cos, a: 0, b: 2.5 },
};
const N = 40;

/** Cauchy's mean value theorem: the curve (g(t), f(t)) has a tangent parallel to its chord. */
export function CauchyCurve() {
  const [key, setKey] = useState<Key>("cubic");
  const [k, setK] = useState(N / 2);
  const P = PAIRS[key];
  const t = P.a + ((P.b - P.a) * k) / N;
  const dG = P.g(P.b) - P.g(P.a);
  const dF = P.f(P.b) - P.f(P.a);
  // Cauchy's quantity: (f(b) − f(a)) g′(t) − (g(b) − g(a)) f′(t); it vanishes where the tangent is parallel to the chord.
  const h = (u: number) => dF * P.gp(u) - dG * P.fp(u);
  const roots: number[] = [];
  for (let j = 0; j < 400; j++) {
    const u0 = P.a + ((P.b - P.a) * j) / 400;
    const u1 = P.a + ((P.b - P.a) * (j + 1)) / 400;
    if (h(u0) === 0 || h(u0) * h(u1) < 0) roots.push((u0 + u1) / 2);
  }
  const ts = Array.from({ length: 200 }, (_, j) => P.a + ((P.b - P.a) * j) / 199);
  const xs = ts.map(P.g);
  const ys = ts.map(P.f);
  const pad = 0.3;
  const xmin = Math.min(...xs) - pad;
  const xmax = Math.max(...xs) + pad;
  const ymin = Math.min(...ys) - pad;
  const ymax = Math.max(...ys) + pad;
  const path = (s: { x: (v: number) => number; y: (v: number) => number }) => ts.map((u, j) => `${j ? "L" : "M"} ${s.x(P.g(u))} ${s.y(P.f(u))}`).join(" ");
  const gx = P.g(t);
  const fy = P.f(t);
  const L = 0.6;
  const norm = Math.hypot(P.gp(t), P.fp(t)) || 1;
  const near = roots.some((r) => Math.abs(r - t) < (P.b - P.a) / N);
  return (
    <Viz label="Cauchy's mean value theorem as a curve">
      <Controls>
        <Choice label="Pair" value={key} onChange={(q) => { setKey(q); setK(N / 2); }} options={(Object.keys(PAIRS) as Key[]).map((q) => ({ value: q, label: PAIRS[q].name }))} />
      </Controls>
      <Controls>
        <Stepper label="t" value={k} min={0} max={N} onChange={setK} format={(j) => fmt(P.a + ((P.b - P.a) * j) / N, 3)} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={460} height={300} label={`The curve (g(t), f(t)) for ${P.name}, its chord, and the tangent at t = ${fmt(t, 3)}.`}>
        {(s) => (
          <>
            <path d={path(s)} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(P.g(P.a))} y1={s.y(P.f(P.a))} x2={s.x(P.g(P.b))} y2={s.y(P.f(P.b))} stroke="var(--link)" strokeWidth={1.5} strokeDasharray="5 4" />
            <line x1={s.x(gx - (L * P.gp(t)) / norm)} y1={s.y(fy - (L * P.fp(t)) / norm)} x2={s.x(gx + (L * P.gp(t)) / norm)} y2={s.y(fy + (L * P.fp(t)) / norm)} stroke={near ? "var(--success)" : "currentColor"} strokeWidth={near ? 3 : 1.5} />
            <circle cx={s.x(gx)} cy={s.y(fy)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        [f(b) − f(a)]·g′(t) − [g(b) − g(a)]·f′(t) = {fmt(h(t), 4)} · zero at t ≈ {roots.map((r) => fmt(r, 3)).join(", ") || "none found"}
      </p>
      <Readout>
        {near
          ? "The tangent is parallel to the chord here: this t is a point promised by Cauchy's theorem, where (f(b) − f(a))g′(t) = (g(b) − g(a))f′(t)."
          : "Move t. Cauchy's theorem promises a t where the tangent to the curve (g(t), f(t)) is parallel to the chord joining its ends. Dividing, f′(t)/g′(t) = (f(b) − f(a))/(g(b) − g(a)) when nothing is zero."}
      </Readout>
    </Viz>
  );
}
