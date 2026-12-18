"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "geo" | "harm" | "tele" | "sq" | "alt" | "grandi";
const RS = [-0.9, -0.5, 0.3, 0.5, 0.8, 0.95, 1, 1.1];
const NAMES: Record<Key, string> = {
  geo: "geometric Σ rⁿ⁻¹",
  harm: "harmonic Σ 1/n",
  tele: "telescoping Σ 1/(n(n + 1))",
  sq: "Σ 1/n²",
  alt: "alternating Σ (−1)ⁿ⁺¹/n",
  grandi: "1 − 1 + 1 − 1 + ⋯",
};

/** Partial sums Sₙ of a series, drawn as points against n, with the sum (when there is one) as a horizontal line. */
export function PartialSums() {
  const [key, setKey] = useState<Key>("geo");
  const [ri, setRi] = useState(3);
  const [N, setN] = useState(30);
  const r = RS[ri];
  const term = (n: number): number => {
    switch (key) {
      case "geo": return Math.pow(r, n - 1);
      case "harm": return 1 / n;
      case "tele": return 1 / (n * (n + 1));
      case "sq": return 1 / (n * n);
      case "alt": return (n % 2 ? 1 : -1) / n;
      default: return n % 2 ? 1 : -1;
    }
  };
  const sums: number[] = [];
  let acc = 0;
  for (let n = 1; n <= N; n++) { acc += term(n); sums.push(acc); }
  const limit: number | null =
    key === "geo" ? (Math.abs(r) < 1 ? 1 / (1 - r) : null)
    : key === "tele" ? 1
    : key === "sq" ? (Math.PI * Math.PI) / 6
    : key === "alt" ? Math.log(2)
    : null;
  const lo = Math.min(0, ...sums, limit ?? 0);
  const hi = Math.max(1, ...sums, limit ?? 0);
  const pad = (hi - lo) * 0.08;
  const note =
    key === "geo" ? (Math.abs(r) < 1 ? `|r| < 1, so Sₙ = (1 − rⁿ)/(1 − r) → 1/(1 − r) = ${fmt(1 / (1 - r), 4)}.` : `|r| ≥ 1, so the terms do not shrink to 0 and the series diverges.`)
    : key === "harm" ? "The terms shrink to 0, yet the partial sums grow without bound, like ln n: after 30 terms they have only reached about 4, after a million about 14."
    : key === "tele" ? "Since 1/(n(n + 1)) = 1/n − 1/(n + 1), the sum collapses: Sₙ = 1 − 1/(n + 1) → 1."
    : key === "sq" ? "The partial sums increase and stay below 2, so they converge; Euler found the limit π²/6 ≈ 1.6449."
    : key === "alt" ? "The partial sums zig-zag, each step smaller than the last, and close in on ln 2 ≈ 0.6931."
    : "The partial sums are 1, 0, 1, 0, …, which have no limit: the series diverges, though the partial sums are bounded.";
  return (
    <Viz label="partial sums of a series">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(NAMES) as Key[]).map((k) => ({ value: k, label: NAMES[k] }))} />
        {key === "geo" ? <Stepper label="r" value={ri} min={0} max={RS.length - 1} onChange={setRi} format={(i) => String(RS[i])} /> : null}
        <Stepper label="terms N" value={N} min={5} max={100} step={5} onChange={setN} />
      </Controls>
      <p className="mono-line">
        S_{N} = {fmt(sums[N - 1], 6)} · <span className="hot">{limit === null ? "no sum: the series diverges" : `sum ${fmt(limit, 6)}, error ${(limit - sums[N - 1]).toExponential(2)}`}</span>
      </p>
      <Plot xmin={0} xmax={N + 1} ymin={lo - pad} ymax={hi + pad} width={520} height={280} label={`The first ${N} partial sums of ${NAMES[key]}.`}>
        {(s) => (
          <>
            {limit !== null ? <line x1={s.x(0)} x2={s.x(N + 1)} y1={s.y(limit)} y2={s.y(limit)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" /> : null}
            <path d={"M" + sums.map((v, i) => `${s.x(i + 1)},${s.y(v)}`).join("L")} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.5} />
            {sums.map((v, i) => <circle key={i} cx={s.x(i + 1)} cy={s.y(v)} r={2.8} fill="var(--link)" />)}
          </>
        )}
      </Plot>
      <Readout>{`A series converges when its partial sums Sₙ = a₁ + ⋯ + aₙ converge. ${note}`}</Readout>
    </Viz>
  );
}
