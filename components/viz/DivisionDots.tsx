"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

export function DivisionDots({ a: a0 = "23", b: b0 = "5" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const q = Math.floor(a / b);
  const r = a % b;
  const dots = Array.from({ length: a }, (_, i) => i);

  return (
    <Viz>
      <Controls>
        <Stepper label="Dots" value={a} min={0} max={60} onChange={setA} />
        <Stepper label="Per row" value={b} min={1} max={12} onChange={setB} />
      </Controls>
      <div
        className="viz-grid"
        style={{ gridTemplateColumns: `repeat(${b}, 14px)` }}
        role="img"
        aria-label={`${a} dots in rows of ${b}: ${q} full rows and ${r} left over`}
      >
        {dots.map((i) => (
          <span key={i} className={`viz-cell ${i < q * b ? "on" : "mark"}`} />
        ))}
      </div>
      <p className="mono-line">
        {a} = {q} × {b} + <span className="hot">{r}</span>
      </p>
      <Readout>
        {r === 0
          ? `${q} full rows of ${b} and nothing left over, so ${b} divides ${a} exactly: ${a} ÷ ${b} = ${q}.`
          : `${q} full rows of ${b}, and ${r} left over. The remainder ${r} is less than ${b}, as it must be: otherwise another full row would fit.`}
      </Readout>
    </Viz>
  );
}
