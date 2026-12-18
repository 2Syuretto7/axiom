"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "log" | "atan" | "sq" | "speed";
const FN: Record<Exclude<Key, "speed">, { name: string; f: (x: number) => number; term: (n: number, x: number) => number; start: number; how: string; yr: [number, number] }> = {
  log: { name: "ln(1 + x) = x − x²/2 + x³/3 − ⋯", f: (x) => Math.log(1 + x), term: (n, x) => ((n % 2 ? 1 : -1) * Math.pow(x, n)) / n, start: 1, how: "Integrate 1/(1 + t) = 1 − t + t² − ⋯ term by term from 0 to x. Radius 1; at x = 1 the series still converges (alternating harmonic), to ln 2.", yr: [-3, 1.5] },
  atan: { name: "arctan x = x − x³/3 + x⁵/5 − ⋯", f: (x) => Math.atan(x), term: (n, x) => ((n % 2 ? -1 : 1) * Math.pow(x, 2 * n + 1)) / (2 * n + 1), start: 0, how: "Integrate 1/(1 + t²) = 1 − t² + t⁴ − ⋯ term by term. Radius 1; at x = ±1 it converges, giving Leibniz's π/4 = 1 − 1/3 + 1/5 − ⋯.", yr: [-2, 2] },
  sq: { name: "1/(1 − x)² = 1 + 2x + 3x² + ⋯", f: (x) => 1 / ((1 - x) * (1 - x)), term: (n, x) => (n + 1) * Math.pow(x, n), start: 0, how: "Differentiate 1/(1 − x) = 1 + x + x² + ⋯ term by term. The radius stays 1, and now the series diverges at both ends.", yr: [-1, 8] },
};
const LN2 = Math.log(2);
const SPEED = [
  { name: "ln 2 = 1 − 1/2 + 1/3 − ⋯", err: (N: number) => { let s = 0; for (let n = 1; n <= N; n++) s += (n % 2 ? 1 : -1) / n; return Math.abs(s - LN2); }, color: "var(--error)" },
  { name: "ln 2 = Σ 1/(n2ⁿ)  (x = −1/2)", err: (N: number) => { let s = 0; for (let n = 1; n <= N; n++) s += 1 / (n * Math.pow(2, n)); return Math.abs(s - LN2); }, color: "var(--link)" },
  { name: "ln 2 = 2Σ (1/3)²ⁿ⁻¹/(2n − 1)  (ln((1 + x)/(1 − x)), x = 1/3)", err: (N: number) => { let s = 0; for (let n = 1; n <= N; n++) s += (2 * Math.pow(1 / 3, 2 * n - 1)) / (2 * n - 1); return Math.abs(s - LN2); }, color: "var(--success)" },
];

/** Calculus with power series: series obtained by term-by-term integration or differentiation, and how fast different series compute ln 2. */
export function SeriesCalculus() {
  const [key, setKey] = useState<Key>("log");
  const [N, setN] = useState(6);
  if (key === "speed") {
    const M = Math.max(N, 10);
    const errs = SPEED.map((s) => Array.from({ length: M }, (_, i) => Math.max(1e-16, s.err(i + 1))));
    return (
      <Viz label="calculus with power series">
        <Controls>
          <Choice label="Show" value={key} onChange={(v) => setKey(v as Key)} options={[...Object.keys(FN).map((k) => ({ value: k, label: FN[k as Exclude<Key, "speed">].name })), { value: "speed", label: "three series for ln 2" }]} />
          <Stepper label="terms N" value={N} min={5} max={40} step={5} onChange={setN} />
        </Controls>
        <p className="mono-line">
          errors after {M} terms: {SPEED.map((s, j) => `${errs[j][M - 1].toExponential(1)}`).join(" · ")}
        </p>
        <Plot xmin={0} xmax={M + 1} ymin={-16} ymax={0} width={520} height={260} label={`Base-ten logarithm of the error after N terms, for three series for ln 2.`}>
          {(p) => (
            <>
              {errs.map((e, j) => e.map((v, i) => <circle key={`${j}-${i}`} cx={p.x(i + 1)} cy={p.y(Math.log10(v))} r={2.4} fill={SPEED[j].color} />))}
            </>
          )}
        </Plot>
        <Readout>{`Vertical axis: number of correct digits, as log₁₀ of the error (−6 means six correct decimal places). Red: ${SPEED[0].name}, error about 1/(2N), so a straight-line crawl. Blue: ${SPEED[1].name}. Green: ${SPEED[2].name}, which gains about one digit per term because each term is 1/9 of the last. All three come from one geometric series, differentiated and integrated.`}</Readout>
      </Viz>
    );
  }
  const s = FN[key];
  const SN = (x: number) => { let acc = 0; for (let n = s.start; n < s.start + N; n++) acc += s.term(n, x); return acc; };
  const x1 = key === "sq" ? 0.5 : 1;
  return (
    <Viz label="calculus with power series">
      <Controls>
        <Choice label="Show" value={key} onChange={(v) => setKey(v as Key)} options={[...Object.keys(FN).map((k) => ({ value: k, label: FN[k as Exclude<Key, "speed">].name })), { value: "speed", label: "three series for ln 2" }]} />
        <Stepper label="terms N" value={N} min={1} max={40} onChange={setN} />
      </Controls>
      <p className="mono-line">
        at x = {x1}: sum of {N} terms = {fmt(SN(x1), 6)} · <span className="hot">function = {fmt(s.f(x1), 6)}</span>
      </p>
      <Plot xmin={-1.6} xmax={1.6} ymin={s.yr[0]} ymax={s.yr[1]} width={520} height={260} label={`The first ${N} terms of ${s.name} (blue) and the function (red), with the interval (−1, 1) shaded.`}>
        {(p) => (
          <>
            <rect x={p.x(-1)} y={p.y(s.yr[1])} width={p.x(1) - p.x(-1)} height={p.y(s.yr[0]) - p.y(s.yr[1])} fill="var(--success)" fillOpacity={0.08} />
            <path d={curve(s.f, -1.6, 1.6, p, 400, 1e3, 4)} fill="none" stroke="var(--error)" strokeWidth={2} />
            <path d={curve(SN, -1.6, 1.6, p, 400, 1e3)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>{s.how}</Readout>
    </Viz>
  );
}
