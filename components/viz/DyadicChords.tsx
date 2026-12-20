"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

// Abbott's sawtooth: h(x) = |x| on [−1, 1], extended with period 2.
const h = (x: number) => {
  const r = ((x % 2) + 2) % 2;
  return r <= 1 ? r : 2 - r;
};
const TERMS = 22;
const g = (x: number) => {
  let s = 0;
  for (let n = 0; n < TERMS; n++) s += h(2 ** n * x) / 2 ** n;
  return s;
};

type Key = "third" | "root" | "pi" | "zero";
const POINTS: Record<Key, { name: string; x: number }> = {
  third: { name: "x = 1/3", x: 1 / 3 },
  root: { name: "x = √2 − 1", x: Math.SQRT2 - 1 },
  pi: { name: "x = π − 3", x: Math.PI - 3 },
  zero: { name: "x = 0 (a dyadic point)", x: 0 },
};

/** Abbott section 5.4: g(x) = Σ 2⁻ⁿ h(2ⁿx) is continuous, but the chord slopes over the dyadic intervals containing x change by ±1 at every step, so they cannot converge and g′(x) does not exist. */
export function DyadicChords() {
  const [key, setKey] = useState<Key>("third");
  const [m, setM] = useState(3);
  const x = POINTS[key].x;
  const dyadic = key === "zero";
  // Dyadic bracket xₘ ≤ x < yₘ of length 2⁻ᵐ (for x = 0 use [0, 2⁻ᵐ]).
  const bracket = (k: number) => {
    const p = Math.floor(x * 2 ** k);
    return [p / 2 ** k, (p + 1) / 2 ** k];
  };
  const slopes = Array.from({ length: m + 1 }, (_, k) => {
    const [a, b] = bracket(k);
    return Math.round((g(b) - g(a)) / (b - a));
  });
  const [xm, ym] = bracket(m);
  const halfW = Math.max(2 ** -m * 1.5, 0.004);
  const lo = Math.max(-0.05, x - halfW);
  const hi = Math.min(1.05, x + halfW);
  const N = 900;
  const pts = Array.from({ length: N + 1 }, (_, i) => lo + ((hi - lo) * i) / N);
  const vals = pts.map(g);
  const ymin = Math.min(...vals);
  const ymax = Math.max(...vals);
  const pad = (ymax - ymin) * 0.12 + 1e-6;
  return (
    <Viz label="chords of a nowhere-differentiable function">
      <Controls>
        <Choice label="Point" value={key} onChange={setKey} options={(Object.keys(POINTS) as Key[]).map((k) => ({ value: k, label: POINTS[k].name }))} />
        <Stepper label="m" value={m} min={0} max={12} onChange={setM} />
      </Controls>
      <p className="mono-line">
        [xₘ, yₘ] = [{fmt(xm, 5)}, {fmt(ym, 5)}] · chord slopes for m = 0 to {m}: <span className="hot">{slopes.join(", ")}</span>
      </p>
      <Plot xmin={lo} xmax={hi} ymin={ymin - pad} ymax={ymax + pad} width={520} height={290} label={`The graph of g near ${POINTS[key].name}, with the chord over the dyadic interval of length 2 to the minus ${m}.`}>
        {(s) => (
          <>
            <polyline points={pts.map((t, i) => `${s.x(t)},${s.y(vals[i])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.2} />
            <line x1={s.x(xm)} y1={s.y(g(xm))} x2={s.x(ym)} y2={s.y(g(ym))} stroke="var(--error)" strokeWidth={2} />
            <circle cx={s.x(xm)} cy={s.y(g(xm))} r={3.5} fill="var(--error)" />
            <circle cx={s.x(ym)} cy={s.y(g(ym))} r={3.5} fill="var(--error)" />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(ymin - pad)} y2={s.y(ymax + pad)} stroke="var(--success)" strokeDasharray="4 4" />
          </>
        )}
      </Plot>
      <Readout>
        {`The red chord joins g at the dyadic points xₘ = p/2ᵐ and yₘ = (p + 1)/2ᵐ around x (green). On that interval each term 2⁻ⁿh(2ⁿx) with n < m is a straight piece of slope ±1, the term n = m rises or falls by exactly 2⁻ᵐ, and every later term vanishes at both ends. So the chord slope is a sum of m + 1 numbers ±1: an integer with the parity of m + 1, changing by exactly 1 at each step. Such a sequence never converges, yet by the lemma of Abbott exercise 5.4.7 it would converge to g′(x) if the derivative existed. ${dyadic ? "At x = 0 every slope is +1 and the chord slopes are 1, 2, 3, ...: they grow like m + 1, so g′(0) does not exist either." : ""}`}
      </Readout>
    </Viz>
  );
}
