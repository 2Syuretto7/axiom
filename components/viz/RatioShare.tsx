"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Stepper, Viz } from "./parts";

const W = 520;
const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(2));

export function RatioShare({ a: a0 = "2", b: b0 = "3", total: t0 = "500" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [total, setTotal] = useState(Number(t0));
  const part = total / (a + b);
  const w = (W - 40) / (a + b);

  return (
    <Viz>
      <Controls>
        <Stepper label="Ratio a" value={a} min={1} max={9} onChange={setA} />
        <Stepper label="Ratio b" value={b} min={1} max={9} onChange={setB} />
        <NumberField label="Amount (₹)" value={total} min={0} max={100000} onChange={setTotal} />
      </Controls>
      <svg viewBox={`0 0 ${W} 70`} role="img" aria-label={`₹${total} shared in the ratio ${a} to ${b}`}>
        {Array.from({ length: a + b }, (_, i) => (
          <g key={i}>
            <rect x={20 + i * w} y={0} width={w} height={36} fill={i < a ? "var(--link)" : "var(--ink-faint)"} stroke="var(--canvas)" strokeWidth={2} />
            <text x={20 + i * w + w / 2} y={58} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.7}>
              {fmt(part)}
            </text>
          </g>
        ))}
      </svg>
      <p className="mono-line">
        {a} + {b} = {a + b} equal parts; one part = {total} ÷ {a + b} = {fmt(part)}
      </p>
      <p className="mono-line">
        first share <span className="hot">{a} × {fmt(part)} = {fmt(a * part)}</span>, second share {b} × {fmt(part)} = {fmt(b * part)}
      </p>
      <Readout>
        Whatever the amount, the shares stay in the ratio {a} : {b}. Double the amount and both shares double.
      </Readout>
    </Viz>
  );
}
