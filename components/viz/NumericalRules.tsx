"use client";

import { useState, type ReactNode } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type FKey = "gauss" | "recip" | "sine" | "root";
type Rule = "M" | "T" | "S";
type Fn = { name: string; f: (x: number) => number; a: number; b: number; exact: number; ymax: number };
const FNS: Record<FKey, Fn> = {
  gauss: { name: "e^(−x²) on [0, 2]", f: (x) => Math.exp(-x * x), a: 0, b: 2, exact: 0.8820813907624215, ymax: 1.1 },
  recip: { name: "1/x on [1, 3]", f: (x) => 1 / x, a: 1, b: 3, exact: Math.log(3), ymax: 1.1 },
  sine: { name: "sin x on [0, π]", f: Math.sin, a: 0, b: Math.PI, exact: 2, ymax: 1.15 },
  root: { name: "√(1 + x²) on [1, 4]", f: (x) => Math.sqrt(1 + x * x), a: 1, b: 4, exact: 0.5 * (4 * Math.sqrt(17) + Math.asinh(4) - Math.SQRT2 - Math.asinh(1)), ymax: 4.4 },
};
const RULES: Record<Rule, string> = { M: "midpoint", T: "trapezoidal", S: "Simpson" };

function estimate(f: (x: number) => number, a: number, b: number, n: number, rule: Rule) {
  const h = (b - a) / n;
  let s = 0;
  if (rule === "M") { for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; }
  if (rule === "T") { s = (f(a) + f(b)) / 2; for (let i = 1; i < n; i++) s += f(a + i * h); return s * h; }
  s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}

/** The midpoint, trapezoidal and Simpson rules drawn as rectangles, trapezoids and parabolic arcs, with the error and its scaled size. */
export function NumericalRules() {
  const [fk, setFk] = useState<FKey>("gauss");
  const [rule, setRule] = useState<Rule>("T");
  const [n, setN] = useState(4);
  const F = FNS[fk];
  const nn = rule === "S" && n % 2 ? n + 1 : n;
  const h = (F.b - F.a) / nn;
  const est = estimate(F.f, F.a, F.b, nn, rule);
  const err = F.exact - est;
  const p = rule === "S" ? 4 : 2;
  return (
    <Viz label="numerical integration rules">
      <Controls>
        <Choice label="Integral" value={fk} onChange={setFk} options={(Object.keys(FNS) as FKey[]).map((k) => ({ value: k, label: FNS[k].name }))} />
        <Choice label="Rule" value={rule} onChange={setRule} options={(Object.keys(RULES) as Rule[]).map((k) => ({ value: k, label: RULES[k] }))} />
        <Stepper label="n" value={n} min={1} max={32} onChange={setN} />
      </Controls>
      <p className="mono-line">
        {RULES[rule]} estimate with n = {nn}: {fmt(est, 8)} · exact {fmt(F.exact, 8)} · <span className="hot">error {err.toExponential(3)}</span> · error × n{p === 2 ? "²" : "⁴"} = {fmt(err * nn ** p, 5)}
      </p>
      <Plot xmin={F.a - (F.b - F.a) * 0.03} xmax={F.b + (F.b - F.a) * 0.03} ymin={-0.05 * F.ymax} ymax={F.ymax} width={520} height={280} label={`The graph of ${F.name} with the ${nn} pieces used by the ${RULES[rule]} rule.`}>
        {(s) => {
          const shapes: ReactNode[] = [];
          if (rule === "M") {
            for (let i = 0; i < nn; i++) {
              const x0 = F.a + i * h, y = F.f(x0 + h / 2);
              shapes.push(<rect key={i} x={s.x(x0)} y={s.y(Math.max(0, y))} width={s.x(x0 + h) - s.x(x0)} height={Math.abs(s.y(0) - s.y(y))} fill="var(--link)" opacity={0.25} stroke="var(--link)" />);
            }
          } else if (rule === "T") {
            for (let i = 0; i < nn; i++) {
              const x0 = F.a + i * h, x1 = x0 + h;
              shapes.push(<polygon key={i} points={`${s.x(x0)},${s.y(0)} ${s.x(x0)},${s.y(F.f(x0))} ${s.x(x1)},${s.y(F.f(x1))} ${s.x(x1)},${s.y(0)}`} fill="var(--link)" opacity={0.25} stroke="var(--link)" />);
            }
          } else {
            for (let i = 0; i < nn; i += 2) {
              const x0 = F.a + i * h, x1 = x0 + h, x2 = x0 + 2 * h;
              const y0 = F.f(x0), y1 = F.f(x1), y2 = F.f(x2);
              const q = (x: number) => (y0 * (x - x1) * (x - x2)) / (2 * h * h) - (y1 * (x - x0) * (x - x2)) / (h * h) + (y2 * (x - x0) * (x - x1)) / (2 * h * h);
              const pts = [`${s.x(x0)},${s.y(0)}`];
              for (let j = 0; j <= 40; j++) { const x = x0 + (2 * h * j) / 40; pts.push(`${s.x(x)},${s.y(q(x))}`); }
              pts.push(`${s.x(x2)},${s.y(0)}`);
              shapes.push(<polygon key={i} points={pts.join(" ")} fill="var(--link)" opacity={0.25} stroke="var(--link)" />);
            }
          }
          return (
            <>
              {shapes}
              <path d={curve(F.f, F.a, F.b, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`${rule === "S" && n % 2 ? "Simpson's rule needs an even number of subintervals, so n has been raised to " + nn + ". " : ""}The midpoint rule uses rectangles at the midpoints, the trapezoidal rule joins neighbouring points by straight lines, and Simpson's rule fits a parabola through each consecutive triple. Double n and watch the error: for the midpoint and trapezoidal rules it falls by a factor of about 4, for Simpson's rule by about 16. That is why error × n² (or × n⁴) settles to a constant. Notice also that the midpoint and trapezoidal errors have opposite signs, with the midpoint error about half the size.`}
      </Readout>
    </Viz>
  );
}
