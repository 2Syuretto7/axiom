"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "quad" | "wiggle" | "near";
const FN: Record<Key, { name: string; f: (x: number) => number }> = {
  quad: { name: "f(x) = 1 − x²", f: (x) => 1 - x * x },
  wiggle: { name: "f(x) = 0.3 + x sin(5/x)", f: (x) => (x === 0 ? 0.3 : 0.3 + x * Math.sin(5 / x)) },
  near: { name: "f(x) = x³ − x + 0.2", f: (x) => x ** 3 - x + 0.2 },
};

/** If f is continuous at a and f(a) > 0, then f > f(a)/2 on a whole interval around a. */
export function SignPersistence() {
  const [key, setKey] = useState<Key>("quad");
  const [a10, setA] = useState(0);
  const F = FN[key];
  const a = a10 / 10;
  const fa = F.f(a);
  // Largest δ (to 0.001) with f > f(a)/2 on (a − δ, a + δ), found by scanning.
  let delta = 0;
  if (fa > 0) {
    for (let d = 0.001; d <= 2; d += 0.001) {
      let ok = true;
      for (let k = 0; k <= 40 && ok; k++) {
        const t = (k / 40) * d;
        if (F.f(a - t) <= fa / 2 || F.f(a + t) <= fa / 2) ok = false;
      }
      if (!ok) break;
      delta = d;
    }
  }
  return (
    <Viz label="a positive value stays positive nearby">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="a" value={a10} min={-15} max={15} onChange={setA} format={(v) => fmt(v / 10)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-1.2} ymax={1.6} width={460} height={300} label={`Graph of ${F.name} near a = ${fmt(a)}, where f(a) = ${fmt(fa)}.`}>
        {(s) => (
          <>
            {fa > 0 ? <rect x={s.x(a - delta)} y={s.y(1.6)} width={Math.max(1, s.x(a + delta) - s.x(a - delta))} height={s.y(-1.2) - s.y(1.6)} fill="var(--link)" opacity={0.12} /> : null}
            {fa > 0 ? <line x1={s.x(-2)} x2={s.x(2)} y1={s.y(fa / 2)} y2={s.y(fa / 2)} stroke="var(--success)" strokeDasharray="4 4" /> : null}
            <path d={curve(F.f, -2, 2, s, 1200)} fill="none" stroke="currentColor" strokeWidth={2} />
            <circle cx={s.x(a)} cy={s.y(fa)} r={4.5} fill={fa > 0 ? "var(--success)" : "var(--error)"} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        f(a) = {fmt(fa)} · {fa > 0 ? <>f(x) &gt; f(a)/2 = {fmt(fa / 2)} for |x − a| &lt; {fmt(delta)}</> : "f(a) is not positive"}
      </p>
      <Readout>
        {fa > 0
          ? `Continuity with ε = f(a)/2 gives a δ such that f(x) > f(a) − ε = f(a)/2 > 0 for |x − a| < δ. Here the largest such δ is about ${fmt(delta)}. Move a towards a root and watch the safe interval shrink, but never vanish while f(a) > 0.`
          : "The theorem needs f(a) > 0 (or f(a) < 0, for the mirror image). Move a to a point where the graph is above the axis."}
      </Readout>
    </Viz>
  );
}
