"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "cos" | "cube" | "jump" | "three";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; b: number; ymin: number; ymax: number; continuous: boolean; brk?: number }> = {
  cos: { name: "x − cos x", f: (x) => x - Math.cos(x), a: 0, b: Math.PI / 2, ymin: -1.3, ymax: 1.8, continuous: true },
  cube: { name: "cos t − t³", f: (t) => Math.cos(t) - t ** 3, a: 0, b: 1, ymin: -0.6, ymax: 1.2, continuous: true },
  three: { name: "x³ − x", f: (x) => x ** 3 - x, a: -2, b: 2, ymin: -6.5, ymax: 6.5, continuous: true },
  jump: { name: "jump: x − 1 (x < 1), x + 1 (x ≥ 1), shifted", f: (x) => (x < 1 ? x - 1.5 : x + 0.5), a: 0, b: 2, ymin: -2, ymax: 3, continuous: false, brk: 1 },
};

/** Bisection: halve the interval, keep the half where the sign changes, and trap a zero. */
export function Ivt() {
  const [key, setKey] = useState<Key>("cos");
  const [steps, setSteps] = useState(0);
  const F = FN[key];
  let lo = F.a;
  let hi = F.b;
  const log: string[] = [];
  for (let i = 0; i < steps; i++) {
    const m = (lo + hi) / 2;
    const fm = F.f(m);
    if (Math.sign(fm) === Math.sign(F.f(lo))) lo = m;
    else hi = m;
    log.push(`f(${fmt(m, 4)}) = ${fmt(fm, 4)}`);
  }
  const pad = (F.b - F.a) * 0.08;
  const fa = F.f(F.a);
  const fb = F.f(F.b);
  return (
    <Viz label="intermediate values and bisection">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setSteps(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="halvings" value={steps} min={0} max={14} onChange={setSteps} />
      </Controls>
      <p className="mono-line">
        f({fmt(F.a, 3)}) = {fmt(fa, 4)} · f({fmt(F.b, 3)}) = {fmt(fb, 4)} · <span className="hot">zero trapped in [{fmt(lo, 5)}, {fmt(hi, 5)}]</span>
      </p>
      <Plot xmin={F.a - pad} xmax={F.b + pad} ymin={F.ymin} ymax={F.ymax} width={460} height={320} label={`Graph of ${F.name} on [${fmt(F.a, 3)}, ${fmt(F.b, 3)}] with the current interval [${fmt(lo, 5)}, ${fmt(hi, 5)}] shaded.`}>
        {(s) => (
          <>
            <rect x={s.x(lo)} y={s.y(F.ymax)} width={Math.max(1, s.x(hi) - s.x(lo))} height={s.y(F.ymin) - s.y(F.ymax)} fill="var(--link)" opacity={0.12} />
            {F.brk !== undefined ? (
              <>
                <path d={curve(F.f, F.a - pad, F.brk - 1e-9, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve(F.f, F.brk, F.b + pad, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              </>
            ) : (
              <path d={curve(F.f, F.a - pad, F.b + pad, s, 500)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            )}
            <circle cx={s.x(F.a)} cy={s.y(fa)} r={4} fill={fa < 0 ? "var(--error)" : "var(--success)"} />
            <circle cx={s.x(F.b)} cy={s.y(fb)} r={4} fill={fb < 0 ? "var(--error)" : "var(--success)"} />
          </>
        )}
      </Plot>
      <Readout>
        {steps === 0
          ? `The end values have opposite signs.${F.continuous ? " The function is continuous, so the intermediate value theorem promises a zero in between. Halve the interval to trap it." : " But this function jumps at x = 1, so the theorem promises nothing. Halve and see."}`
          : F.continuous
            ? `${log[log.length - 1]}. Keeping the half where the sign changes, the zero is in an interval of width ${fmt(hi - lo, 6)}. Each halving gains about one binary digit of accuracy.`
            : `The intervals shrink onto x = 1, where the graph jumps over 0 without ever taking that value. Without continuity, opposite signs do not guarantee a zero.`}
      </Readout>
    </Viz>
  );
}
