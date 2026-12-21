"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "root" | "sine" | "jump";
const EX: Record<Key, { name: string; alpha: (t: number) => number; f: (t: number) => number; note: string }> = {
  root: {
    name: "α(t) = t², f(t) = t",
    alpha: (t) => t * t,
    f: (t) => t,
    note: "At b = 1 the two integrals are 2/3 and 1/3.",
  },
  sine: {
    name: "α(t) = sin(πt/2), f(t) = t³",
    alpha: (t) => Math.sin((Math.PI * t) / 2),
    f: (t) => t * t * t,
    note: "Neither integral is pleasant by hand, but their sum is always f(b)α(b).",
  },
  jump: {
    name: "α jumps by ½ at t = ½, f(t) = t",
    alpha: (t) => t / 2 + (t >= 0.5 ? 0.5 : 0),
    f: (t) => t,
    note: "The jump of α is a horizontal segment of the curve. It adds the strip f(½) × ½ to ∫ f dα and nothing to ∫ α df, which is still the area to the left of the curve.",
  },
};

/** Apostol 7.6 and Rudin exercise 6.17: ∫ f dα + ∫ α df = f(b)α(b) − f(a)α(a). The curve t ↦ (α(t), f(t)) splits the rectangle [0, α(b)] × [0, f(b)] into the area below it, ∫ f dα, and the area to its left, ∫ α df. */
export function PartsSymmetry() {
  const [key, setKey] = useState<Key>("root");
  const [b, setB] = useState(1);
  const { alpha, f, note } = EX[key];
  const N = 2000;
  let s1 = 0;
  let s2 = 0;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = (b * i) / N;
    pts.push([alpha(t), f(t)]);
    if (i > 0) {
      const t0 = (b * (i - 1)) / N;
      const m = (t0 + t) / 2;
      s1 += f(m) * (alpha(t) - alpha(t0));
      s2 += alpha(m) * (f(t) - f(t0));
    }
  }
  const A = alpha(b);
  const F = f(b);
  return (
    <Viz label="Integration by parts as a symmetry">
      <Controls>
        <Choice label="Pair" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="b" value={b} min={0.1} max={1} step={0.05} onChange={setB} format={(v) => fmt(v, 2)} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.1} ymin={-0.05} ymax={1.1} width={420} height={400} label={`The curve t ↦ (α(t), f(t)) for ${EX[key].name} and 0 ≤ t ≤ ${fmt(b, 2)}. The area below it is ∫ f dα, the area to its left is ∫ α df.`}>
        {(s) => {
          const curve = pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
          const below = `${s.x(0)},${s.y(0)} ${curve} ${s.x(A)},${s.y(0)}`;
          const left = `${s.x(0)},${s.y(0)} ${curve} ${s.x(0)},${s.y(F)}`;
          return (
            <>
              <polygon points={below} fill="var(--link)" opacity={0.25} />
              <polygon points={left} fill="var(--success)" opacity={0.25} />
              <rect x={s.x(0)} y={s.y(F)} width={s.x(A) - s.x(0)} height={s.y(0) - s.y(F)} fill="none" stroke="currentColor" strokeDasharray="4 3" opacity={0.6} />
              <polyline points={curve} fill="none" stroke="var(--error)" strokeWidth={2} />
              <text x={s.x(1.05)} y={s.y(0) - 6} fontSize={11} fill="currentColor" textAnchor="end">α</text>
              <text x={s.x(0) + 6} y={s.y(1.05)} fontSize={11} fill="currentColor">f</text>
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Blue area ∫₀ᵇ f dα = ${fmt(s1, 4)}. Green area ∫₀ᵇ α df = ${fmt(s2, 4)}. Sum = ${fmt(s1 + s2, 4)}, and f(b)α(b) − f(0)α(0) = ${fmt(F * A, 4)}. ${note}`}
      </Readout>
    </Viz>
  );
}
