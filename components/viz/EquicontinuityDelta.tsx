"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "shift" | "freq" | "power" | "lip";

const EX: Record<Key, { name: string; xmin: number; xmax: number; ymin: number; ymax: number; f: (x: number, n: number) => number; note: string }> = {
  shift: { name: "sin(x + n) on [0, 2π]", xmin: 0, xmax: 2 * Math.PI, ymin: -1.3, ymax: 1.3, f: (x, n) => Math.sin(x + n), note: "Every member is 1-Lipschitz, so δ = ε works for all of them: the family is equicontinuous." },
  freq: { name: "sin(nx) on [0, 2π]", xmin: 0, xmax: 2 * Math.PI, ymin: -1.3, ymax: 1.3, f: (x, n) => Math.sin(n * x), note: "The n-th member needs δ of order ε/n. No single δ serves the whole family, which is uniformly bounded but not equicontinuous." },
  power: { name: "xⁿ on [0, 1]", xmin: 0, xmax: 1, ymin: -0.1, ymax: 1.1, f: (x, n) => Math.pow(x, n), note: "Near x = 1 the members get steeper without bound, so the best common δ shrinks to 0: not equicontinuous on [0, 1]." },
  lip: { name: "sin(nx)/n on [0, 2π]", xmin: 0, xmax: 2 * Math.PI, ymin: -1.3, ymax: 1.3, f: (x, n) => Math.sin(n * x) / n, note: "Each member has derivative cos(nx), bounded by 1, so the family is 1-Lipschitz and equicontinuous, although the frequencies grow." },
};

/** Rudin 7.22 and Pugh section 4.3: a family is equicontinuous when one δ serves every member for a given ε. The readout computes, for the first N members, the largest δ (on a grid) that works for all of them. */
export function EquicontinuityDelta() {
  const [key, setKey] = useState<Key>("freq");
  const [N, setN] = useState(4);
  const [e100, setE100] = useState(20);
  const eps = e100 / 100;
  const ex = EX[key];
  const M = 400;
  const xs = Array.from({ length: M + 1 }, (_, i) => ex.xmin + ((ex.xmax - ex.xmin) * i) / M);
  const deltaFor = (n: number) => {
    const fine = 1500;
    const h = (ex.xmax - ex.xmin) / fine;
    const vals = Array.from({ length: fine + 1 }, (_, i) => ex.f(ex.xmin + i * h, n));
    for (let k = 1; k <= fine; k++) {
      for (let i = 0; i + k <= fine; i++) {
        if (Math.abs(vals[i + k] - vals[i]) >= eps) return (k - 1) * h;
      }
    }
    return ex.xmax - ex.xmin;
  };
  const deltas = Array.from({ length: N }, (_, i) => deltaFor(i + 1));
  const common = Math.min(...deltas);
  return (
    <Viz label="Equicontinuity: one δ for the whole family">
      <Controls>
        <Choice label="Family" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="members N" value={N} min={1} max={12} onChange={setN} />
        <Stepper label="ε" value={e100} min={5} max={50} step={5} onChange={setE100} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={ex.xmin} xmax={ex.xmax} ymin={ex.ymin} ymax={ex.ymax} width={480} height={280} label={`The first ${N} members of the family ${ex.name}.`}>
        {(s) => (
          <>
            {Array.from({ length: N }, (_, j) => (
              <polyline key={j} points={xs.map((x) => `${s.x(x)},${s.y(ex.f(x, j + 1))}`).join(" ")} fill="none" stroke={j === N - 1 ? "var(--error)" : "var(--link)"} strokeWidth={j === N - 1 ? 1.8 : 1} opacity={j === N - 1 ? 1 : 0.45} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`For ε = ${fmt(eps, 2)}, the largest δ with |f(x) − f(y)| < ε whenever |x − y| ≤ δ is ${fmt(deltas[N - 1], 4)} for the newest member (red) and ${fmt(common, 4)} for all ${N} members together. ${ex.note}`}
      </Readout>
    </Viz>
  );
}
