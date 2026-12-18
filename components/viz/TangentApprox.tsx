"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sqrt" | "sin" | "exp" | "recip";
const FN: Record<Key, { name: string; f: (x: number) => number; d: number; d2: number; a: number; win: [number, number, number, number] }> = {
  sqrt: { name: "√(1 + x) at a = 0", f: (x) => Math.sqrt(1 + x), d: 0.5, d2: -0.25, a: 0, win: [-1, 3, -0.2, 2.6] },
  sin: { name: "sin x at a = 0", f: Math.sin, d: 1, d2: 0, a: 0, win: [-2, 2, -1.6, 1.6] },
  exp: { name: "eˣ at a = 0", f: Math.exp, d: 1, d2: 1, a: 0, win: [-2, 2, -0.5, 5] },
  recip: { name: "1/x at a = 1", f: (x) => 1 / x, d: -1, d2: 2, a: 1, win: [0.2, 3, -0.5, 3] },
};
const HS = [1, 0.5, 0.25, 0.1, 0.05, 0.01];

/** A function and its linear approximation: the error shrinks like the square of the distance. */
export function TangentApprox() {
  const [key, setKey] = useState<Key>("sqrt");
  const [hi, setHi] = useState(0);
  const F = FN[key];
  const h = HS[hi];
  const a = F.a;
  const fa = F.f(a);
  const L = (x: number) => fa + F.d * (x - a);
  const x = a + h;
  const err = F.f(x) - L(x);
  const [x0, x1, y0, y1] = F.win;
  return (
    <Viz label="linear approximation and its error">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setHi(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="x − a" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(n) => String(HS[n])} />
      </Controls>
      <p className="mono-line">
        f(x) = {fmt(F.f(x), 7)} · L(x) = {fmt(L(x), 7)} · error = {fmt(err, 7)} · <span className="hot">error ÷ (x − a)² = {fmt(err / (h * h), 5)}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={440} height={300} label={`Graph of ${F.name} and its tangent line, with the gap at x = a + ${h} marked.`}>
        {(s) => (
          <>
            <path d={curve(L, x0, x1, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <path d={curve(F.f, x0, x1, s, 400)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(F.f(x))} y2={s.y(L(x))} stroke="var(--error)" strokeWidth={3} />
            <circle cx={s.x(a)} cy={s.y(fa)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {F.d2 === 0
          ? `Here f″(a) = 0, so the error is even smaller than quadratic: the ratio error ÷ (x − a)² itself goes to 0.`
          : `Each time x − a shrinks by a factor of 10, the error shrinks by about 100: the ratio error ÷ (x − a)² settles near f″(a)/2 = ${fmt(F.d2 / 2, 4)}. ${F.d2 < 0 ? "The graph bends down, so the tangent overestimates (negative error)." : "The graph bends up, so the tangent underestimates (positive error)."}`}
      </Readout>
    </Viz>
  );
}
