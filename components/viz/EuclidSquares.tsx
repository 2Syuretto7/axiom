"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The Euclidean algorithm as a tiling: cut the largest squares from an a × b rectangle, then from what is left, until the last square size tiles exactly. */
export function EuclidSquares() {
  const [a, setA] = useState(34);
  const [b, setB] = useState(21);
  const W = 420;
  const big = Math.max(a, b);
  const sc = W / big;
  const H = Math.min(a, b) * sc;
  const squares: { x: number; y: number; s: number; step: number }[] = [];
  const lines: string[] = [];
  // Rectangle occupies [x0, x0 + w] × [y0, y0 + h]; always lay it with the long side horizontal first.
  let x0 = 0, y0 = 0, w = big, h = Math.min(a, b), step = 0;
  let p = big, q = Math.min(a, b);
  while (w > 0 && h > 0) {
    if (w >= h) {
      const k = Math.floor(w / h);
      for (let i = 0; i < k; i++) squares.push({ x: x0 + i * h, y: y0, s: h, step });
      x0 += k * h;
      w -= k * h;
    } else {
      const k = Math.floor(h / w);
      for (let i = 0; i < k; i++) squares.push({ x: x0, y: y0 + i * w, s: w, step });
      y0 += k * w;
      h -= k * w;
    }
    const k = Math.floor(p / q);
    lines.push(`${p} = ${k}·${q} + ${p - k * q}`);
    [p, q] = [q, p - k * q];
    step++;
  }
  const g = p;
  return (
    <Viz label="the Euclidean algorithm as squares">
      <Controls>
        <Stepper label="a" value={a} min={1} max={80} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={80} onChange={setB} />
      </Controls>
      <svg viewBox={`-1 -1 ${W + 2} ${H + 2}`} role="img" aria-label={`An ${big} by ${Math.min(a, b)} rectangle cut into squares; the smallest has side ${g}.`} style={{ width: "100%", maxWidth: 440 }}>
        {squares.map((r, i) => {
          const last = r.step === step - 1;
          return (
            <rect
              key={i}
              x={r.x * sc}
              y={r.y * sc}
              width={r.s * sc}
              height={r.s * sc}
              fill={last ? "var(--link)" : "currentColor"}
              opacity={last ? 0.45 : 0.06 + 0.5 * ((step - 1 - r.step) / Math.max(step, 1)) * 0.4}
              stroke="var(--canvas)"
              strokeWidth={1.5}
            />
          );
        })}
      </svg>
      <div className="mono-line" style={{ whiteSpace: "pre-line" }}>
        {lines.join("\n")}
      </div>
      <Readout>
        {`Each line of the algorithm cuts as many squares as fit. The last line has remainder 0: squares of side ${g}, in colour, fill what is left exactly, and because every earlier cut was a whole number of them, side ${g} tiles the whole ${big} × ${Math.min(a, b)} rectangle. So gcd(${a}, ${b}) = ${g}, in ${step} division${step === 1 ? "" : "s"}. Try consecutive Fibonacci numbers such as 34 and 21, 55 and 34: every quotient but the last is 1, the slowest case.`}
      </Readout>
    </Viz>
  );
}
