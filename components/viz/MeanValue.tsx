"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "sqrt" | "sin" | "abs";
const FN: Record<Key, { name: string; f: (x: number) => number; d: (x: number) => number; lo: number; hi: number; ymin: number; ymax: number; smooth: boolean }> = {
  cubic: { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, d: (x) => 3 * x * x - 3, lo: -2.2, hi: 2.4, ymin: -3, ymax: 6, smooth: true },
  sqrt: { name: "√x", f: (x) => Math.sqrt(Math.max(0, x)), d: (x) => 1 / (2 * Math.sqrt(x)), lo: 0, hi: 9, ymin: -0.5, ymax: 3.5, smooth: true },
  sin: { name: "sin x", f: Math.sin, d: Math.cos, lo: 0, hi: 2 * Math.PI, ymin: -1.5, ymax: 1.5, smooth: true },
  abs: { name: "|x − 1|", f: (x) => Math.abs(x - 1), d: (x) => Math.sign(x - 1), lo: -1, hi: 3, ymin: -0.5, ymax: 2.5, smooth: false },
};
const N = 24;

/** The secant from a to b, and every point c in between where the tangent is parallel to it. */
export function MeanValue() {
  const [key, setKey] = useState<Key>("cubic");
  const [ai, setAi] = useState(2);
  const [bi, setBi] = useState(23);
  const F = FN[key];
  const at = (n: number) => F.lo + ((F.hi - F.lo) * n) / N;
  const a = at(ai);
  const b = at(bi);
  const m = (F.f(b) - F.f(a)) / (b - a);
  // Find every c in (a, b) with f′(c) = m, by sign changes of f′ − m on a fine grid.
  const cs: number[] = [];
  const g = (x: number) => F.d(x) - m;
  const K = 2000;
  for (let k = 1; k < K - 1; k++) {
    const x1 = a + ((b - a) * k) / K;
    const x2 = a + ((b - a) * (k + 1)) / K;
    const g1 = g(x1);
    const g2 = g(x2);
    if (!F.smooth && Math.abs(F.d(x1) - F.d(x2)) > 1) continue;
    if (g1 === 0 || g1 * g2 < 0) {
      let l = x1;
      let r = x2;
      for (let it = 0; it < 50; it++) {
        const mid = (l + r) / 2;
        if (g(l) * g(mid) <= 0) r = mid;
        else l = mid;
      }
      cs.push((l + r) / 2);
    }
  }
  const half = (F.hi - F.lo) / 7;
  return (
    <Viz label="the mean value theorem">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setAi(2); setBi(23); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={ai} min={0} max={bi - 1} onChange={setAi} format={(n) => fmt(at(n), 3)} />
        <Stepper label="b" value={bi} min={ai + 1} max={N} onChange={setBi} format={(n) => fmt(at(n), 3)} />
      </Controls>
      <p className="mono-line">
        secant slope = {fmt(m, 4)} · <span className="hot">{cs.length ? `c = ${cs.map((c) => fmt(c, 4)).join(", ")}` : "no c works"}</span>
      </p>
      <Plot xmin={F.lo} xmax={F.hi} ymin={F.ymin} ymax={F.ymax} width={460} height={300} label={`Graph of ${F.name}, the secant from ${fmt(a, 3)} to ${fmt(b, 3)}, and the parallel tangents.`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.lo, F.hi, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <line x1={s.x(a)} y1={s.y(F.f(a))} x2={s.x(b)} y2={s.y(F.f(b))} stroke="var(--link)" strokeWidth={1.8} />
            {cs.map((c, k) => (
              <g key={k}>
                <line x1={s.x(c - half)} y1={s.y(F.f(c) - m * half)} x2={s.x(c + half)} y2={s.y(F.f(c) + m * half)} stroke="var(--success)" strokeWidth={1.8} />
                <circle cx={s.x(c)} cy={s.y(F.f(c))} r={4.5} fill="var(--success)" />
              </g>
            ))}
            <circle cx={s.x(a)} cy={s.y(F.f(a))} r={4} fill="var(--link)" />
            <circle cx={s.x(b)} cy={s.y(F.f(b))} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {cs.length
          ? `At ${cs.length === 1 ? "this point" : "each of these points"} the tangent (green) is parallel to the secant (blue). The theorem promises at least one; there may be several.`
          : `No tangent is parallel to the secant. The theorem does not apply: |x − 1| has a corner at 1, inside the interval, so it is not differentiable there.`}
      </Readout>
    </Viz>
  );
}
