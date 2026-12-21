"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "poly" | "bump" | "tilt";
const FUNCS: Record<Key, { name: string; f: (x: number, y: number) => number; total: string }> = {
  poly: { name: "f = x + y²", f: (x, y) => x + y * y, total: "5/6" },
  bump: { name: "f = sin πx · sin πy", f: (x, y) => Math.sin(Math.PI * x) * Math.sin(Math.PI * y), total: "4/π²" },
  tilt: { name: "f = x e^(xy)", f: (x, y) => x * Math.exp(x * y), total: "e − 2" },
};

const simpson = (g: (t: number) => number, n = 200) => {
  const h = 1 / n;
  let s = g(0) + g(1);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i * h);
  return (s * h) / 3;
};

/** Munkres section 12 (Fubini's theorem, Theorem 12.2 and Corollary 12.4): for f continuous on [0, 1]², integrate each vertical slice y ↦ f(x, y) to get I(x); then the integral of f over the square is the integral of I over [0, 1]. */
export function FubiniSlices() {
  const [key, setKey] = useState<Key>("poly");
  const [x100, setX] = useState(40);
  const F = FUNCS[key];
  const x0 = x100 / 100;
  const slice = (y: number) => F.f(x0, y);
  const I = (x: number) => simpson((y) => F.f(x, y), 60);
  const Ix = I(x0);
  const total = simpson(I, 60);
  const top = key === "tilt" ? 2.8 : 2.1;
  return (
    <Viz label="Integrating slice by slice">
      <Controls>
        <Choice<Key> label="Function" value={key} onChange={setKey} options={(Object.keys(FUNCS) as Key[]).map((k) => ({ value: k, label: FUNCS[k].name }))} />
        <Stepper label="slice at x" value={x100} min={0} max={100} step={5} onChange={setX} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={top} width={320} height={200} label={`The slice y ↦ f(${fmt(x0, 2)}, y), with the area under it shaded: I(${fmt(x0, 2)}) = ${fmt(Ix, 4)}.`}>
        {(s) => (
          <>
            <path d={`${curve(slice, 0, 1, s)}L${s.x(1)},${s.y(0)}L${s.x(0)},${s.y(0)}Z`} fill="var(--link)" opacity={0.2} />
            <path d={curve(slice, 0, 1, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={1} ymin={0} ymax={top} width={320} height={200} label={`The function x ↦ I(x), the integral of the slice at x, with the current x marked. Its integral is the integral of f over the square.`}>
        {(s) => (
          <>
            <path d={`${curve(I, 0, 1, s, 80)}L${s.x(1)},${s.y(0)}L${s.x(0)},${s.y(0)}Z`} fill="var(--success)" opacity={0.2} />
            <path d={curve(I, 0, 1, s, 80)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(0)} y2={s.y(Ix)} stroke="var(--error)" strokeWidth={2} />
            <circle cx={s.x(x0)} cy={s.y(Ix)} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>{`The slice at x = ${fmt(x0, 2)} has area I(x) = ${fmt(Ix, 4)}, which is the height of the second graph there. The area under the second graph is ${fmt(total, 4)}, the integral of ${F.name} over the unit square, exactly ${F.total}.`}</Readout>
    </Viz>
  );
}
