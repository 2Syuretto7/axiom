"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type FnKey = "recip" | "arctan" | "exp";
type Rule = "left" | "mid" | "trap" | "simp";
const FNS: Record<FnKey, { name: string; f: (x: number) => number; a: number; b: number; exact: number; exactName: string; ymax: number }> = {
  recip: { name: "1/x on [1, 2]", f: (x) => 1 / x, a: 1, b: 2, exact: Math.LN2, exactName: "ln 2", ymax: 1.15 },
  arctan: { name: "1/(1 + x²) on [0, 1]", f: (x) => 1 / (1 + x * x), a: 0, b: 1, exact: Math.PI / 4, exactName: "π/4", ymax: 1.15 },
  exp: { name: "eˣ on [0, 1]", f: (x) => Math.exp(x), a: 0, b: 1, exact: Math.E - 1, exactName: "e − 1", ymax: 2.9 },
};
const RULES: Record<Rule, { name: string; order: number }> = {
  left: { name: "left endpoint", order: 1 },
  mid: { name: "midpoint", order: 2 },
  trap: { name: "trapezoidal", order: 2 },
  simp: { name: "Simpson", order: 4 },
};

function approx(f: (x: number) => number, a: number, b: number, n: number, rule: Rule): number {
  const h = (b - a) / n;
  let s = 0;
  for (let k = 0; k < n; k++) {
    const x0 = a + k * h;
    const x1 = x0 + h;
    const m = x0 + h / 2;
    if (rule === "left") s += f(x0) * h;
    else if (rule === "mid") s += f(m) * h;
    else if (rule === "trap") s += ((f(x0) + f(x1)) / 2) * h;
    else s += ((f(x0) + 4 * f(m) + f(x1)) / 6) * h;
  }
  return s;
}

/** Bartle and Sherbert section 7.4: the error of a quadrature rule with n pieces shrinks like 1/n, 1/n² or 1/n⁴; multiplying the error by n^p reveals the order p. */
export function QuadratureError() {
  const [fk, setFk] = useState<FnKey>("recip");
  const [rule, setRule] = useState<Rule>("trap");
  const [n, setN] = useState(4);
  const F = FNS[fk];
  const R = RULES[rule];
  const val = approx(F.f, F.a, F.b, n, rule);
  const err = val - F.exact;
  const h = (F.b - F.a) / n;
  const rows = [1, 2, 4, 8, 16].map((m) => {
    const e = approx(F.f, F.a, F.b, m, rule) - F.exact;
    return { m, e, scaled: e * m ** R.order };
  });
  return (
    <Viz label="numerical integration and its error">
      <Controls>
        <Choice label="Integral" value={fk} onChange={setFk} options={(Object.keys(FNS) as FnKey[]).map((k) => ({ value: k, label: FNS[k].name }))} />
        <Choice label="Rule" value={rule} onChange={setRule} options={(Object.keys(RULES) as Rule[]).map((k) => ({ value: k, label: RULES[k].name }))} />
        <Stepper label="n" value={n} min={1} max={16} onChange={setN} />
      </Controls>
      <p className="mono-line">
        approximation = {fmt(val, 8)} · {F.exactName} = {fmt(F.exact, 8)} · <span className="hot">error = {err.toExponential(3)}</span>
      </p>
      <Plot xmin={F.a - 0.05} xmax={F.b + 0.05} ymin={-0.05} ymax={F.ymax} width={520} height={260} label={`The ${R.name} rule with ${n} pieces for ${F.name}.`}>
        {(s) => (
          <>
            {Array.from({ length: n }, (_, k) => {
              const x0 = F.a + k * h;
              const x1 = x0 + h;
              const m = x0 + h / 2;
              if (rule === "left" || rule === "mid") {
                const y = rule === "left" ? F.f(x0) : F.f(m);
                return <rect key={k} x={s.x(x0)} y={s.y(y)} width={s.x(x1) - s.x(x0)} height={s.y(0) - s.y(y)} fill="var(--link)" opacity={0.18} stroke="var(--link)" />;
              }
              if (rule === "trap") {
                return <polygon key={k} points={`${s.x(x0)},${s.y(0)} ${s.x(x0)},${s.y(F.f(x0))} ${s.x(x1)},${s.y(F.f(x1))} ${s.x(x1)},${s.y(0)}`} fill="var(--link)" opacity={0.18} stroke="var(--link)" />;
              }
              // Simpson: the parabola through the two ends and the midpoint.
              const y0 = F.f(x0);
              const ym = F.f(m);
              const y1 = F.f(x1);
              const p = (x: number) => {
                const t = (x - x0) / h;
                return y0 * (1 - t) * (1 - 2 * t) + ym * 4 * t * (1 - t) + y1 * t * (2 * t - 1);
              };
              return <path key={k} d={`${curve(p, x0, x1, s, 30)} L ${s.x(x1)} ${s.y(0)} L ${s.x(x0)} ${s.y(0)} Z`} fill="var(--link)" opacity={0.18} stroke="var(--link)" />;
            })}
            <path d={curve(F.f, F.a, F.b, s)} fill="none" stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>n</th>
            <th>error</th>
            <th>error × n^{R.order}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.m}>
              <td>{r.m}</td>
              <td>{r.e.toExponential(3)}</td>
              <td>{fmt(r.scaled, 5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`The red curve is the integrand and the shaded region is the ${R.name} approximation. Doubling n divides the error by about 2^${R.order} = ${2 ** R.order}, so the last column settles to a constant: the error is of order 1/n^${R.order}. For the trapezoidal rule T − I = (b − a)³f″(c)/(12n²) for some c, for the midpoint rule M − I = −(b − a)³f″(c′)/(24n²), and Simpson's rule, the combination (2M + T)/3, cancels the 1/n² terms and is exact for cubics.`}
      </Readout>
    </Viz>
  );
}
