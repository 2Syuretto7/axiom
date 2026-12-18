"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "rat" | "osc" | "root";
const FN: Record<Key, { name: string; f: (x: number) => number; L: number; N: (e: number) => number }> = {
  rat: { name: "(2x² + x)/(x² + 1) → 2", f: (x) => (2 * x * x + x) / (x * x + 1), L: 2, N: (e) => (1 + 2) / e },
  osc: { name: "(sin x)/x → 0", f: (x) => Math.sin(x) / x, L: 0, N: (e) => 1 / e },
  root: { name: "√(x² + x) − x → 1/2", f: (x) => Math.sqrt(x * x + x) - x, L: 0.5, N: (e) => 1 / (4 * e) },
};
const EPS = [0.5, 0.2, 0.1, 0.05, 0.02];

/** Limits at infinity: for each band of half-width ε there is an N beyond which the graph stays inside. */
export function InfinityBand() {
  const [key, setKey] = useState<Key>("rat");
  const [ei, setEi] = useState(0);
  const F = FN[key];
  const eps = EPS[ei];
  const N = F.N(eps);
  const xmax = Math.max(12, Math.ceil(N * 1.5));
  return (
    <Viz label="limits at infinity">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(i) => String(EPS[i])} />
      </Controls>
      <Plot xmin={0} xmax={xmax} ymin={F.L - 1.5} ymax={F.L + 1.5} width={460} height={280} label={`Graph of ${F.name} with the band of half-width ${eps} and the cut-off N = ${fmt(N, 2)}.`}>
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(F.L + eps)} width={s.x(xmax) - s.x(0)} height={s.y(F.L - eps) - s.y(F.L + eps)} fill="var(--success)" opacity={0.13} />
            <rect x={s.x(N)} y={s.y(F.L + 1.5)} width={s.x(xmax) - s.x(N)} height={s.y(F.L - 1.5) - s.y(F.L + 1.5)} fill="var(--link)" opacity={0.08} />
            <line x1={s.x(N)} x2={s.x(N)} y1={s.y(F.L - 1.5)} y2={s.y(F.L + 1.5)} stroke="var(--link)" />
            <path d={curve(F.f, 0.01, xmax, s, 800)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ε = {eps} · N = {fmt(N, 2)} (from the proof in the lesson) · for x &gt; N, |f(x) − {F.L}| &lt; ε
      </p>
      <Readout>{`To the right of the line x = N the graph never leaves the band. Halve ε and the proof's N grows${key === "root" ? " (here like 1/(4ε))" : " (here like 1/ε)"}, but there is always one.`}</Readout>
    </Viz>
  );
}
