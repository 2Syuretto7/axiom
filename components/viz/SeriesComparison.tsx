"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Pair = {
  a: (n: number) => number;
  b: (n: number) => number;
  an: string;
  bn: string;
  start: number;
  bConverges: boolean;
  L: number | null;
  note: string;
};

const PAIRS: Record<string, Pair> = {
  sq1: { a: (n) => 1 / (n * n + 1), b: (n) => 1 / (n * n), an: "1/(n² + 1)", bn: "1/n²", start: 1, bConverges: true, L: 1, note: "aₙ ≤ bₙ and Σ bₙ converges, so the smaller series converges: its partial sums rise but stay under those of Σ 1/n²." },
  half: { a: (n) => 1 / (n - 0.5), b: (n) => 1 / n, an: "1/(n − 1/2)", bn: "1/n", start: 1, bConverges: false, L: 1, note: "aₙ ≥ bₙ and Σ bₙ diverges, so the larger series diverges: its partial sums stay above the harmonic ones, which are unbounded." },
  sqm1: { a: (n) => 1 / (n * n - 1), b: (n) => 1 / (n * n), an: "1/(n² − 1)", bn: "1/n²", start: 2, bConverges: true, L: 1, note: "Here aₙ > bₙ, so plain comparison with a convergent series fails; but aₙ/bₙ → 1, and the limit comparison test says both converge." },
  geo: { a: (n) => (Math.pow(2, n) + 1) / Math.pow(3, n), b: (n) => Math.pow(2 / 3, n), an: "(2ⁿ + 1)/3ⁿ", bn: "(2/3)ⁿ", start: 1, bConverges: true, L: 1, note: "aₙ/bₙ = 1 + 2⁻ⁿ → 1, so the series behaves like the geometric series with ratio 2/3, and converges." },
  sqrt: { a: (n) => 1 / (Math.sqrt(n) + 1), b: (n) => 1 / Math.sqrt(n), an: "1/(√n + 1)", bn: "1/√n", start: 1, bConverges: false, L: 1, note: "aₙ < bₙ, which says nothing since Σ bₙ diverges; but aₙ/bₙ → 1, so the limit comparison test says both diverge." },
  log: { a: (n) => Math.log(n) / (n * n), b: (n) => Math.pow(n, -1.5), an: "ln n / n²", bn: "1/n^1.5", start: 1, bConverges: true, L: 0, note: "aₙ/bₙ = ln n/√n → 0 and Σ bₙ converges, so Σ aₙ converges. (The ratio falls slowly: ln n beats no positive power of n.)" },
  sin: { a: (n) => Math.pow(Math.sin(n), 2) / (n * n), b: (n) => 1 / (n * n), an: "sin² n / n²", bn: "1/n²", start: 1, bConverges: true, L: null, note: "aₙ/bₙ = sin² n has no limit, so the limit test does not apply; but 0 ≤ aₙ ≤ bₙ, and direct comparison gives convergence." },
};

/** Comparison tests: partial sums of a series and of a benchmark series, and the ratio of their terms. */
export function SeriesComparison() {
  const [key, setKey] = useState("sq1");
  const [N, setN] = useState(40);
  const P = PAIRS[key];
  const sa: number[] = [];
  const sb: number[] = [];
  const ratio: number[] = [];
  let A = 0;
  let B = 0;
  for (let n = P.start; n <= N; n++) {
    A += P.a(n);
    B += P.b(n);
    sa.push(A);
    sb.push(B);
    ratio.push(P.a(n) / P.b(n));
  }
  const hi = Math.max(...sa, ...sb) * 1.08;
  const rhi = Math.max(1.2, Math.min(4, Math.max(...ratio) * 1.1));
  const x = (i: number) => i + P.start;
  return (
    <Viz label="comparison tests">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={Object.keys(PAIRS).map((k) => ({ value: k, label: `Σ ${PAIRS[k].an} against Σ ${PAIRS[k].bn}` }))} />
        <Stepper label="terms N" value={N} min={10} max={200} step={10} onChange={setN} />
      </Controls>
      <p className="mono-line">
        Σ {P.an} to N: {fmt(A, 4)} · <span className="hot">Σ {P.bn} to N: {fmt(B, 4)} ({P.bConverges ? "converges" : "diverges"})</span> · last ratio aₙ/bₙ = {fmt(ratio[ratio.length - 1], 4)}
      </p>
      <Plot xmin={0} xmax={N + 1} ymin={0} ymax={hi} width={520} height={220} label={`Partial sums of Σ ${P.an} (filled) and Σ ${P.bn} (hollow), up to ${N} terms.`}>
        {(s) => (
          <>
            {sb.map((v, i) => <circle key={`b${i}`} cx={s.x(x(i))} cy={s.y(v)} r={2.4} fill="none" stroke="var(--error)" strokeWidth={1.2} />)}
            {sa.map((v, i) => <circle key={`a${i}`} cx={s.x(x(i))} cy={s.y(v)} r={2.4} fill="var(--link)" />)}
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={N + 1} ymin={0} ymax={rhi} width={520} height={150} label={`The ratio of terms aₙ/bₙ${P.L === null ? ", which has no limit" : `, tending to ${P.L}`}.`}>
        {(s) => (
          <>
            {P.L !== null ? <line x1={s.x(0)} x2={s.x(N + 1)} y1={s.y(P.L)} y2={s.y(P.L)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" /> : null}
            {ratio.map((v, i) => <circle key={`r${i}`} cx={s.x(x(i))} cy={s.y(Math.min(v, rhi))} r={2.2} fill="var(--link)" />)}
          </>
        )}
      </Plot>
      <Readout>{`Top: partial sums of Σ ${P.an} (filled) and the benchmark Σ ${P.bn} (hollow). Bottom: the ratio of their terms. ${P.note}`}</Readout>
    </Viz>
  );
}
