"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "sq" | "sin" | "cos" | "abs" | "exp";
const FN: Record<Key, { name: string; f: (x: number) => number; d: (x: number) => number; dname: string; a: number; b: number; ymin: number; ymax: number; dmin: number; dmax: number; corner?: number }> = {
  cubic: { name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, d: (x) => 3 * x * x - 3, dname: "3x² − 3", a: -2.2, b: 2.2, ymin: -4, ymax: 4, dmin: -4, dmax: 12 },
  sq: { name: "x² − 2x", f: (x) => x * x - 2 * x, d: (x) => 2 * x - 2, dname: "2x − 2", a: -1.5, b: 3.5, ymin: -2, ymax: 6, dmin: -6, dmax: 6 },
  sin: { name: "sin x", f: Math.sin, d: Math.cos, dname: "cos x", a: -Math.PI, b: Math.PI, ymin: -1.5, ymax: 1.5, dmin: -1.5, dmax: 1.5 },
  cos: { name: "cos x", f: Math.cos, d: (x) => -Math.sin(x), dname: "−sin x", a: -Math.PI, b: Math.PI, ymin: -1.5, ymax: 1.5, dmin: -1.5, dmax: 1.5 },
  abs: { name: "|x|", f: Math.abs, d: (x) => (x === 0 ? NaN : Math.sign(x)), dname: "−1 for x < 0, 1 for x > 0", a: -2, b: 2, ymin: -0.5, ymax: 2.5, dmin: -2, dmax: 2, corner: 0 },
  exp: { name: "eˣ", f: Math.exp, d: Math.exp, dname: "eˣ", a: -2, b: 1.6, ymin: -0.5, ymax: 5, dmin: -0.5, dmax: 5 },
};
const STEPS = 40;

/** Slide a point along the graph of f; the slope of the tangent there is plotted as the height of f′. */
export function DerivativeGraph({ fn }: Record<string, string>) {
  const [key, setKey] = useState<Key>((fn as Key) in FN ? (fn as Key) : "cubic");
  const [i, setI] = useState(10);
  const F = FN[key];
  const x0 = F.a + ((F.b - F.a) * i) / STEPS;
  const atCorner = F.corner !== undefined && Math.abs(x0 - F.corner) < 1e-9;
  const m = F.d(x0);
  const y0 = F.f(x0);
  const half = (F.b - F.a) / 6;
  return (
    <Viz label="the graph of the derivative">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setI(10); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={i} min={0} max={STEPS} onChange={setI} format={(n) => fmt(F.a + ((F.b - F.a) * n) / STEPS, 2)} />
      </Controls>
      <p className="mono-line">
        f({fmt(x0, 3)}) = {fmt(y0, 4)} · <span className="hot">slope f′({fmt(x0, 3)}) = {atCorner ? "undefined" : fmt(m, 4)}</span>
      </p>
      <Plot xmin={F.a} xmax={F.b} ymin={F.ymin} ymax={F.ymax} width={460} height={230} label={`Graph of f(x) = ${F.name} with its tangent line at x = ${fmt(x0, 3)}.`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.a, F.b, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            {!atCorner ? <line x1={s.x(x0 - half)} y1={s.y(y0 - m * half)} x2={s.x(x0 + half)} y2={s.y(y0 + m * half)} stroke="var(--link)" strokeWidth={2} /> : null}
            <circle cx={s.x(x0)} cy={s.y(y0)} r={4.5} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Plot xmin={F.a} xmax={F.b} ymin={F.dmin} ymax={F.dmax} width={460} height={190} label={`Graph of the derivative f′(x) = ${F.dname}, drawn up to x = ${fmt(x0, 3)}.`}>
        {(s) => (
          <>
            <path d={curve(F.d, F.a, F.b, s, 400, 1e4, 1.5)} fill="none" stroke="currentColor" strokeWidth={1.2} opacity={0.2} />
            <path d={curve(F.d, F.a, x0, s, 400, 1e4, 1.5)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            {!atCorner ? <circle cx={s.x(x0)} cy={s.y(m)} r={4.5} fill="var(--link)" /> : null}
          </>
        )}
      </Plot>
      <Readout>
        {atCorner
          ? "At the corner there is no tangent line, so f′ has a gap: the lower graph jumps from −1 to 1."
          : Math.abs(m) < 1e-6
            ? "The tangent is horizontal, so f′ is zero here: the lower graph crosses the axis."
            : m > 0
              ? `f is increasing here, so its slope ${fmt(m, 3)} is positive and the lower graph is above the axis. In full, f′(x) = ${F.dname}.`
              : `f is decreasing here, so its slope ${fmt(m, 3)} is negative and the lower graph is below the axis. In full, f′(x) = ${F.dname}.`}
      </Readout>
    </Viz>
  );
}
