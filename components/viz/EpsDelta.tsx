"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "ex" | "sq";
const FN: Record<
  Key,
  { name: string; f: (x: number) => number; c: number; L: number; rule: (e: number) => number; ruleName: string; box: [number, number, number, number] }
> = {
  ex: {
    name: "(2x² − 5x − 3)/(x − 3) near 3",
    f: (x) => (2 * x * x - 5 * x - 3) / (x - 3),
    c: 3,
    L: 7,
    rule: (e) => e / 2,
    ruleName: "δ = ε/2",
    box: [1, 5, 3, 11],
  },
  sq: {
    name: "x² near 2",
    f: (x) => x * x,
    c: 2,
    L: 4,
    rule: (e) => Math.min(1, e / 5),
    ruleName: "δ = min(1, ε/5)",
    box: [0, 4, 0, 8],
  },
};
const EPS = [2, 1, 0.5, 0.25, 0.1];
const DEL = [1.5, 1, 0.75, 0.5, 0.25, 0.1, 0.05, 0.02];

/** The ε–δ game for a limit of a function: the sceptic picks ε, you pick δ, and every x within δ of c (other than c) must land within ε of L. */
export function EpsDelta() {
  const [key, setKey] = useState<Key>("ex");
  const [ei, setEi] = useState(1);
  const [di, setDi] = useState(1);
  const q = FN[key];
  const eps = EPS[ei];
  const del = DEL[di];
  // Both functions are strictly monotonic on each side of c, so on the open window the gap |f(x) − L|
  // stays strictly below its values at the two ends: δ wins exactly when both ends are within ε.
  const sup = Math.max(Math.abs(q.f(q.c - del) - q.L), Math.abs(q.f(q.c + del) - q.L));
  const wins = sup <= eps + 1e-12;
  const [x0, x1, y0, y1] = q.box;
  const best = q.rule(eps);
  return (
    <Viz>
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(i) => String(EPS[i])} />
        <Stepper label="δ" value={di} min={0} max={DEL.length - 1} onChange={setDi} format={(i) => String(DEL[i])} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={420} height={340} label={`The graph of ${q.name}, the band L ± ε across it and the window c ± δ`}>
        {(s) => {
          const pts = (a: number, b: number) =>
            Array.from({ length: 300 }, (_, i) => a + ((b - a) * i) / 299)
              .filter((x) => Math.abs(x - q.c) > 1e-6)
              .map((x) => `${s.x(x).toFixed(1)},${s.y(q.f(x)).toFixed(1)}`)
              .join(" ");
          return (
            <>
              <rect x={s.x(x0)} y={s.y(q.L + eps)} width={s.x(x1) - s.x(x0)} height={s.y(q.L - eps) - s.y(q.L + eps)} fill="var(--success)" opacity={0.14} />
              <rect x={s.x(q.c - del)} y={s.y(y1)} width={s.x(q.c + del) - s.x(q.c - del)} height={s.y(y0) - s.y(y1)} fill="var(--link)" opacity={0.1} />
              <polyline points={pts(x0, x1)} fill="none" stroke="currentColor" opacity={0.35} strokeWidth={2} />
              <polyline points={pts(q.c - del, q.c + del)} fill="none" stroke={wins ? "var(--success)" : "var(--error)"} strokeWidth={3} />
              <circle cx={s.x(q.c)} cy={s.y(q.L)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />
            </>
          );
        }}
      </Plot>
      <p className="mono-line">
        0 &lt; |x − {q.c}| &lt; {del} → |f(x) − {q.L}| &lt; {eps} ?
      </p>
      <Readout>
        {wins
          ? `This δ wins: every x in the window, other than ${q.c} itself, gives f(x) within ${eps} of ${q.L}. The gap |f(x) − ${q.L}| stays below ${fmt(sup)}, its value at the ends of the window.`
          : `This δ loses: near the ends of the window f(x) gets almost ${fmt(sup)} away from ${q.L}, more than ${eps}.`}{" "}
        {`The proof's rule, ${q.ruleName}, gives δ = ${fmt(best)} for this ε, and any smaller δ wins too.`}
        {key === "ex" ? " The open circle is the hole at x = 3, where f is undefined: the limit never looks at f(3)." : ""}
      </Readout>
    </Viz>
  );
}
