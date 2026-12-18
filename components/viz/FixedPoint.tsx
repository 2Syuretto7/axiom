"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cos" | "sq" | "wave" | "jump";
const FN: Record<Key, { name: string; f: (x: number) => number; cont: boolean }> = {
  cos: { name: "cos x", f: (x) => Math.cos(x), cont: true },
  sq: { name: "1 − x²", f: (x) => 1 - x * x, cont: true },
  wave: { name: "0.5 + 0.45 sin 9x", f: (x) => 0.5 + 0.45 * Math.sin(9 * x), cont: true },
  jump: { name: "a jump: 0.9 then 0.1", f: (x) => (x < 0.5 ? 0.9 : 0.1), cont: false },
};

/** Spivak's Problem 7-11: a continuous f from [0, 1] to [0, 1] must meet the diagonal. */
export function FixedPoint() {
  const [key, setKey] = useState<Key>("cos");
  const F = FN[key];
  const g = (x: number) => F.f(x) - x;
  const roots: number[] = [];
  const N = 4000;
  for (let i = 0; i < N; i++) {
    const x0 = i / N;
    const x1 = (i + 1) / N;
    if (F.cont && g(x0) === 0) roots.push(x0);
    else if (F.cont && g(x0) * g(x1) < 0) roots.push((x0 + x1) / 2);
  }
  if (F.cont && g(1) === 0) roots.push(1);
  return (
    <Viz label="fixed points">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.05} width={360} height={360} label={`The unit square, its diagonal y = x, and the graph of ${F.name}; ${roots.length} fixed points.`}>
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(1)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill="none" stroke="currentColor" opacity={0.5} />
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(1)} y2={s.y(1)} stroke="var(--link)" strokeDasharray="5 4" />
            <path d={curve(F.f, 0, 1, s, 800, 1e4, F.cont ? Infinity : 0.3)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            {roots.map((r, i) => (
              <circle key={i} cx={s.x(r)} cy={s.y(F.f(r))} r={5} fill="var(--success)" />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        g(x) = f(x) − x · g(0) = {fmt(g(0))} ≥ 0 · g(1) = {fmt(g(1))} ≤ 0 · fixed points: {roots.length ? roots.map((r) => fmt(r)).join(", ") : "none"}
      </p>
      <Readout>
        {F.cont
          ? `g(0) = f(0) ≥ 0 and g(1) = f(1) − 1 ≤ 0, so by the intermediate value theorem g has a zero: a point where f(x) = x. The graph must cross the diagonal at least once; this one does so ${roots.length} time${roots.length === 1 ? "" : "s"}.`
          : "This f maps [0, 1] into [0, 1] but jumps across the diagonal without touching it. Continuity is exactly what the theorem needs."}
      </Readout>
    </Viz>
  );
}
