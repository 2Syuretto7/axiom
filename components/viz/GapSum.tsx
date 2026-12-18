"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sqrt" | "step" | "thomae" | "dirichlet";
const FN: Record<Key, { name: string; note: string }> = {
  sqrt: { name: "√x (continuous)", note: "Continuous on a closed interval, hence uniformly continuous: once the pieces are shorter than δ, every gap M − m is below ε, and U − L ≤ ε(b − a)." },
  step: { name: "a jump at 1/2", note: "Only the one piece containing the jump has a gap, of size 1, so U − L is the length of that piece and shrinks like 1/n." },
  thomae: { name: "Thomae: 1/q at p/q, 0 elsewhere", note: "Every lower sum is 0. Gaps above 1/N occur only on the few pieces containing a fraction with denominator at most N, so U − L can still be made small: integrable, with integral 0." },
  dirichlet: { name: "1 on rationals, 0 on irrationals", note: "Every piece contains rationals and irrationals, so every gap is 1 and U − L = 1 for every partition: not integrable." },
};
const NS = [2, 4, 8, 16, 32, 64, 128];

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}
/** Largest 1/q over fractions p/q in [x0, x1], searching q up to a bound. */
function thomaeSup(x0: number, x1: number): number {
  for (let q = 1; q <= 400; q++) {
    for (let p = Math.ceil(x0 * q); p <= Math.floor(x1 * q); p++) if (gcd(p, q) === 1) return 1 / q;
  }
  return 0;
}

/** U − L as a sum of gaps (M − m) times widths, for continuous, jumping, and wildly discontinuous functions. */
export function GapSum() {
  const [key, setKey] = useState<Key>("sqrt");
  const [ni, setNi] = useState(1);
  const n = NS[ni];
  const dx = 1 / n;
  const gaps = Array.from({ length: n }, (_, i) => {
    const x0 = i * dx;
    const x1 = x0 + dx;
    if (key === "sqrt") return { x0, m: Math.sqrt(x0), M: Math.sqrt(x1) };
    if (key === "step") return { x0, m: x1 <= 0.5 ? 0 : x0 >= 0.5 ? 1 : 0, M: x1 < 0.5 ? 0 : x0 > 0.5 ? 1 : 1 };
    if (key === "thomae") return { x0, m: 0, M: thomaeSup(x0, x1) };
    return { x0, m: 0, M: 1 };
  });
  const diff = gaps.reduce((t, g) => t + (g.M - g.m) * dx, 0);
  return (
    <Viz label="the gap between upper and lower sums">
      <Controls>
        <Choice label="Function on [0, 1]" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="pieces" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.1} ymax={1.15} width={460} height={260} label={`The gap M − m on each of ${n} pieces for ${FN[key].name}, drawn as a shaded box from m to M.`}>
        {(s) => (
          <>
            {gaps.map((g) => (
              <rect key={g.x0} x={s.x(g.x0)} y={s.y(g.M)} width={s.x(g.x0 + dx) - s.x(g.x0)} height={Math.max(s.y(g.m) - s.y(g.M), 0.5)} fill="var(--error)" opacity={0.3} stroke="var(--error)" strokeWidth={0.5} />
            ))}
            {key === "sqrt" ? <path d={curve(Math.sqrt, 0, 1, s, 200)} fill="none" stroke="currentColor" strokeWidth={2} /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">
        U(f, P) − L(f, P) = Σ (Mᵢ − mᵢ)(tᵢ − tᵢ₋₁) = {fmt(diff, 5)}
      </p>
      <Readout>{FN[key].note}</Readout>
    </Viz>
  );
}
