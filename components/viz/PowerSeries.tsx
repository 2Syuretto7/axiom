"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type S = {
  name: string;
  f: (x: number) => number;
  term: (n: number, x: number) => number;
  start: number;
  R: number;
  lo: number;
  hi: number;
  ends: string;
  xr: [number, number];
  yr: [number, number];
};
const lnFact = (n: number) => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };
const SERIES: Record<string, S> = {
  geo: { name: "1/(1 − x) = Σ xⁿ", f: (x) => 1 / (1 - x), term: (n, x) => Math.pow(x, n), start: 0, R: 1, lo: -1, hi: 1, ends: "(−1, 1): diverges at both ends", xr: [-2, 2], yr: [-2, 6] },
  atan: { name: "1/(1 + x²) = Σ (−1)ⁿ x²ⁿ", f: (x) => 1 / (1 + x * x), term: (n, x) => (n % 2 ? -1 : 1) * Math.pow(x, 2 * n), start: 0, R: 1, lo: -1, hi: 1, ends: "(−1, 1), though the function is smooth everywhere", xr: [-2, 2], yr: [-2, 3] },
  log: { name: "−ln(1 − x) = Σ xⁿ/n", f: (x) => -Math.log(1 - x), term: (n, x) => Math.pow(x, n) / n, start: 1, R: 1, lo: -1, hi: 1, ends: "[−1, 1): converges at −1 (alternating harmonic), diverges at 1", xr: [-2, 2], yr: [-2, 4] },
  sq: { name: "Σ xⁿ/n²", f: () => NaN, term: (n, x) => Math.pow(x, n) / (n * n), start: 1, R: 1, lo: -1, hi: 1, ends: "[−1, 1]: converges at both ends (p-series)", xr: [-2, 2], yr: [-2, 4] },
  exp: { name: "eˣ = Σ xⁿ/n!", f: (x) => Math.exp(x), term: (n, x) => (x === 0 ? (n === 0 ? 1 : 0) : Math.sign(x) ** n * Math.exp(n * Math.log(Math.abs(x)) - lnFact(n))), start: 0, R: Infinity, lo: -Infinity, hi: Infinity, ends: "all real x: radius ∞", xr: [-4, 4], yr: [-2, 12] },
  fact: { name: "Σ n! xⁿ", f: () => NaN, term: (n, x) => (x === 0 ? (n === 0 ? 1 : 0) : Math.sign(x) ** n * Math.exp(n * Math.log(Math.abs(x)) + lnFact(n))), start: 0, R: 0, lo: 0, hi: 0, ends: "only x = 0: radius 0", xr: [-1, 1], yr: [-2, 4] },
};
const X0 = [-1.5, -1, -0.9, -0.5, 0, 0.5, 0.9, 1, 1.5, 3];

/** Power series: partial sums S_N(x) against the function they represent, with the interval of convergence shaded. */
export function PowerSeries() {
  const [key, setKey] = useState("geo");
  const [N, setN] = useState(6);
  const [xi, setXi] = useState(5);
  const s = SERIES[key];
  const SN = (x: number) => { let acc = 0; for (let n = s.start; n <= N; n++) acc += s.term(n, x); return acc; };
  const x0 = Math.max(s.xr[0], Math.min(s.xr[1], X0[xi]));
  const fx = s.f(x0);
  const inside = Math.abs(x0) < s.R;
  const lo = Math.max(s.lo, s.xr[0]);
  const hi = Math.min(s.hi, s.xr[1]);
  return (
    <Viz label="power series">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={Object.keys(SERIES).map((k) => ({ value: k, label: SERIES[k].name }))} />
        <Stepper label="degree N" value={N} min={1} max={40} onChange={setN} />
        <Stepper label="x" value={xi} min={0} max={X0.length - 1} onChange={setXi} format={(i) => String(Math.max(s.xr[0], Math.min(s.xr[1], X0[i])))} />
      </Controls>
      <p className="mono-line">
        S_{N}({fmt(x0, 2)}) = {Math.abs(SN(x0)) > 1e6 ? SN(x0).toExponential(2) : fmt(SN(x0), 5)}
        {Number.isFinite(fx) ? ` · f(${fmt(x0, 2)}) = ${fmt(fx, 5)}` : ""} · <span className="hot">{inside ? "inside the interval: the partial sums converge" : Math.abs(x0) === s.R ? "an endpoint: check separately" : "outside: the partial sums run away"}</span>
      </p>
      <Plot xmin={s.xr[0]} xmax={s.xr[1]} ymin={s.yr[0]} ymax={s.yr[1]} width={520} height={280} label={`The partial sum of degree ${N} of ${s.name}, with the interval of convergence shaded.`}>
        {(p) => (
          <>
            {hi > lo ? <rect x={p.x(lo)} y={p.y(s.yr[1])} width={p.x(hi) - p.x(lo)} height={p.y(s.yr[0]) - p.y(s.yr[1])} fill="var(--success)" fillOpacity={0.08} /> : <line x1={p.x(0)} x2={p.x(0)} y1={p.y(s.yr[0])} y2={p.y(s.yr[1])} stroke="var(--success)" strokeWidth={2} />}
            {Number.isFinite(s.f(0.1)) ? <path d={curve(s.f, s.xr[0], s.xr[1], p, 400, 1e3, 3)} fill="none" stroke="var(--error)" strokeWidth={2} /> : null}
            <path d={curve(SN, s.xr[0], s.xr[1], p, 400, 1e3)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={p.x(x0)} cy={p.y(Math.max(s.yr[0], Math.min(s.yr[1], SN(x0))))} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>{`Blue: the partial sum S_N, a polynomial of degree ${N}. Red: the function the series represents (where there is a formula). Shaded: the interval of convergence, ${s.ends}. Raise N and watch the blue curve hug the red one inside the interval and swing away outside it.`}</Readout>
    </Viz>
  );
}
