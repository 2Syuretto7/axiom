"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const lnFact = (n: number): number => { let s = 0; for (let k = 2; k <= n; k++) s += Math.log(k); return s; };

type S = { name: string; ln: (n: number) => number; rho: number; rhoName: string; note: string };
const SERIES: Record<string, S> = {
  exp: { name: "2ⁿ/n!", ln: (n) => n * Math.log(2) - lnFact(n), rho: 0, rhoName: "0", note: "The ratio is 2/(n + 1) → 0: factorials beat any exponential, and the series converges (to e² − 1)." },
  nn: { name: "nⁿ/n!", ln: (n) => n * Math.log(n) - lnFact(n), rho: Math.E, rhoName: "e", note: "The ratio is (1 + 1/n)ⁿ → e > 1: the terms grow, and the series diverges." },
  cent: { name: "(n!)²/(2n)!", ln: (n) => 2 * lnFact(n) - lnFact(2 * n), rho: 0.25, rhoName: "1/4", note: "The ratio is (n + 1)²/((2n + 1)(2n + 2)) → 1/4: converges, like a geometric series with ratio 1/4." },
  cube: { name: "n³/3ⁿ", ln: (n) => 3 * Math.log(n) - n * Math.log(3), rho: 1 / 3, rhoName: "1/3", note: "The ratio is (1 + 1/n)³/3 → 1/3: the power n³ changes nothing in the limit, only the 3ⁿ matters." },
  root: { name: "((n − 1)/(2n + 3))ⁿ", ln: (n) => (n === 1 ? -50 : n * Math.log((n - 1) / (2 * n + 3))), rho: 0.5, rhoName: "1/2", note: "An nth power: the root test is natural, and |aₙ|^(1/n) = (n − 1)/(2n + 3) → 1/2. Converges." },
  p: { name: "1/n²", ln: (n) => -2 * Math.log(n), rho: 1, rhoName: "1", note: "Both tests give ρ = 1 for every p-series, convergent or not: ρ = 1 says nothing. Here the series converges; for 1/n it would diverge, with the same ρ." },
  dup: { name: "2^(−⌊n/2⌋)", ln: (n) => -Math.floor(n / 2) * Math.log(2), rho: Math.SQRT1_2, rhoName: "1/√2", note: "The ratio alternates between 1 and 1/2 and has no limit, so the ratio test fails; the root tends to 1/√2 < 1, and the root test gives convergence." },
};

/** Ratio and root tests: the ratios |aₙ₊₁/aₙ| and roots |aₙ|^(1/n) of a series plotted against n, settling on ρ, compared with 1. */
export function RatioRoot() {
  const [key, setKey] = useState("exp");
  const [N, setN] = useState(30);
  const s = SERIES[key];
  const ratios: number[] = [];
  const roots: number[] = [];
  for (let n = 1; n <= N; n++) {
    ratios.push(Math.exp(s.ln(n + 1) - s.ln(n)));
    roots.push(Math.exp(s.ln(n) / n));
  }
  const ymax = Math.max(1.3, Math.min(3.2, s.rho * 1.2 + 0.2));
  const clip = (v: number) => Math.min(v, ymax);
  const lastR = ratios[N - 1];
  const lastQ = roots[N - 1];
  const verdict = s.rho < 1 ? "ρ < 1: converges absolutely" : s.rho > 1 ? "ρ > 1: diverges" : "ρ = 1: no information";
  return (
    <Viz label="ratio and root tests">
      <Controls>
        <Choice label="Series Σ aₙ" value={key} onChange={setKey} options={Object.keys(SERIES).map((k) => ({ value: k, label: SERIES[k].name }))} />
        <Stepper label="n up to" value={N} min={10} max={80} step={10} onChange={setN} />
      </Controls>
      <p className="mono-line">
        |a_{N + 1}/a_{N}| = {fmt(lastR, 4)} · |a_{N}|^(1/{N}) = {fmt(lastQ, 4)} · <span className="hot">ρ = {s.rhoName}, {verdict}</span>
      </p>
      <Plot xmin={0} xmax={N + 1} ymin={0} ymax={ymax} width={520} height={260} label={`Ratios (filled) and nth roots (hollow) for Σ ${s.name}, with the limit ρ = ${s.rhoName} and the line 1.`}>
        {(p) => (
          <>
            <line x1={p.x(0)} x2={p.x(N + 1)} y1={p.y(1)} y2={p.y(1)} stroke="var(--error)" strokeWidth={1.4} />
            {s.rho <= ymax ? <line x1={p.x(0)} x2={p.x(N + 1)} y1={p.y(s.rho)} y2={p.y(s.rho)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" /> : null}
            {roots.map((v, i) => <circle key={`q${i}`} cx={p.x(i + 1)} cy={p.y(clip(v))} r={2.6} fill="none" stroke="var(--link)" strokeWidth={1.2} />)}
            {ratios.map((v, i) => <circle key={`r${i}`} cx={p.x(i + 1)} cy={p.y(clip(v))} r={2.4} fill="var(--link)" />)}
          </>
        )}
      </Plot>
      <Readout>{`Filled points: |aₙ₊₁/aₙ|. Hollow points: |aₙ|^(1/n). The solid line is 1, the dashed line ρ. Below 1, the terms eventually shrink at least as fast as a convergent geometric series. ${s.note}`}</Readout>
    </Viz>
  );
}
