"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Arnold section 3.4: the solution of y′ = ay + h_N(x − ξ), y(0) = 0, where h_N is a rectangular pulse of height N and width 1/N, tends as N grows to the influence (Green's) function G_ξ(x) = e^(a(x − ξ)) for x > ξ, and 0 before ξ. */
export function GreenFunction() {
  const [a4, setA] = useState(-2);
  const [xi10, setXi] = useState(10);
  const [N, setN] = useState(2);
  const a = a4 / 4;
  const xi = xi10 / 10;
  const d = 1 / (2 * N);
  const grow = (s: number) => (Math.abs(a) < 1e-12 ? s : (Math.exp(a * s) - 1) / a);
  const y = (x: number) => {
    if (x <= xi - d) return 0;
    if (x <= xi + d) return N * grow(x - (xi - d));
    return N * grow(2 * d) * Math.exp(a * (x - xi - d));
  };
  const G = (x: number) => (x < xi ? NaN : Math.exp(a * (x - xi)));
  const jump = y(xi + d);
  const ymax = Math.max(1.4, Math.exp(Math.max(0, a) * (4 - xi)) * 1.1);
  return (
    <Viz label="The influence function as a limit of pulses">
      <Controls>
        <Stepper label="a" value={a4} min={-8} max={4} onChange={setA} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="ξ" value={xi10} min={5} max={30} onChange={setXi} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="N" value={N} min={1} max={40} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={4} ymin={-0.1} ymax={ymax} width={420} height={300} label={`The solution with a pulse of height ${N} at ξ = ${fmt(xi, 1)}, and the Green's function.`}>
        {(s) => (
          <>
            <rect x={s.x(xi - d)} y={s.y(Math.min(ymax, N / 10))} width={s.x(xi + d) - s.x(xi - d)} height={s.y(0) - s.y(Math.min(ymax, N / 10))} fill="var(--error)" opacity={0.2} />
            <path d={curve(G, 0, 4, s, 400)} fill="none" stroke="var(--link)" strokeWidth={2} strokeDasharray="6 4" />
            <path d={curve(y, 0, 4, s, 800)} fill="none" stroke="var(--success)" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        The pulse (shaded, drawn at a tenth of its height) has height {N}, width 1/{N} and area 1. Across it the solution jumps by {fmt(jump, 4)}; as N grows the jump tends to 1, and the solution tends to the Green&apos;s function (dashed), which is 0 before ξ = {fmt(xi, 1)} and e^({fmt(a, 2)}(x − ξ)) after it.
      </Readout>
    </Viz>
  );
}
