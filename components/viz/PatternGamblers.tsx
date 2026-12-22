"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const PATTERNS = ["HTH", "HHH", "HTT", "HTHT"];
const MAX = 14;

/** A seeded sequence of fair tosses that ends with the first appearance of the pattern, between 5 and MAX tosses. */
const sequence = (pattern: string, seed: number) => {
  const u = rng(100 + seed);
  for (;;) {
    let s = "";
    while (s.length < MAX && !s.endsWith(pattern)) s += u() < 0.5 ? "H" : "T";
    if (s.endsWith(pattern) && s.length >= pattern.length + 3) return s;
  }
};

/** Ross and Peköz, example 3.16: one new gambler per toss, each letting everything ride on the pattern. */
export function PatternGamblers() {
  const [pattern, setPattern] = useState("HTH");
  const [seed, setSeed] = useState(1);
  const [step, setStep] = useState(3);
  const seq = sequence(pattern, seed);
  const n = Math.min(step, seq.length);
  const L = pattern.length;
  // fortune of gambler i (entering before toss i) after toss t
  const fortune = (i: number, t: number) => (seq.slice(i, t + 1) === pattern.slice(0, t + 1 - i) ? 2 ** (t + 1 - i) : 0);
  let held = 0;
  for (let i = Math.max(0, n - L); i < n; i++) held += fortune(i, n - 1);
  const W = 36;
  const H = 20;
  return (
    <Viz label="gamblers waiting for a pattern">
      <Choice label="pattern" options={PATTERNS.map((p) => ({ value: p, label: p }))} value={pattern} onChange={(p) => { setPattern(p); setStep(3); }} />
      <Controls>
        <Stepper label="tosses" value={n} min={1} max={seq.length} onChange={setStep} />
        <button type="button" className="viz-button" onClick={() => { setSeed(seed + 1); setStep(3); }}>
          new tosses
        </button>
      </Controls>
      <svg viewBox={`0 0 ${70 + W * MAX} ${34 + H * MAX}`} width="100%" style={{ maxWidth: 600 }} role="img" aria-label="Fortunes of the gamblers after each toss">
        {Array.from({ length: n }, (_, t) => (
          <text key={t} x={70 + W * t + W / 2} y={18} textAnchor="middle" fontSize={15} fontWeight={600} fill="currentColor">
            {seq[t]}
          </text>
        ))}
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <text x={62} y={40 + H * i} textAnchor="end" fontSize={11} fill="currentColor" opacity={0.7}>
              gambler {i + 1}
            </text>
            {Array.from({ length: Math.min(n - i, L) }, (_, j) => {
              const f = fortune(i, i + j);
              const gone = j > 0 && fortune(i, i + j - 1) === 0;
              if (gone) return null;
              const now = i + j === n - 1;
              return (
                <g key={j}>
                  <rect x={70 + W * (i + j) + 2} y={27 + H * i} width={W - 4} height={H - 3} rx={2} fill={f ? "var(--success)" : "var(--error)"} opacity={now ? 0.45 : 0.15} />
                  <text x={70 + W * (i + j) + W / 2} y={40 + H * i} textAnchor="middle" fontSize={11} fill="currentColor">
                    {f}
                  </text>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <Readout>
        The casino has taken {n} in stakes. The gamblers hold {held}, so it is {n - held >= 0 ? "up" : "down"} {Math.abs(n - held)}. {seq.length === n ? `The pattern is complete. The gamblers now hold ${held}, and they hold ${held} at this moment in every sequence of tosses. So the mean number of tosses is ${held}.` : ""}
      </Readout>
    </Viz>
  );
}
