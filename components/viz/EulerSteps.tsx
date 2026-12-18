"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const NS = [1, 2, 3, 4, 6, 10, 20, 50, 100, 1000];

/** Following f' = f in n equal steps from f(0) = 1 gives (1 + x/n)^n, which increases to e^x. */
export function EulerSteps() {
  const [i, setI] = useState(2);
  const [x10, setX10] = useState(20);
  const n = NS[i];
  const x = x10 / 10;
  const h = x / n;
  const pts = Array.from({ length: n + 1 }, (_, k) => [k * h, Math.pow(1 + h, k)] as const);
  const approx = Math.pow(1 + h, n);
  const exact = Math.exp(x);
  return (
    <Viz label="Building exp from f′ = f">
      <Controls>
        <Stepper label="steps n" value={i} min={0} max={NS.length - 1} onChange={setI} format={(j) => String(NS[j])} />
        <Stepper label="x" value={x10} min={5} max={30} step={5} onChange={setX10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-0.2} xmax={3.2} ymin={-0.5} ymax={21} width={460} height={260} label={`The graph of e^t on [0, 3], and the broken line that follows f′ = f in ${n} steps from 0 to ${fmt(x, 1)}.`}>
        {(s) => (
          <>
            <path d={curve(Math.exp, 0, 3, s, 200)} fill="none" stroke="currentColor" strokeWidth={2} />
            {n <= 100 && <path d={pts.map(([t, v], k) => `${k ? "L" : "M"} ${s.x(t)} ${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />}
            {n <= 20 && pts.map(([t, v], k) => <circle key={k} cx={s.x(t)} cy={s.y(v)} r={3} fill="var(--link)" />)}
          </>
        )}
      </Plot>
      <p className="mono-line">
        (1 + {fmt(x, 1)}/{n})^{n} = {fmt(approx, 6)} · e^{fmt(x, 1)} = {fmt(exact, 6)} · ratio {fmt(approx / exact, 6)}
      </p>
      <Readout>
        {n === 1
          ? "One step: start at 1 with slope 1 and walk straight to x. You get 1 + x, the tangent line, which lies below e^x."
          : `Each step multiplies the current value by 1 + x/${n}, because the slope equals the height. The broken line always lags behind e^x, since the true slope keeps growing during each step; with more steps the lag shrinks and (1 + x/n)^n climbs to e^x.`}
      </Readout>
    </Viz>
  );
}
