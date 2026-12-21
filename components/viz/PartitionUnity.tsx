"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Munkres section 16 (Lemma 16.1 and Theorem 16.3): bump functions built from e^(−1/t) are smooth, positive on an open interval and zero outside it. Dividing each by their sum gives a partition of unity: smooth functions, each supported in one interval of the cover, adding up to 1 everywhere on the union. */
export function PartitionUnity() {
  const [k, setK] = useState(4);
  const [ov100, setOv] = useState(40);
  const [show, setShow] = useState(1);
  const f = (t: number) => (t > 0 ? Math.exp(-1 / t) : 0);
  const step = 3 / k;
  const ov = (ov100 / 100) * step;
  const ivs = Array.from({ length: k }, (_, i) => [i * step - ov, (i + 1) * step + ov] as [number, number]);
  const bump = ([a, b]: [number, number]) => (x: number) => f(x - a) * f(b - x);
  const psis = ivs.map(bump);
  const total = (x: number) => psis.reduce((s, p) => s + p(x), 0);
  const phis = psis.map((p) => (x: number) => (x > 0 && x < 3 && total(x) > 0 ? p(x) / total(x) : 0));
  const top = Math.max(...psis.map((p, i) => p((ivs[i][0] + ivs[i][1]) / 2)));
  const sel = Math.min(show, k);
  return (
    <Viz label="Building a partition of unity from bump functions">
      <Controls>
        <Stepper label="intervals in the cover" value={k} min={1} max={8} onChange={setK} />
        <Stepper label="overlap" value={ov100} min={5} max={100} step={5} onChange={setOv} format={(v) => `${v}%`} />
        <Stepper label="highlight function" value={sel} min={1} max={k} onChange={setShow} />
      </Controls>
      <Plot xmin={-0.6} xmax={3.6} ymin={0} ymax={Math.max(top, 0.02) * 1.1} width={380} height={160} label={`The ${k} bump functions ψ, each positive on one interval of the cover and zero outside it.`}>
        {(s) => (
          <>
            {psis.map((p, i) => (
              <path key={i} d={curve(p, -0.6, 3.6, s, 400)} fill="none" stroke={i + 1 === sel ? "var(--error)" : "var(--link)"} strokeWidth={i + 1 === sel ? 2.5 : 1.5} />
            ))}
          </>
        )}
      </Plot>
      <Plot xmin={-0.6} xmax={3.6} ymin={0} ymax={1.15} width={380} height={200} label={`The normalised functions φ = ψ divided by the sum of all ψ, on the open interval (0, 3), and their sum, which is 1.`}>
        {(s) => (
          <>
            {phis.map((p, i) => (
              <path key={i} d={curve(p, -0.6, 3.6, s, 400)} fill="none" stroke={i + 1 === sel ? "var(--error)" : "var(--link)"} strokeWidth={i + 1 === sel ? 2.5 : 1.5} />
            ))}
            <path d={curve((x) => phis.reduce((t, p) => t + p(x), 0), 0.001, 2.999, s, 400)} fill="none" stroke="currentColor" strokeDasharray="5 4" />
          </>
        )}
      </Plot>
      <Readout>{`The cover of (0, 3) by ${k} open intervals, each enlarged by ${ov100}% of its length on each side. The highlighted function φ${sel} is positive on (${fmt(Math.max(ivs[sel - 1][0], 0), 2)}, ${fmt(Math.min(ivs[sel - 1][1], 3), 2)}) and zero elsewhere in (0, 3); all the φ are smooth and their sum, dashed, is exactly 1 on (0, 3). With little overlap the φ change steeply where the intervals meet.`}</Readout>
    </Viz>
  );
}
