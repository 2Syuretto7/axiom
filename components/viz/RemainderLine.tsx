"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The division algorithm on a number line: the multiples of b cut the line into blocks of length b, and a lands in exactly one. */
export function RemainderLine() {
  const [a, setA] = useState(17);
  const [b, setB] = useState(5);
  const q = Math.floor(a / b);
  const r = a - q * b;
  const lo = Math.min(0, q * b) - b;
  const hi = Math.max(0, (q + 1) * b) + b;
  const W = 520;
  const X = (x: number) => 10 + ((x - lo) / (hi - lo)) * (W - 20);
  const ticks = [];
  for (let m = Math.ceil(lo / b); m * b <= hi; m++) {
    const x = m * b;
    ticks.push(
      <g key={m}>
        <line x1={X(x)} x2={X(x)} y1={40} y2={58} stroke="currentColor" opacity={0.6} />
        <text x={X(x)} y={74} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.75}>
          {x < 0 ? `−${-x}` : x}
        </text>
      </g>,
    );
  }
  return (
    <Viz label="quotient and remainder">
      <Controls>
        <Stepper label="a" value={a} min={-60} max={60} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={12} onChange={setB} />
      </Controls>
      <svg viewBox={`0 0 ${W} 90`} role="img" aria-label={`Number line with multiples of ${b}; ${a} lies ${r} past ${q * b}.`} style={{ width: "100%" }}>
        <line x1={10} x2={W - 10} y1={49} y2={49} stroke="currentColor" opacity={0.35} />
        <rect x={X(q * b)} y={43} width={X((q + 1) * b) - X(q * b)} height={12} fill="var(--link)" opacity={0.15} />
        <line x1={X(q * b)} x2={X(a)} y1={49} y2={49} stroke="var(--link)" strokeWidth={4} />
        {ticks}
        <circle cx={X(a)} cy={49} r={5} fill="var(--link)" />
        <text x={X(a)} y={30} textAnchor="middle" fontSize={12} fill="var(--link)">
          a = {a < 0 ? `−${-a}` : a}
        </text>
      </svg>
      <p className="mono-line">
        {a < 0 ? `−${-a}` : a} = ({q < 0 ? `−${-q}` : q})·{b} + <span className="hot">{r}</span>, 0 ≤ {r} &lt; {b}
      </p>
      <Readout>
        {`The multiples of ${b} cut the line into blocks of length ${b}. The number ${a} lies in the block that starts at qb = ${q * b}, so q = ${q} and the remainder is the distance r = ${r} from the left end. ${a < 0 ? "For negative a the quotient rounds down, not toward zero, so the remainder stays nonnegative." : "Make a negative and watch q round down rather than toward zero."}`}
      </Readout>
    </Viz>
  );
}
