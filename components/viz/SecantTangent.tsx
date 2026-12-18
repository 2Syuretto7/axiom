"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "cube" | "sqrt" | "recip" | "sin";
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; slope: number; slopeText: string; win: [number, number, number, number] }> = {
  sq: { name: "x²", f: (x) => x * x, a: 1, slope: 2, slopeText: "2", win: [-1, 3, -1, 6] },
  cube: { name: "x³", f: (x) => x ** 3, a: 1, slope: 3, slopeText: "3", win: [-1, 2.5, -2, 8] },
  sqrt: { name: "√x", f: (x) => (x >= 0 ? Math.sqrt(x) : NaN), a: 4, slope: 0.25, slopeText: "1/4", win: [-0.5, 9, -0.5, 3.5] },
  recip: { name: "1/x", f: (x) => 1 / x, a: 1, slope: -1, slopeText: "−1", win: [0, 3.5, -0.5, 3] },
  sin: { name: "sin x", f: Math.sin, a: 0, slope: 1, slopeText: "1", win: [-2.5, 2.5, -1.5, 1.5] },
};
const HS = [1, 0.5, 0.25, 0.1, 0.01, 0.001, -0.001, -0.01, -0.1, -0.25, -0.5, -1];

/** A secant line through P = (a, f(a)) and Q = (a + h, f(a + h)) turning into the tangent as h shrinks. */
export function SecantTangent({ fn }: Record<string, string>) {
  const [key, setKey] = useState<Key>((fn as Key) in FN ? (fn as Key) : "sq");
  const [hi, setHi] = useState(0);
  const F = FN[key];
  const h = HS[hi];
  const a = F.a;
  const fa = F.f(a);
  const fq = F.f(a + h);
  const m = (fq - fa) / h;
  const [x0, x1, y0, y1] = F.win;
  return (
    <Viz label="secant to tangent">
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(k) => {
            setKey(k);
            setHi(0);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: `f(x) = ${FN[k].name}` }))}
        />
      </Controls>
      <Controls>
        <Stepper label="h" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(i) => fmt(HS[i], 4)} />
      </Controls>
      <p className="mono-line">
        P = ({fmt(a)}, {fmt(fa)}) · Q = ({fmt(a + h, 4)}, {fmt(fq, 5)}) · <span className="hot">slope of PQ = {fmt(m, 6)}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={460} height={360} label={`Graph of ${F.name}, the secant through P and Q with slope ${fmt(m, 6)}, and the tangent at P, dashed, with slope ${F.slopeText}.`}>
        {(s) => (
          <>
            <path d={curve(F.f, x0, x1, s, 500)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <path d={curve((x) => fa + F.slope * (x - a), x0, x1, s)} fill="none" stroke="var(--success)" strokeWidth={1.5} strokeDasharray="6 5" />
            <path d={curve((x) => fa + m * (x - a), x0, x1, s)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
            <circle cx={s.x(a)} cy={s.y(fa)} r={4.5} fill="var(--link)" />
            <circle cx={s.x(a + h)} cy={s.y(fq)} r={4.5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Secant slope (f(a + h) − f(a))/h = ${fmt(m, 6)}. The tangent (dashed) has slope ${F.slopeText}; the gap is ${fmt(m - F.slope, 6)}. `}
        {Math.abs(h) <= 0.01 ? "Q is now so close to P that the secant and the tangent are indistinguishable on screen." : "Make h smaller, from either side, and watch the secant swing onto the tangent."}
      </Readout>
    </Viz>
  );
}
