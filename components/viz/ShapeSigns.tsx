"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "quartic" | "quintic" | "expsin" | "cubic";
const FN: Record<Key, { name: string; f: (x: number) => number; lo: number; hi: number; ymin: number; ymax: number }> = {
  quartic: { name: "x⁴ − 4x³", f: (x) => x ** 4 - 4 * x ** 3, lo: -1.5, hi: 4.4, ymin: -32, ymax: 20 },
  quintic: { name: "x⁵ − 5x³", f: (x) => x ** 5 - 5 * x ** 3, lo: -2.4, hi: 2.4, ymin: -14, ymax: 14 },
  expsin: { name: "eˣ sin x", f: (x) => Math.exp(x) * Math.sin(x), lo: -Math.PI, hi: Math.PI, ymin: -1, ymax: 8 },
  cubic: { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, lo: -2.3, hi: 2.3, ymin: -4, ymax: 4 },
};
const N = 40;
const d1 = (f: (x: number) => number, x: number) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
const d2 = (f: (x: number) => number, x: number) => (f(x + 1e-4) - 2 * f(x) + f(x - 1e-4)) / 1e-8;
const sgn = (v: number) => (Math.abs(v) < 1e-6 ? "0" : v > 0 ? "+" : "−");

/** A graph coloured by concavity, with critical points and inflection points marked. */
export function ShapeSigns() {
  const [key, setKey] = useState<Key>("quartic");
  const [i, setI] = useState(10);
  const F = FN[key];
  const x = F.lo + ((F.hi - F.lo) * i) / N;
  const fp = d1(F.f, x);
  const fpp = d2(F.f, x);
  // Sample, locate sign changes of f′ and f″.
  const M = 800;
  const xs = Array.from({ length: M + 1 }, (_, k) => F.lo + ((F.hi - F.lo) * k) / M);
  const crit: number[] = [];
  const infl: number[] = [];
  for (let k = 0; k < M; k++) {
    const a = xs[k];
    const b = xs[k + 1];
    const pa = d1(F.f, a);
    const pb = d1(F.f, b);
    if (pa === 0 || pa * pb < 0 || Math.abs(pa) < 1e-9) crit.push((a + b) / 2);
    const qa = d2(F.f, a);
    const qb = d2(F.f, b);
    if (qa * qb < 0) infl.push((a + b) / 2);
  }
  // Also catch touching zeros of f′ (like x⁴ − 4x³ at 0), where f′ does not change sign.
  for (let k = 1; k < M; k++) {
    const p = Math.abs(d1(F.f, xs[k]));
    if (p < Math.abs(d1(F.f, xs[k - 1])) && p < Math.abs(d1(F.f, xs[k + 1])) && p < 0.02 && !crit.some((c) => Math.abs(c - xs[k]) < 0.02)) crit.push(xs[k]);
  }
  const shape = `${fp > 1e-6 ? "increasing" : fp < -1e-6 ? "decreasing" : "level"}, ${fpp > 1e-4 ? "concave up" : fpp < -1e-4 ? "concave down" : "changing concavity"}`;
  return (
    <Viz label="the shape of a graph from its derivatives">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setI(10); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={i} min={0} max={N} onChange={setI} format={(n) => fmt(F.lo + ((F.hi - F.lo) * n) / N, 2)} />
      </Controls>
      <p className="mono-line">
        f′({fmt(x, 2)}) = {fmt(fp, 3)} ({sgn(fp)}) · f″({fmt(x, 2)}) = {fmt(fpp, 3)} ({sgn(fpp)}) · <span className="hot">{shape}</span>
      </p>
      <Plot xmin={F.lo} xmax={F.hi} ymin={F.ymin} ymax={F.ymax} width={460} height={300} label={`Graph of ${F.name}, green where concave up and red where concave down, with critical and inflection points marked.`}>
        {(s) => {
          const segs: { d: string; up: boolean }[] = [];
          for (let k = 0; k < M; k++) {
            const up = d2(F.f, (xs[k] + xs[k + 1]) / 2) > 0;
            const piece = `M${s.x(xs[k]).toFixed(2)} ${s.y(F.f(xs[k])).toFixed(2)} L${s.x(xs[k + 1]).toFixed(2)} ${s.y(F.f(xs[k + 1])).toFixed(2)}`;
            const last = segs[segs.length - 1];
            if (last && last.up === up) last.d += ` L${s.x(xs[k + 1]).toFixed(2)} ${s.y(F.f(xs[k + 1])).toFixed(2)}`;
            else segs.push({ d: piece, up });
          }
          return (
            <>
              {segs.map((g, k) => (
                <path key={k} d={g.d} fill="none" stroke={g.up ? "var(--success)" : "var(--error)"} strokeWidth={2.6} />
              ))}
              {crit.map((c, k) => (
                <rect key={`c${k}`} x={s.x(c) - 5} y={s.y(F.f(c)) - 5} width={10} height={10} fill="var(--link)" />
              ))}
              {infl.map((c, k) => (
                <circle key={`i${k}`} cx={s.x(c)} cy={s.y(F.f(c))} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
              ))}
              <line x1={s.x(x - 0.5)} y1={s.y(F.f(x) - 0.5 * fp)} x2={s.x(x + 0.5)} y2={s.y(F.f(x) + 0.5 * fp)} stroke="currentColor" strokeWidth={1.4} />
              <circle cx={s.x(x)} cy={s.y(F.f(x))} r={4} fill="currentColor" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Green: f″ > 0, concave up. Red: f″ < 0, concave down. Squares: critical points (f′ = 0), at ${[...crit].sort((p, q) => p - q).map((c) => fmt(c, 2)).join(", ")}. Hollow circles: inflection points, at ${infl.map((c) => fmt(c, 2)).join(", ") || "none"}. A square where the colour also changes is a horizontal inflection, not an extremum.`}
      </Readout>
    </Viz>
  );
}
