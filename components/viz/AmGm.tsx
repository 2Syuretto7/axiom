"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

export function AmGm({ a: a0 = "9", b: b0 = "4" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const m = (a + b) / 2;
  const u = 18;
  const off = 14;
  const W = (a + m) * u + 3 * off + 20;
  const H = Math.max(b, m) * u + 2 * off + 24;
  const gm = Math.sqrt(a * b);
  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={1} max={12} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={12} onChange={setB} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} style={{ maxWidth: "100%" }} role="img" aria-label={`A ${a} by ${b} rectangle with area ${a * b}, and a square of side ${m} with area ${m * m}`}>
        <rect x={off} y={off} width={a * u} height={b * u} fill="var(--link)" opacity={0.4} stroke="currentColor" />
        <text x={off + (a * u) / 2} y={off + (b * u) / 2 + 5} textAnchor="middle" fontSize={13} fill="currentColor">{a * b}</text>
        <text x={off + (a * u) / 2} y={off + b * u + 16} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>{a} × {b}</text>
        <g transform={`translate(${off * 2 + a * u + 20}, ${off})`}>
          <rect x={0} y={0} width={m * u} height={m * u} fill="var(--success)" opacity={0.35} stroke="currentColor" />
          <text x={(m * u) / 2} y={(m * u) / 2 + 5} textAnchor="middle" fontSize={13} fill="currentColor">{fmt(m * m)}</text>
          <text x={(m * u) / 2} y={m * u + 16} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.7}>{fmt(m)} × {fmt(m)}</text>
        </g>
      </svg>
      <p className="mono-line">
        perimeters: {fmt(2 * (a + b))} and {fmt(4 * m)} &nbsp; areas: {a * b} ≤ <span className="hot">{fmt(m * m)}</span>
      </p>
      <p className="mono-line">
        √({a}×{b}) = {fmt(gm)} ≤ ({a} + {b})/2 = <span className="hot">{fmt(m)}</span>
      </p>
      <Readout>
        Both shapes have the same perimeter. The square always has at least as much area, and the difference is exactly ((a − b)/2)² = {fmt(((a - b) / 2) ** 2)}. {a === b ? "Here a = b, so the rectangle is the square and the two areas are equal." : "Make a and b equal and the gap closes."}
      </Readout>
    </Viz>
  );
}
