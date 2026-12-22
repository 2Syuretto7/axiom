"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf } from "./prob";

/** Blitzstein and Hwang, Theorem 3.9.2: for independent X ~ Bin(n, p) and Y ~ Bin(m, p), the conditional distribution of X given X + Y = r does not depend on p. */
export function IndependentGrid() {
  const [n, setN] = useState(6);
  const [m, setM] = useState(5);
  const [p10, setP] = useState(5);
  const [r0, setR] = useState(5);
  const p = p10 / 10;
  const r = Math.min(r0, n + m);
  const joint = (x: number, y: number) => binomialPmf(n, p, x) * binomialPmf(m, p, y);
  let top = 0;
  for (let x = 0; x <= n; x++) for (let y = 0; y <= m; y++) top = Math.max(top, joint(x, y));
  const total = binomialPmf(n + m, p, r);
  const c = 36;
  return (
    <Viz label="two independent binomials">
      <Controls>
        <Stepper label="n" value={n} min={1} max={9} onChange={setN} />
        <Stepper label="m" value={m} min={1} max={7} onChange={setM} />
        <Stepper label="p" value={p10} min={1} max={9} onChange={setP} format={(v) => (v / 10).toFixed(1)} />
        <Stepper label="total r" value={r} min={0} max={n + m} onChange={setR} />
      </Controls>
      <svg viewBox={`0 0 ${(n + 1) * c + 50} ${(m + 1) * c + 34}`} role="img" aria-label="Joint probabilities of X and Y, with the diagonal X + Y = r outlined" style={{ width: "100%", maxWidth: (n + 1) * c + 50, display: "block", margin: "0 auto" }}>
        {Array.from({ length: (n + 1) * (m + 1) }, (_, i) => {
          const x = i % (n + 1);
          const y = Math.floor(i / (n + 1));
          return (
            <rect
              key={i}
              x={36 + x * c}
              y={6 + (m - y) * c}
              width={c - 4}
              height={c - 4}
              fill="var(--link)"
              fillOpacity={joint(x, y) / top}
              stroke={x + y === r ? "var(--error)" : "currentColor"}
              strokeWidth={x + y === r ? 2.5 : 0.4}
            />
          );
        })}
        {Array.from({ length: n + 1 }, (_, x) => (
          <text key={x} x={36 + x * c + c / 2 - 2} y={(m + 1) * c + 20} fontSize={12} textAnchor="middle" fill="currentColor">
            {x}
          </text>
        ))}
        {Array.from({ length: m + 1 }, (_, y) => (
          <text key={y} x={24} y={6 + (m - y) * c + c / 2 + 3} fontSize={12} textAnchor="middle" fill="currentColor">
            {y}
          </text>
        ))}
      </svg>
      <Bars bars={Array.from({ length: n + 1 }, (_, x) => ({ x, h: r - x >= 0 && r - x <= m ? joint(x, r - x) / total : 0, hot: true }))} label="Conditional distribution of X given X + Y = r" height={140} />
      <Readout>
        Above: the darkness of the cell in column x and row y is P(X = x)P(Y = y). Below: the outlined diagonal X + Y = {r}, rescaled to total 1. That is the distribution of X given X + Y = {r}. Change p: the grid moves, and the lower picture stays exactly as it was.
      </Readout>
    </Viz>
  );
}
