"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "recip" | "sq" | "sqrt" | "sin";
const FN: Record<Key, { name: string; f: (x: number) => number; lo: number; hi: number; uniform: boolean }> = {
  recip: { name: "1/x on (0, 1]", f: (x) => 1 / x, lo: 0.02, hi: 1, uniform: false },
  sq: { name: "x² on [0, ∞) (shown to 6)", f: (x) => x * x, lo: 0, hi: 6, uniform: false },
  sqrt: { name: "√x on [0, 4]", f: (x) => Math.sqrt(x), lo: 0, hi: 4, uniform: true },
  sin: { name: "sin(1/x) on (0, 1]", f: (x) => Math.sin(1 / x), lo: 0.02, hi: 1, uniform: false },
};
const EPS = [0.5, 0.2, 0.1];

/** The δ that ε needs at each point: uniform continuity asks for one δ that serves every point. */
export function UniformDelta() {
  const [key, setKey] = useState<Key>("recip");
  const [ei, setEi] = useState(0);
  const F = FN[key];
  const eps = EPS[ei];
  // δ(x): the largest d (on a grid) with |f(y) − f(x)| < ε for |y − x| < d within the interval.
  const dAt = (x: number) => {
    let d = 0;
    for (let k = 1; k <= 400; k++) {
      const t = (k / 400) * (F.hi - F.lo);
      let ok = true;
      for (let j = 0; j <= 30 && ok; j++) {
        const u = (j / 30) * t;
        for (const y of [x - u, x + u]) if (y >= F.lo && y <= F.hi && Math.abs(F.f(y) - F.f(x)) >= eps) ok = false;
      }
      if (!ok) break;
      d = t;
    }
    return d;
  };
  const xs = Array.from({ length: 60 }, (_, i) => F.lo + ((i + 0.5) / 60) * (F.hi - F.lo));
  const ds = xs.map(dAt);
  const minD = Math.min(...ds);
  const maxD = Math.max(...ds);
  return (
    <Viz label="one δ for all points?">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(i) => String(EPS[i])} />
      </Controls>
      <Plot xmin={F.lo} xmax={F.hi} ymin={0} ymax={maxD * 1.1 || 1} width={460} height={240} label={`For ε = ${eps}, the largest δ that works at each point x of ${F.name}; the smallest over the points shown is ${fmt(minD, 4)}.`}>
        {(s) => (
          <>
            {xs.map((x, i) => (
              <rect key={i} x={s.x(x) - 2.5} y={s.y(ds[i])} width={5} height={s.y(0) - s.y(ds[i])} fill={ds[i] === minD ? "var(--error)" : "var(--link)"} opacity={0.7} />
            ))}
            <path d={curve(() => minD, F.lo, F.hi, s, 2)} stroke="var(--error)" strokeDasharray="4 4" fill="none" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ε = {eps} · largest δ at each sample point, as bars · smallest = {fmt(minD, 4)}
      </p>
      <Readout>
        {F.uniform
          ? `For √x on the closed interval [0, 4] the bars never shrink to nothing: one δ (any number up to about ${fmt(minD, 4)}) works at every point. That is uniform continuity, and the theorem of this lesson says every continuous function on a closed interval has it.`
          : `The bars shrink towards the ${key === "sq" ? "right" : "left"} end. On the part shown the smallest is ${fmt(minD, 4)}, but on the whole ${key === "sq" ? "half-line" : "interval (0, 1]"} they get as small as you like, so no single δ serves every point. The function is continuous, but not uniformly.`}
      </Readout>
    </Viz>
  );
}
