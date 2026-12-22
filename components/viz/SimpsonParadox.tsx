"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

/** Blitzstein and Hwang, Example 2.8.3: two doctors, two operations, and rates that reverse when added together. */
export function SimpsonParadox() {
  const [mixH, setMixH] = useState(90);
  const [mixN, setMixN] = useState(10);
  const [gap, setGap] = useState(10);
  const hard = { h: 0.7, n: 0.7 - gap / 100 };
  const easy = { h: 1, n: 1 - gap / 100 };
  const H = (mixH / 100) * hard.h + (1 - mixH / 100) * easy.h;
  const N = (mixN / 100) * hard.n + (1 - mixN / 100) * easy.n;
  const W = 520;
  const X = (v: number) => 40 + (v / 100) * (W - 60);
  const Y = (v: number) => 190 - ((v - 0.2) / 0.85) * 170;
  return (
    <Viz label="Simpson's paradox">
      <Controls>
        <Stepper label="hard cases, Dr Iyer" value={mixH} min={0} max={100} step={10} onChange={setMixH} format={(v) => `${v}%`} />
        <Stepper label="hard cases, Dr Rao" value={mixN} min={0} max={100} step={10} onChange={setMixN} format={(v) => `${v}%`} />
        <Stepper label="Dr Iyer is better by" value={gap} min={0} max={25} step={5} onChange={setGap} format={(v) => `${v} points`} />
      </Controls>
      <svg viewBox={`0 0 ${W} 215`} role="img" aria-label="Success rate against the share of hard cases, for both doctors" style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <line x1={X(0)} x2={X(100)} y1={Y(0.2)} y2={Y(0.2)} stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} x2={X(100)} y1={Y(easy.h)} y2={Y(hard.h)} stroke="var(--link)" strokeWidth={2} />
        <line x1={X(0)} x2={X(100)} y1={Y(easy.n)} y2={Y(hard.n)} stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
        <circle cx={X(mixH)} cy={Y(H)} r={6} fill="var(--link)" />
        <circle cx={X(mixN)} cy={Y(N)} r={6} fill="var(--error)" />
        <text x={X(mixH)} y={Y(H) - 10} fontSize={12} textAnchor="middle" fill="currentColor">
          Iyer {pct(H)}
        </text>
        <text x={X(mixN)} y={Y(N) + 20} fontSize={12} textAnchor="middle" fill="currentColor">
          Rao {pct(N)}
        </text>
        <text x={X(0)} y={208} fontSize={11} fill="currentColor" opacity={0.8}>
          all easy cases
        </text>
        <text x={X(100)} y={208} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.8}>
          all hard cases
        </text>
      </svg>
      <Readout>
        On hard cases Dr Iyer (solid) succeeds {pct(hard.h)} of the time and Dr Rao (dashed) {pct(hard.n)}; on easy ones {pct(easy.h)} and {pct(easy.n)}. Overall, Dr Iyer has {pct(H)} and Dr Rao {pct(N)}.{" "}
        {gap > 0 && N > H ? "Better at both kinds of case, worse overall: the paradox." : gap === 0 ? "The two doctors are equally good at each kind of case." : "Here the overall figures agree with the separate ones."} An overall rate is a point on the doctor&apos;s line, and where on the line depends on the mix of
        cases.
      </Readout>
    </Viz>
  );
}
