"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "abs" | "cbrt" | "wig";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; note: string }> = {
  sq: { name: "x² at a = 1", f: (x) => x * x, a: 1, note: "The slopes from both sides settle on the same number, 2: the derivative exists." },
  abs: { name: "|x| at a = 0", f: (x) => Math.abs(x), a: 0, note: "From the right every slope is 1, from the left every slope is −1. The two one-sided limits differ, so |x| has no derivative at 0: a corner." },
  cbrt: { name: "∛x at a = 0", f: (x) => Math.cbrt(x), a: 0, note: "The slope is h^(−2/3), which grows without bound: the tangent line is vertical, and there is no derivative." },
  wig: { name: "x² sin(1/x) at a = 0", f: (x) => (x === 0 ? 0 : x * x * Math.sin(1 / x)), a: 0, note: "The quotient is h sin(1/h), squeezed between −|h| and |h|. The graph wiggles infinitely often, yet the derivative at 0 exists and is 0." },
};
const H = [1, 0.5, 0.2, 0.1, 0.05, 0.01, 0.001];

/** Secant slopes (f(a + h) − f(a))/h from both sides, as h shrinks. */
export function SecantZoom() {
  const [key, setKey] = useState<Key>("sq");
  const [hi, setHi] = useState(0);
  const F = FN[key];
  const h = H[hi];
  const q = (t: number) => (F.f(F.a + t) - F.f(F.a)) / t;
  const qr = q(h);
  const ql = q(-h);
  const w = Math.max(1.2 * h, 0.05);
  const fa = F.f(F.a);
  const ys = [F.f(F.a - w), F.f(F.a + w), fa];
  const span = Math.max(Math.max(...ys) - Math.min(...ys), w) * 0.8;
  return (
    <Viz label="secants becoming a tangent">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setHi(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="h" value={hi} min={0} max={H.length - 1} onChange={setHi} format={(i) => String(H[i])} />
      </Controls>
      <Plot xmin={F.a - w} xmax={F.a + w} ymin={fa - span} ymax={fa + span} width={460} height={300} label={`Graph of ${F.name} with the secants through a ± ${h}.`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.a - w, F.a + w, s, 1200)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve((x) => fa + qr * (x - F.a), F.a - w, F.a + w, s, 2)} fill="none" stroke="var(--success)" strokeWidth={1.5} />
            <path d={curve((x) => fa + ql * (x - F.a), F.a - w, F.a + w, s, 2)} fill="none" stroke="var(--link)" strokeWidth={1.5} strokeDasharray="5 4" />
            <circle cx={s.x(F.a)} cy={s.y(fa)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        slope from the right, h = {h}: {fmt(qr, 5)} · from the left, h = −{h}: {fmt(ql, 5)}
      </p>
      <Readout>{hi < H.length - 1 ? `Shrink h and watch the two slopes. ${hi >= 3 ? F.note : ""}` : F.note}</Readout>
    </Viz>
  );
}
