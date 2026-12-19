"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Mode = "floor" | "ceil" | "frac";

const F: Record<Mode, { label: string; f: (x: number) => number }> = {
  floor: { label: "⌊x⌋", f: Math.floor },
  ceil: { label: "⌈x⌉", f: Math.ceil },
  frac: { label: "{x} = x − ⌊x⌋", f: (x) => x - Math.floor(x) },
};

const r = (v: number) => Math.round(v * 100) / 100;

/** The floor, ceiling and fractional-part functions, with a movable point x. */
export function FloorCeiling() {
  const [t, setT] = useState(17); // x = t/10
  const [mode, setMode] = useState<Mode>("floor");
  const x = t / 10;
  const fl = Math.floor(x);
  const ce = Math.ceil(x);
  const steps: { a: number; b: number; v: number }[] = [];
  for (let n = -3; n < 3; n++) {
    if (mode === "floor") steps.push({ a: n, b: n + 1, v: n });
    else if (mode === "ceil") steps.push({ a: n, b: n + 1, v: n + 1 });
  }
  return (
    <Viz label="floor and ceiling">
      <Controls>
        <Choice label="function" value={mode} onChange={setMode} options={(Object.keys(F) as Mode[]).map((m) => ({ value: m, label: F[m].label }))} />
        <Stepper label="x" value={t} min={-30} max={29} onChange={setT} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Plot xmin={-3.2} xmax={3.2} ymin={-3.2} ymax={3.2} width={420} height={420} label={`graph of ${F[mode].label}`}>
        {(sc) => (
          <g>
            <line x1={sc.x(-3.2)} y1={sc.y(-3.2)} x2={sc.x(3.2)} y2={sc.y(3.2)} stroke="currentColor" strokeDasharray="3 4" opacity={0.4} />
            {mode === "frac"
              ? [-3, -2, -1, 0, 1, 2].map((n) => (
                  <g key={n}>
                    <line x1={sc.x(n)} y1={sc.y(0)} x2={sc.x(n + 1)} y2={sc.y(1)} stroke="currentColor" strokeWidth={2} />
                    <circle cx={sc.x(n)} cy={sc.y(0)} r={3} fill="currentColor" />
                    <circle cx={sc.x(n + 1)} cy={sc.y(1)} r={3} fill="var(--canvas)" stroke="currentColor" />
                  </g>
                ))
              : steps.map(({ a, b, v }) => (
                  <g key={a}>
                    <line x1={sc.x(a)} y1={sc.y(v)} x2={sc.x(b)} y2={sc.y(v)} stroke="currentColor" strokeWidth={2} />
                    <circle cx={sc.x(mode === "floor" ? a : b)} cy={sc.y(v)} r={3} fill="currentColor" />
                    <circle cx={sc.x(mode === "floor" ? b : a)} cy={sc.y(v)} r={3} fill="var(--canvas)" stroke="currentColor" />
                  </g>
                ))}
            <circle cx={sc.x(x)} cy={sc.y(F[mode].f(x))} r={6} fill="var(--link)" />
          </g>
        )}
      </Plot>
      <Readout>
        {`x = ${x.toFixed(1)}: ⌊x⌋ = ${fl}, ⌈x⌉ = ${ce}, {x} = ${r(x - fl).toFixed(1)}. ${
          fl === ce ? "x is an integer, so ⌈x⌉ − ⌊x⌋ = 0." : "x is not an integer, so ⌈x⌉ − ⌊x⌋ = 1."
        } Reflection: ⌊−x⌋ = ${Math.floor(-x)} = −⌈x⌉, and ⌈−x⌉ = ${Math.ceil(-x)} = −⌊x⌋. Filled dots are on the graph; open dots are not.`}
      </Readout>
    </Viz>
  );
}
