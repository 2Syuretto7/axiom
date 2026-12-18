"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** x^n / e^x rises to its peak n^n / e^n at x = n, then falls to 0: every power loses to the exponential. */
export function ExpBeatsPower() {
  const [n, setN] = useState(3);
  const [x, setX] = useState(10);
  const peak = Math.exp(n * Math.log(n) - n);
  const g = (t: number) => (t <= 0 ? 0 : Math.exp(n * Math.log(t) - t) / peak);
  const val = Math.exp(n * Math.log(x) - x);
  const xmax = Math.max(4 * n + 10, 20);
  return (
    <Viz label="Exponentials beat powers">
      <Controls>
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
        <Stepper label="x" value={x} min={1} max={80} onChange={setX} />
      </Controls>
      <Plot xmin={-0.5} xmax={xmax} ymin={-0.08} ymax={1.15} width={480} height={240} label={`The graph of x^${n}/e^x on [0, ${xmax}], scaled so that its peak at x = ${n} has height 1.`}>
        {(s) => (
          <>
            <path d={curve(g, 0, xmax, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(n)} y1={s.y(0)} x2={s.x(n)} y2={s.y(1)} stroke="var(--success)" strokeDasharray="4 3" />
            {x <= xmax && <circle cx={s.x(x)} cy={s.y(g(x))} r={4} fill="var(--link)" />}
          </>
        )}
      </Plot>
      <p className="mono-line">
        x^{n}/e^x at x = {x}: {val < 1e-3 || val > 1e6 ? val.toExponential(3) : fmt(val, 4)} · peak n^n/e^n = {peak > 1e6 ? peak.toExponential(3) : fmt(peak, 4)} at x = {n}
      </p>
      <Readout>
        {x < n
          ? `For x < ${n} the power is still winning: the derivative x^${n - 1}(${n} − x)/e^x is positive.`
          : `Past x = ${n} the ratio only falls. The peak grows like n^n/e^n as n increases, so a bigger power holds out longer, but every one of them is eventually crushed to 0.`}
      </Readout>
    </Viz>
  );
}
