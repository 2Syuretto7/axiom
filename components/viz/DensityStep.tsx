"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Abbott 1.4.3, the density of Q: choose n with 1/n < b − a, then the first multiple m/n past a must land before b. */
export function DensityStep() {
  // The interval (a, b) is set by its left end and its width, both in thousandths.
  const [left, setLeft] = useState(1414);
  const [width, setWidth] = useState(40);
  const [n, setN] = useState(10);
  const a = left / 1000;
  const b = (left + width) / 1000;
  const m = Math.floor(n * a) + 1;
  const r = m / n;
  const inside = r < b;
  const nNeeded = Math.floor(1 / (b - a)) + 1;

  // Draw a window around (a, b) wide enough to show a few steps of size 1/n.
  const span = Math.max(4 / n, 3 * (b - a));
  const lo = (a + b) / 2 - span / 2;
  const hi = (a + b) / 2 + span / 2;
  const W = 520;
  const X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  const ticks: number[] = [];
  for (let k = Math.ceil(lo * n); k <= Math.floor(hi * n) && ticks.length < 200; k++) ticks.push(k);

  return (
    <Viz label="a rational in every interval">
      <Controls>
        <Stepper label="a" value={left} min={0} max={3000} step={1} onChange={setLeft} format={(v) => fmt(v / 1000)} />
        <Stepper label="b − a" value={width} min={1} max={500} step={1} onChange={setWidth} format={(v) => fmt(v / 1000)} />
        <Stepper label="n" value={n} min={1} max={2000} step={n < 20 ? 1 : n < 200 ? 10 : 100} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} 110`} role="img" aria-label="the interval from a to b and the multiples of 1/n" style={{ width: "100%", maxWidth: W }}>
        <line x1={10} x2={W - 10} y1={60} y2={60} stroke="currentColor" opacity={0.5} />
        <rect x={X(a)} y={48} width={Math.max(1, X(b) - X(a))} height={24} fill="var(--link)" fillOpacity={0.15} stroke="var(--link)" />
        {ticks.length < 200
          ? ticks.map((k) => (
              <line key={k} x1={X(k / n)} x2={X(k / n)} y1={52} y2={68} stroke="currentColor" opacity={k === m ? 1 : 0.45} strokeWidth={k === m ? 2.5 : 1} />
            ))
          : null}
        <circle cx={X(r)} cy={60} r={5} fill={inside ? "var(--success)" : "var(--error)"} />
        <text x={X(a)} y={40} fontSize={12} textAnchor="middle" fill="currentColor">a</text>
        <text x={X(b)} y={40} fontSize={12} textAnchor="middle" fill="currentColor">b</text>
        <text x={X(r)} y={94} fontSize={12} textAnchor="middle" fill="currentColor">m/n</text>
      </svg>
      <Readout>
        The ticks are the multiples of 1/n = {fmt(1 / n, 4)}. The first one past a is m/n = {m}/{n} = {fmt(r, 5)}, which {inside ? "lies inside (a, b)" : "jumps past b"}.{" "}
        {1 / n < b - a
          ? "Here 1/n < b − a, so a step of 1/n cannot jump over the interval, and the proof's m/n is guaranteed to land in it."
          : `Here 1/n ≥ b − a, so the step may jump over the interval. The Archimedean property gives an n that is small-stepped enough: any n ≥ ${nNeeded} works.`}
      </Readout>
    </Viz>
  );
}
