"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Mode = "sum" | "difference";

export function SquareIdentity({ a: a0 = "5", b: b0 = "2", mode: m0 = "sum" }: Record<string, string>) {
  const [a, setA] = useState(Number(a0));
  const [b, setB] = useState(Number(b0));
  const [mode, setMode] = useState<Mode>(m0 as Mode);
  const u = 26;
  const off = 20;

  if (mode === "sum") {
    const s = a + b;
    return (
      <Viz>
        <Controls>
          <Choice<Mode> label="Identity" value={mode} onChange={setMode} options={[{ value: "sum", label: "(a + b)²" }, { value: "difference", label: "a² − b²" }]} />
        </Controls>
        <Controls>
          <Stepper label="a" value={a} min={1} max={8} onChange={setA} />
          <Stepper label="b" value={b} min={1} max={5} onChange={setB} />
        </Controls>
        <svg viewBox={`0 0 ${s * u + 2 * off} ${s * u + 2 * off}`} width={s * u + 2 * off} style={{ maxWidth: "100%" }} role="img" aria-label={`A square of side ${s} split into ${a} squared, two ${a} by ${b} rectangles and ${b} squared`}>
          <rect x={off} y={off} width={a * u} height={a * u} fill="var(--text-faint)" opacity={0.35} stroke="currentColor" />
          <rect x={off + a * u} y={off} width={b * u} height={a * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
          <rect x={off} y={off + a * u} width={a * u} height={b * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
          <rect x={off + a * u} y={off + a * u} width={b * u} height={b * u} fill="var(--success)" opacity={0.45} stroke="currentColor" />
          <text x={off + (a * u) / 2} y={off + (a * u) / 2 + 5} textAnchor="middle" fontSize={15} fill="currentColor">{a * a}</text>
          <text x={off + a * u + (b * u) / 2} y={off + (a * u) / 2 + 5} textAnchor="middle" fontSize={13} fill="currentColor">{a * b}</text>
          <text x={off + (a * u) / 2} y={off + a * u + (b * u) / 2 + 5} textAnchor="middle" fontSize={13} fill="currentColor">{a * b}</text>
          <text x={off + a * u + (b * u) / 2} y={off + a * u + (b * u) / 2 + 5} textAnchor="middle" fontSize={13} fill="currentColor">{b * b}</text>
        </svg>
        <p className="mono-line">
          ({a} + {b})² = {a}² + 2×{a}×{b} + {b}² = {a * a} + {2 * a * b} + {b * b} = <span className="hot">{s * s}</span>
        </p>
        <Readout>
          The big square has side {a} + {b} = {s}, so its area is {s * s}. It is made of a square {a} by {a} (area {a * a}), a square {b} by {b} (area {b * b}), and two rectangles {a} by {b} (area {a * b} each). Forgetting the two rectangles is exactly the slip (a + b)² = a² + b², which would give only {a * a + b * b}.
        </Readout>
      </Viz>
    );
  }

  const bb = Math.min(b, a - 1);
  return (
    <Viz>
      <Controls>
        <Choice<Mode> label="Identity" value={mode} onChange={setMode} options={[{ value: "sum", label: "(a + b)²" }, { value: "difference", label: "a² − b²" }]} />
      </Controls>
      <Controls>
        <Stepper label="a" value={a} min={2} max={8} onChange={setA} />
        <Stepper label="b" value={bb} min={1} max={a - 1} onChange={setB} />
      </Controls>
      <svg viewBox={`0 0 ${(2 * a - bb) * u + 2 * off + 40} ${(a + bb) * u + 2 * off + 10}`} width={(2 * a - bb) * u + 2 * off + 40} style={{ maxWidth: "100%" }} role="img" aria-label={`A ${a} by ${a} square with a ${bb} by ${bb} corner removed, rearranged into a ${a + bb} by ${a - bb} rectangle`}>
        <rect x={off} y={off} width={(a - bb) * u} height={a * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
        <rect x={off + (a - bb) * u} y={off + bb * u} width={bb * u} height={(a - bb) * u} fill="var(--success)" opacity={0.45} stroke="currentColor" />
        <rect x={off + (a - bb) * u} y={off} width={bb * u} height={bb * u} fill="none" stroke="currentColor" strokeDasharray="4 4" opacity={0.6} />
        <text x={off + (a * u) / 2} y={off + a * u + 20} textAnchor="middle" fontSize={13} fill="currentColor">a² − b² = {a * a - bb * bb}</text>
        <g transform={`translate(${off + a * u + 40}, ${off})`}>
          <rect x={0} y={0} width={(a - bb) * u} height={a * u} fill="var(--link)" opacity={0.45} stroke="currentColor" />
          <rect x={0} y={a * u} width={(a - bb) * u} height={bb * u} fill="var(--success)" opacity={0.45} stroke="currentColor" />
          <text x={((a - bb) * u) / 2} y={(a + bb) * u + 20} textAnchor="middle" fontSize={13} fill="currentColor">{a - bb} × {a + bb}</text>
        </g>
      </svg>
      <p className="mono-line">
        {a}² − {bb}² = ({a} + {bb})({a} − {bb}) = {a + bb} × {a - bb} = <span className="hot">{a * a - bb * bb}</span>
      </p>
      <Readout>
        Cut the {bb} by {bb} corner out of the {a} by {a} square. The L-shape that is left is two pieces. Turn the green piece and stand it under the blue one, and they make a rectangle {a - bb} wide and {a + bb} tall.
      </Readout>
    </Viz>
  );
}
