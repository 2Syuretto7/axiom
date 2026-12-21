"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "smooth" | "cusp" | "parabola" | "corner";

const EX: Record<Key, { name: string; f: (x: number, y: number) => number; B: [number, number]; note: string }> = {
  smooth: { name: "x² + 3y + xy", f: (x, y) => x * x + 3 * y + x * y, B: [0, 3], note: "The ratio shrinks in proportion to r: the remainder is of second order, and f is differentiable at 0 with Df(0) = [0 3]." },
  cusp: { name: "√|xy|", f: (x, y) => Math.sqrt(Math.abs(x * y)), B: [0, 0], note: "Both partials at 0 are 0, so the only candidate is B = [0 0]. The ratio stays at 1/√2 ≈ 0.707 (on the diagonal) for every r: f is not differentiable at 0." },
  parabola: { name: "x²y/(x⁴ + y²)", f: (x, y) => (x === 0 && y === 0 ? 0 : (x * x * y) / (x ** 4 + y * y)), B: [0, 0], note: "Every directional derivative exists, and both partials are 0, but along the parabola y = x² the function is 1/2. The ratio blows up as r → 0: f is not even continuous at 0." },
  corner: { name: "|x| + |y|", f: (x, y) => Math.abs(x) + Math.abs(y), B: [0, 0], note: "The partials at 0 do not even exist, and no B makes the ratio tend to 0: the ratio is at least 1 on every circle." },
};

/** Munkres section 5, the definition of the derivative and Example 3 (and exercises 5.2 to 5.6): f is differentiable at 0 with derivative B when |f(h) − f(0) − Bh| / |h| → 0. The plot shows, for each radius r, the largest value of this ratio on the circle |h| = r, on a logarithmic r-axis. */
export function DerivativeRemainder() {
  const [key, setKey] = useState<Key>("smooth");
  const [k, setK] = useState(10);
  const ex = EX[key];
  const ratio = (r: number) => {
    let best = 0;
    for (let i = 0; i < 720; i++) {
      const t = (i * Math.PI) / 360;
      // Points of the circle, and points of the parabola y = x² at distance about r, catch the worst directions.
      const pts: [number, number][] = [[r * Math.cos(t), r * Math.sin(t)]];
      if (i === 0) {
        const x = Math.sqrt((-1 + Math.sqrt(1 + 4 * r * r)) / 2);
        pts.push([x, x * x], [-x, x * x]);
      }
      for (const [x, y] of pts) {
        const h = Math.hypot(x, y);
        best = Math.max(best, Math.abs(ex.f(x, y) - ex.f(0, 0) - ex.B[0] * x - ex.B[1] * y) / h);
      }
    }
    return best;
  };
  // log10 r from −4 to 0
  const L = Array.from({ length: 81 }, (_, i) => -4 + i * 0.05);
  const vals = L.map((l) => ratio(10 ** l));
  const cap = (v: number) => Math.min(v, 6);
  const r = 10 ** (-k / 5);
  const here = ratio(r);
  return (
    <Viz label="Does the remainder vanish faster than h?">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((q) => ({ value: q, label: EX[q].name }))} />
        <Stepper label="radius r" value={k} min={0} max={20} onChange={setK} format={(v) => `10^${fmt(-v / 5, 1)}`} />
      </Controls>
      <Plot xmin={-4} xmax={0} ymin={0} ymax={6} width={460} height={280} label={`The largest value of |f(h) − f(0) − Bh| / |h| on the circle |h| = r, against log₁₀ r, for f = ${ex.name}.`}>
        {(s) => (
          <>
            <polyline points={L.map((l, i) => `${s.x(l)},${s.y(cap(vals[i]))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <circle cx={s.x(Math.log10(r))} cy={s.y(cap(here))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>{`With B = [${ex.B[0]} ${ex.B[1]}], the largest ratio on |h| = ${fmt(r, 5)} is ${fmt(here, 4)}. ${ex.note}`}</Readout>
    </Viz>
  );
}
