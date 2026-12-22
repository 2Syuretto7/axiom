"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, signed } from "./plot";

const PRESETS: Record<string, [number, number]> = { "smooth, two pieces": [-3, 1], node: [-3, 2], "isolated point": [-3, -2], cusp: [0, 0], "smooth, one piece": [-3, 3] };

/** The real points of y² = x³ + ax + b, with the discriminant and the singular point. */
export function CubicCurve() {
  const [a, setA] = useState(-3);
  const [b, setB] = useState(1.75);
  const f = (x: number) => x ** 3 + a * x + b;
  const D = -4 * a ** 3 - 27 * b * b;
  const root = a === 0 ? 0 : (-3 * b) / (2 * a);
  const preset = Object.keys(PRESETS).find((k) => PRESETS[k][0] === a && PRESETS[k][1] === b) ?? "";
  const kind =
    D !== 0
      ? `Non-singular: the cubic in x has ${D > 0 ? "three real roots, and the curve two pieces" : "one real root, and the curve one piece"}.`
      : a === 0
        ? "Triple root 0: singular point (0, 0), a cusp. The tangent space there is the whole plane."
        : `Double root ${fmt(root, 2)}: singular point (${fmt(root, 2)}, 0), ${b > 0 ? "where the curve crosses itself" : "an isolated point of the real picture"}. The tangent space there is the whole plane.`;
  return (
    <Viz label="when does a cubic curve become singular?">
      <Controls>
        <Choice label="examples" value={preset} options={Object.keys(PRESETS).map((k) => ({ value: k, label: k }))} onChange={(k) => { setA(PRESETS[k][0]); setB(PRESETS[k][1]); }} />
        <Stepper label="a" value={a} min={-4} max={2} step={0.25} onChange={setA} format={(v) => fmt(v, 2)} />
        <Stepper label="b" value={b} min={-4} max={4} step={0.25} onChange={setB} format={(v) => fmt(v, 2)} />
      </Controls>
      <Plot xmin={-3} xmax={3.5} ymin={-4} ymax={4} width={390} height={480} label="the curve">
        {(s) => {
          // One polyline for each stretch of x with f(x) ≥ 0, walked above the axis and back below it.
          const runs: number[][] = [];
          let open = false;
          for (let k = 0; k <= 2600; k++) {
            const x = -3 + k / 400;
            const inside = f(x) >= -1e-9 && f(x) <= 17;
            if (inside && !open) runs.push([]);
            if (inside) runs[runs.length - 1].push(x);
            open = inside;
          }
          const at = (x: number, e: number) => `${s.x(x).toFixed(1)},${s.y(e * Math.sqrt(Math.max(0, f(x)))).toFixed(1)}`;
          return (
            <>
              {runs.map((r, k) => (
                <polyline key={k} fill="none" stroke="var(--link)" strokeWidth={1.8} points={[...[...r].reverse().map((x) => at(x, 1)), ...r.map((x) => at(x, -1))].join(" ")} />
              ))}
              {D === 0 && <circle cx={s.x(root).toFixed(1)} cy={s.y(0)} r={5} fill="var(--error)" />}
            </>
          );
        }}
      </Plot>
      <Readout>
        y² = x³ {signed(a)}x {signed(b)}. Discriminant −4a³ − 27b² = {fmt(D, 3)}. {kind}
      </Readout>
    </Viz>
  );
}
