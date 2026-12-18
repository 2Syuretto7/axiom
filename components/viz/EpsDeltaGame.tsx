"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "lin" | "sq1" | "sq2" | "sqrt" | "jump";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; L: number; span: number; ymin: number; ymax: number; brk?: boolean }> = {
  lin: { name: "3x − 2 at a = 2", f: (x) => 3 * x - 2, a: 2, L: 4, span: 1, ymin: 0.5, ymax: 7.5 },
  sq1: { name: "x² at a = 1", f: (x) => x * x, a: 1, L: 1, span: 1, ymin: -0.3, ymax: 3.5 },
  sq2: { name: "x² at a = 2", f: (x) => x * x, a: 2, L: 4, span: 1, ymin: 0.5, ymax: 8.5 },
  sqrt: { name: "√x at a = 9", f: (x) => Math.sqrt(Math.max(0, x)), a: 9, L: 3, span: 4, ymin: 2, ymax: 4 },
  jump: { name: "|x|/x at a = 0 (claim L = 1)", f: (x) => (x < 0 ? -1 : 1), a: 0, L: 1, span: 1, ymin: -1.6, ymax: 1.6, brk: true },
};
const EPS = [1, 0.5, 0.2, 0.1, 0.05, 0.01];
const DEL = [1, 0.5, 0.3, 0.2, 0.1, 0.05, 0.03, 0.02, 0.01, 0.005, 0.003, 0.002, 0.001];

/** The epsilon-delta game: the challenger picks a band, you answer with a strip. */
export function EpsDeltaGame() {
  const [key, setKey] = useState<Key>("lin");
  const [ei, setEi] = useState(1);
  const [di, setDi] = useState(0);
  const F = FN[key];
  const eps = EPS[ei];
  const del = Math.min(DEL[di], F.span * 0.999);
  // Check the strip numerically: worst |f(x) − L| over 0 < |x − a| < δ.
  let worst = 0;
  const N = 2000;
  for (let i = 1; i < N; i++) {
    const t = (i / N) * del;
    for (const x of [F.a - t, F.a + t]) {
      const d = Math.abs(F.f(x) - F.L);
      if (d > worst) worst = d;
    }
  }
  const pass = worst < eps;
  const lo = F.a - F.span;
  const hi = F.a + F.span;
  return (
    <Viz label="the epsilon-delta game">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setDi(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="ε" value={ei} min={0} max={EPS.length - 1} onChange={setEi} format={(i) => String(EPS[i])} />
        <Stepper label="δ" value={di} min={0} max={DEL.length - 1} onChange={setDi} format={(i) => String(Math.min(DEL[i], F.span * 0.999) === DEL[i] ? DEL[i] : fmt(Math.min(DEL[i], F.span * 0.999), 3))} />
      </Controls>
      <p className="mono-line">
        band: {fmt(F.L - eps, 4)} &lt; y &lt; {fmt(F.L + eps, 4)} · strip: 0 &lt; |x − {F.a}| &lt; {fmt(del, 4)} · largest |f(x) − {F.L}| in strip = {fmt(worst, 4)} · <span className="hot">{pass ? "inside the band" : "escapes the band"}</span>
      </p>
      <Plot xmin={lo} xmax={hi} ymin={F.ymin} ymax={F.ymax} width={460} height={320} label={`Graph of ${F.name} with the band of half-width ${eps} around y = ${F.L} and the strip of half-width ${fmt(del, 4)} around x = ${F.a}.`}>
        {(s) => (
          <>
            <rect x={s.x(lo)} y={s.y(Math.min(F.ymax, F.L + eps))} width={s.x(hi) - s.x(lo)} height={s.y(Math.max(F.ymin, F.L - eps)) - s.y(Math.min(F.ymax, F.L + eps))} fill="var(--success)" opacity={0.13} />
            <rect x={s.x(F.a - del)} y={s.y(F.ymax)} width={Math.max(1, s.x(F.a + del) - s.x(F.a - del))} height={s.y(F.ymin) - s.y(F.ymax)} fill="var(--link)" opacity={0.13} />
            {F.brk ? (
              <>
                <path d={curve(F.f, lo, -1e-9, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
                <path d={curve(F.f, 1e-9, hi, s)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              </>
            ) : (
              <path d={curve(F.f, lo, hi, s, 500)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            )}
            <path d={curve(F.f, F.a - del, F.a + del, s, 300)} fill="none" stroke={pass ? "var(--success)" : "var(--error)"} strokeWidth={3.4} />
            <circle cx={s.x(F.a)} cy={s.y(F.L)} r={4.5} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.8} />
          </>
        )}
      </Plot>
      <Readout>
        {pass
          ? `You win this round: for every x in the strip other than ${F.a}, f(x) stays within ${eps} of ${F.L}. Now shrink ε and see whether you can always answer.`
          : F.brk
            ? `Points just left of 0 have f(x) = −1, a distance 2 from the claimed limit 1. No strip, however thin, avoids them, so once ε is less than 2 you cannot win. That is exactly what it means for the limit not to be 1 (and no other L does better).`
            : `Part of the graph over the strip leaves the band. Shrink δ until the highlighted piece of the graph fits inside the band.`}
      </Readout>
    </Viz>
  );
}
