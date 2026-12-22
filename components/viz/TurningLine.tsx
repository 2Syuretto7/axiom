"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type P = [number, number];
/** Each curve is y² = f(x) and the line y = p[1] + t(x − p[0]) turns about p. */
const CURVES: { label: string; f: (x: number) => number; p: P; others: (t: number) => P[]; text: string }[] = [
  { label: "circle", f: (x) => 1 - x * x, p: [-1, 0], others: (t) => [[(1 - t * t) / (1 + t * t), (2 * t) / (1 + t * t)]], text: "x = (1 − t²)/(1 + t²), y = 2t/(1 + t²)" },
  { label: "cusp y² = x³", f: (x) => x ** 3, p: [0, 0], others: (t) => [[t * t, t ** 3]], text: "x = t², y = t³" },
  { label: "node y² = x³ + x²", f: (x) => x ** 3 + x * x, p: [0, 0], others: (t) => [[t * t - 1, t ** 3 - t]], text: "x = t² − 1, y = t³ − t" },
  {
    label: "y² = x³ − x",
    f: (x) => x ** 3 - x,
    p: [0, 0],
    others: (t) => [1, -1].map((e): P => {
      const x = (t * t + e * Math.sqrt(t ** 4 + 4)) / 2;
      return [x, t * x];
    }),
    text: "x = (t² ± √(t⁴ + 4))/2, y = tx",
  },
];

/** A line turning about a point of a curve, with the other points it meets. */
export function TurningLine() {
  const [i, setI] = useState("0");
  const [t, setT] = useState(0.5);
  const c = CURVES[Number(i)];
  const pts = c.others(t);
  return (
    <Viz label="a line turning about a point of a curve">
      <Controls>
        <Choice label="curve" value={i} options={CURVES.map((x, k) => ({ value: String(k), label: x.label }))} onChange={setI} />
        <Stepper label="slope t" value={t} min={-3} max={3} step={0.25} onChange={setT} format={(v) => fmt(v, 2)} />
      </Controls>
      <Plot xmin={-2.5} xmax={3.5} ymin={-3} ymax={3} width={400} height={400} label="curve and line">
        {(s) => {
          const at = ([x, y]: P) => `${s.x(x).toFixed(1)},${s.y(y).toFixed(1)}`;
          const xs = Array.from({ length: 2401 }, (_, k) => -2.5 + k / 400).filter((x) => c.f(x) >= -1e-12);
          const runs: number[][] = [];
          xs.forEach((x, k) => (k && x - xs[k - 1] < 0.004 ? runs[runs.length - 1].push(x) : runs.push([x])));
          const y = (x: number) => Math.sqrt(Math.max(0, c.f(x)));
          return (
            <>
              {runs.flatMap((r, k) =>
                [1, -1].map((e) => (
                  <polyline key={`${k},${e}`} fill="none" stroke="currentColor" strokeWidth={1.8} points={r.filter((x) => y(x) < 3.1).map((x) => at([x, e * y(x)])).join(" ")} />
                )),
              )}
              <polyline fill="none" stroke="var(--link)" strokeWidth={1.6} points={[-2.5, 3.5].map((x) => at([x, c.p[1] + t * (x - c.p[0])])).join(" ")} />
              <circle cx={s.x(c.p[0])} cy={s.y(c.p[1])} r={5} fill="var(--error)" />
              {pts.map((q, k) => Math.abs(q[1]) <= 3 && q[0] <= 3.5 && <circle key={k} cx={s.x(q[0]).toFixed(1)} cy={s.y(q[1]).toFixed(1)} r={5} fill="var(--success)" />)}
            </>
          );
        }}
      </Plot>
      <Readout>
        t = {fmt(t, 2)}: {pts.length === 1 ? "one other point" : "two other points"} {pts.map((q) => `(${fmt(q[0], 3)}, ${fmt(q[1], 3)})`).join(" and ")}. {c.text}.{" "}
        {pts.length === 1 ? "Rational functions of t." : "The square root is not a rational function of t."}
      </Readout>
    </Viz>
  );
}
