"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

const PHASES = {
  gamma: { label: "Φ = x − 1 − log x", f: (x: number) => (x > 0 ? x - 1 - Math.log(x) : Infinity), at: 1, second: 1, use: "Stirling's formula" },
  cosine: { label: "Φ = 1 − cos x", f: (x: number) => (Math.abs(x) <= Math.PI ? 1 - Math.cos(x) : Infinity), at: 0, second: 1, use: "Bessel's I₀" },
  power: { label: "Φ = −log(1 − x²)", f: (x: number) => (Math.abs(x) < 1 ? -Math.log(1 - x * x) : Infinity), at: 0, second: 2, use: "the powers of 1 − x²" },
} as const;
type Phase = keyof typeof PHASES;
/** e^(−sΦ) in the scale of its own width, against the bell. */
export function LaplacePeak() {
  const [k, setK] = useState<Phase>("gamma");
  const [e, setE] = useState(1);
  const s = [1, 2, 5, 10, 20, 50, 100, 500][e];
  const { f, at, second, use } = PHASES[k];
  const scale = Math.sqrt(s * second);
  const g = (y: number) => { const v = f(at + y / scale); return Number.isFinite(v) ? Math.exp(-s * v) : 0; };
  const bell = (y: number) => Math.exp((-y * y) / 2);
  let area = 0;
  for (let j = -6000; j < 6000; j++) area += g((j + 0.5) / 100) / 100;
  return (
    <Viz label="every peak becomes the same bell">
      <Controls>
        <Choice label="phase" options={(Object.keys(PHASES) as Phase[]).map((v) => ({ value: v, label: PHASES[v].label }))} value={k} onChange={setK} />
        <Stepper label="s" value={e} min={0} max={7} onChange={setE} format={(v) => String([1, 2, 5, 10, 20, 50, 100, 500][v])} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-0.1} ymax={1.15} height={300} label="The peak and the bell">
        {(p) => (
          <>
            <path d={curve(bell, -5, 5, p, 300)} fill="none" stroke="currentColor" strokeWidth={6} opacity={0.2} />
            <path d={curve(g, -5, 5, p, 600)} fill="none" stroke="currentColor" strokeWidth={2} className="tone-a" />
          </>
        )}
      </Plot>
      <Readout>Broad grey: the bell. Blue: e^(−sΦ) with s = {s}, stretched by √(sΦ″) = {fmt(scale, 2)}. Its integral divided by Laplace&apos;s value √(2π/(sΦ″)) is {fmt(area / Math.sqrt(2 * Math.PI), 4)}. This phase belongs to {use}.</Readout>
    </Viz>
  );
}
