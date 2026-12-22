"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** Partial products of the sine, multiplied in pairs or out of step. */
export function SineProduct() {
  const [n, setN] = useState(3);
  const [m, setM] = useState(1);
  const P = (x: number) => {
    let p = Math.PI * x;
    for (let k = 1; k <= n * m; k++) p *= 1 - x / k;
    for (let k = 1; k <= n; k++) p *= 1 + x / k;
    return p;
  };
  const limit = (x: number) => Math.sin(Math.PI * x) * m ** -x;
  return (
    <Viz label="building the sine from its zeros">
      <Controls>
        <Stepper label="negative zeros used" value={n} min={1} max={60} onChange={setN} />
        <Stepper label="positive zeros per negative one" value={m} min={1} max={3} onChange={setM} />
      </Controls>
      <Plot xmin={-3.5} xmax={3.5} ymin={-3} ymax={3} width={560} height={340} label="sine and partial product">
        {(s) => (
          <>
            <path d={curve((x) => Math.sin(Math.PI * x), -3.5, 3.5, s, 400)} fill="none" stroke="currentColor" strokeWidth={1.8} opacity={0.5} />
            {m > 1 ? <path d={curve(limit, -3.5, 3.5, s, 400)} fill="none" stroke="var(--success)" strokeWidth={1.8} strokeDasharray="6 4" /> : null}
            <path d={curve(P, -3.5, 3.5, s, 400)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            {[-3, -2, -1, 0, 1, 2, 3].map((k) => <circle key={k} cx={s.x(k)} cy={s.y(0)} r={3.5} fill="var(--error)" />)}
          </>
        )}
      </Plot>
      <Readout>
        Blue: πx times the factors 1 + x/k for k ≤ {n} and 1 − x/k for k ≤ {n * m}. At x = ½ it is {fmt(P(0.5), 4)}. {m === 1 ? "The factors come in pairs 1 − x²/k², and the product tends to sin πx, whose value there is 1." : `The zeros are the same, but the factors come out of step, and the limit is another function: sin πx divided by ${m}ˣ, dashed, with the value ${fmt(limit(0.5), 4)}. The order matters, because Σ 1/k diverges.`}
      </Readout>
    </Viz>
  );
}
