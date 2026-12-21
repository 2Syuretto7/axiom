"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { FEX, type FKey, partial, wrap } from "./fourierExamples";

type Mode = "partial" | "fejer";

/** Partial sums at a jump: they converge to the midpoint, but overshoot by about 9% of the jump (Gibbs). Fejér means do not overshoot. */
export function GibbsFejer() {
  const [key, setKey] = useState<FKey>("square");
  const [mode, setMode] = useState<Mode>("partial");
  const [N, setN] = useState(15);
  const e = FEX[key];
  const g = (x: number) => partial(key, N, x, mode === "fejer");
  const f = (x: number) => e.f(wrap(x));
  const jumpAt = key === "square" ? 0 : Math.PI;
  const jump = key === "square" ? 2 : 2 * Math.PI;
  const left = key === "square" ? -1 : Math.PI;
  let mx = -Infinity;
  for (let i = 1; i <= 2000; i++) {
    const x = jumpAt - (i * 1.5) / 2000;
    mx = Math.max(mx, g(x));
  }
  const top = key === "square" ? 1 : Math.PI;
  const over = mx - top;
  const yr = key === "square" ? [-1.5, 1.5] : [-4.2, 4.2];
  return (
    <Viz label="Partial sums and Fejér means at a jump">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={[{ value: "square", label: FEX.square.name }, { value: "saw", label: FEX.saw.name }]} />
        <Choice label="Approximation" value={mode} onChange={setMode} options={[{ value: "partial", label: "partial sum s_N" }, { value: "fejer", label: "Fejér mean σ_N" }]} />
        <Stepper label="N" value={N} min={1} max={120} onChange={setN} />
      </Controls>
      <Plot xmin={-Math.PI} xmax={Math.PI} ymin={yr[0]} ymax={yr[1]} width={480} height={280} label={`The ${e.name}, dashed, and its ${mode === "partial" ? "partial sum" : "Fejér mean"} with N = ${N}.`}>
        {(s) => (
          <>
            <path d={curve(f, -Math.PI, Math.PI, s, 800, 1e4, 0.5)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(g, -Math.PI, Math.PI, s, 1600)} fill="none" stroke={mode === "partial" ? "var(--link)" : "var(--error)"} strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`Largest value just left of the jump at x = ${key === "square" ? "0" : "π"}: ${fmt(mx, 4)}, against the one-sided limit ${fmt(top, 4)}. Overshoot as a fraction of the jump ${fmt(jump, 3)}: ${fmt((100 * Math.max(0, over)) / jump, 2)}%. ${mode === "partial" ? "For partial sums this tends to about 8.95%, however large N is." : "Fejér means are averages of f against a positive kernel, so they stay between the bounds of f: no overshoot."} At the jump itself the value is ${fmt(g(jumpAt), 4)}, the average of ${fmt(left, 3)} and ${fmt(key === "square" ? 1 : -Math.PI, 3)}.`}
      </Readout>
    </Viz>
  );
}
