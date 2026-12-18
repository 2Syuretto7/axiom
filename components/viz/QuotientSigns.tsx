"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "quartic" | "abs";
const FN: Record<Key, { name: string; f: (x: number) => number; lo: number; hi: number }> = {
  cubic: { name: "x³ − 3x on [−2, 2]", f: (x) => x ** 3 - 3 * x, lo: -2, hi: 2 },
  quartic: { name: "x⁴ − 2x² on [−1.5, 1.5]", f: (x) => x ** 4 - 2 * x * x, lo: -1.5, hi: 1.5 },
  abs: { name: "1 − |x| on [−1, 1]", f: (x) => 1 - Math.abs(x), lo: -1, hi: 1 },
};
const N = 12;
const HS = [0.4, 0.2, 0.1, 0.05];

/** At a local maximum every right-hand quotient is ≤ 0 and every left-hand one is ≥ 0, which forces f′ = 0. */
export function QuotientSigns() {
  const [key, setKey] = useState<Key>("cubic");
  const [i, setI] = useState(3);
  const F = FN[key];
  const x0 = F.lo + ((F.hi - F.lo) * i) / N;
  const y0 = F.f(x0);
  const right = HS.map((h) => (F.f(x0 + h) - y0) / h);
  const left = HS.map((h) => (F.f(x0 - h) - y0) / -h);
  const isMax = HS.every((h) => F.f(x0 + h) <= y0 + 1e-12 && F.f(x0 - h) <= y0 + 1e-12);
  const isMin = HS.every((h) => F.f(x0 + h) >= y0 - 1e-12 && F.f(x0 - h) >= y0 - 1e-12);
  const ys = Array.from({ length: 50 }, (_, k) => F.f(F.lo + ((F.hi - F.lo) * k) / 49));
  const ymin = Math.min(...ys) - 0.4;
  const ymax = Math.max(...ys) + 0.4;
  let msg: string;
  if (isMax || isMin) {
    const kind = isMax ? "maximum" : "minimum";
    msg = `x = ${fmt(x0, 3)} looks like a local ${kind}. Right-hand quotients are all ${isMax ? "≤ 0" : "≥ 0"} and left-hand ones all ${isMax ? "≥ 0" : "≤ 0"}. If f′(x) exists it is a limit of both kinds, so it is both ≤ 0 and ≥ 0: it must be 0.`;
    if (key === "abs" && Math.abs(x0) < 1e-9) msg += " Here the two one-sided limits are −1 and 1, so there is no derivative at all: Theorem 1 needs differentiability.";
  } else msg = `At x = ${fmt(x0, 3)} the quotients on the two sides have the same sign, so f is not at a local maximum or minimum here.`;
  return (
    <Viz label="why the derivative vanishes at a maximum">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setI(3); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="x" value={i} min={1} max={N - 1} onChange={setI} format={(k) => fmt(F.lo + ((F.hi - F.lo) * k) / N, 3)} />
      </Controls>
      <Plot xmin={F.lo} xmax={F.hi} ymin={ymin} ymax={ymax} width={460} height={280} label={`Graph of ${F.name} with the chosen point marked.`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.lo, F.hi, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            {HS.map((h) => (
              <g key={h}>
                <line x1={s.x(x0)} y1={s.y(y0)} x2={s.x(x0 + h)} y2={s.y(F.f(x0 + h))} stroke="var(--success)" strokeWidth={1} />
                <line x1={s.x(x0)} y1={s.y(y0)} x2={s.x(x0 - h)} y2={s.y(F.f(x0 - h))} stroke="var(--link)" strokeWidth={1} strokeDasharray="4 3" />
              </g>
            ))}
            <circle cx={s.x(x0)} cy={s.y(y0)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">right quotients: {right.map((q) => fmt(q, 3)).join(", ")}</p>
      <p className="mono-line">left quotients: {left.map((q) => fmt(q, 3)).join(", ")}</p>
      <Readout>{msg}</Readout>
    </Viz>
  );
}
