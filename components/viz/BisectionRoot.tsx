"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cubic" | "cos" | "quint";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; b: number }> = {
  cubic: { name: "x³ − x − 1 on [1, 2]", f: (x) => x ** 3 - x - 1, a: 1, b: 2 },
  cos: { name: "cos x − x on [0, 1]", f: (x) => Math.cos(x) - x, a: 0, b: 1 },
  quint: { name: "x⁵ + x − 1 on [0, 1]", f: (x) => x ** 5 + x - 1, a: 0, b: 1 },
};

/** The bisection proof of the intermediate value theorem, run as an algorithm. */
export function BisectionRoot() {
  const [key, setKey] = useState<Key>("cubic");
  const [n, setN] = useState(0);
  const F = FN[key];
  let lo = F.a;
  let hi = F.b;
  const sLo = Math.sign(F.f(lo));
  for (let i = 0; i < n; i++) {
    const m = (lo + hi) / 2;
    if (Math.sign(F.f(m)) === sLo) lo = m;
    else hi = m;
  }
  const pad = (F.b - F.a) * 0.1;
  const ys = [F.f(F.a), F.f(F.b)];
  return (
    <Viz label="bisection">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setN(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="Steps" value={n} min={0} max={30} onChange={setN} />
      </Controls>
      <Plot xmin={F.a - pad} xmax={F.b + pad} ymin={Math.min(...ys) - 0.3} ymax={Math.max(...ys) + 0.3} width={460} height={280} label={`Graph of ${F.name}; the root is trapped in [${fmt(lo, 6)}, ${fmt(hi, 6)}].`}>
        {(s) => (
          <>
            <rect x={s.x(lo)} y={s.y(Math.max(...ys) + 0.3)} width={Math.max(1.5, s.x(hi) - s.x(lo))} height={s.y(Math.min(...ys) - 0.3) - s.y(Math.max(...ys) + 0.3)} fill="var(--link)" opacity={0.15} />
            <path d={curve(F.f, F.a - pad, F.b + pad, s, 500)} fill="none" stroke="currentColor" strokeWidth={2} />
            <circle cx={s.x(lo)} cy={s.y(F.f(lo))} r={4} fill="var(--error)" />
            <circle cx={s.x(hi)} cy={s.y(F.f(hi))} r={4} fill="var(--success)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        [{fmt(lo, 9)}, {fmt(hi, 9)}] · f(left) = {fmt(F.f(lo), 6)} · f(right) = {fmt(F.f(hi), 6)} · width {((hi - lo)).toExponential(2)}
      </p>
      <Readout>
        {`Each step halves the interval and keeps the half where f still changes sign. After ${n} steps the width is (b − a)/2^${n}. The left ends increase, the right ends decrease, and both close in on one number; continuity forces f to be 0 there.`}
      </Readout>
    </Viz>
  );
}
