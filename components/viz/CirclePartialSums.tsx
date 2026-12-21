"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "geometric" | "harmonic" | "root";
const COEFFS: Record<Key, { name: string; c: (n: number) => number; note: string }> = {
  geometric: {
    name: "cₙ = 1 (geometric)",
    c: () => 1,
    note: "The partial sums circle round for ever without settling: bounded, inside the dashed disc of radius 2/|1 − z| about 0, but divergent.",
  },
  harmonic: {
    name: "cₙ = 1/n",
    c: (n) => 1 / n,
    note: "Dividing by n damps the circling, and the path spirals into the sum −log(1 − z), circled.",
  },
  root: {
    name: "cₙ = 1/√n",
    c: (n) => 1 / Math.sqrt(n),
    note: "Even the slow decay of 1/√n is enough: the coefficients decrease to 0, so Dirichlet's test applies, though the spiral takes longer to close in.",
  },
};

/** Rudin 3.42 and 3.44, Apostol 8.28 and 8.30: the partial sums of Σ cₙzⁿ (n ≥ 1) for z = e^{ix} on the unit circle, drawn as a path in the complex plane. The geometric sums stay in a disc of radius 2/|1 − z|; with decreasing cₙ → 0 the path converges. */
export function CirclePartialSums() {
  const [key, setKey] = useState<Key>("harmonic");
  const [deg, setDeg] = useState(60);
  const [N, setN] = useState(40);
  const x = (deg * Math.PI) / 180;
  const { c, note } = COEFFS[key];
  const pts: [number, number][] = [[0, 0]];
  let re = 0;
  let im = 0;
  for (let n = 1; n <= N; n++) {
    re += c(n) * Math.cos(n * x);
    im += c(n) * Math.sin(n * x);
    pts.push([re, im]);
  }
  const absOneMinusZ = 2 * Math.abs(Math.sin(x / 2));
  const R = 2 / absOneMinusZ;
  // −log(1 − z) for z = e^{ix}, 0 < x < 2π: −log|1 − z| − i arg(1 − z), with arg(1 − z) = (x − π)/2.
  const limRe = -Math.log(absOneMinusZ);
  const limIm = (Math.PI - x) / 2;
  const span = key === "geometric" ? Math.max(2.2, R * 1.1) : 3;
  return (
    <Viz label="partial sums on the unit circle">
      <Controls>
        <Choice label="Coefficients" value={key} onChange={setKey} options={(Object.keys(COEFFS) as Key[]).map((k) => ({ value: k, label: COEFFS[k].name }))} />
        <Stepper label="angle x (degrees)" value={deg} min={10} max={350} step={10} onChange={setDeg} />
        <Stepper label="terms N" value={N} min={1} max={200} step={N < 20 ? 1 : 10} onChange={setN} />
      </Controls>
      <Plot xmin={-span} xmax={span} ymin={-span} ymax={span} width={420} height={420} label={`The partial sums of the series with ${COEFFS[key].name} at z = e^(ix), x = ${deg} degrees, up to N = ${N}.`}>
        {(s) => (
          <>
            {key === "geometric" ? <circle cx={s.x(0)} cy={s.y(0)} r={s.x(R) - s.x(0)} fill="none" stroke="currentColor" strokeDasharray="4 4" opacity={0.5} /> : null}
            <polyline points={pts.map(([a, b]) => `${s.x(a)},${s.y(b)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            <circle cx={s.x(re)} cy={s.y(im)} r={4.5} fill="var(--error)" />
            {key === "harmonic" ? <circle cx={s.x(limRe)} cy={s.y(limIm)} r={6} fill="none" stroke="currentColor" strokeWidth={2} /> : null}
          </>
        )}
      </Plot>
      <Readout>
        {`z = e^(i·${deg}°), |1 − z| = ${fmt(absOneMinusZ, 3)}. Partial sum s_${N} = ${fmt(re, 4)} + ${fmt(im, 4)}i (red).${key === "harmonic" ? ` The sum −log(1 − z) = ${fmt(limRe, 4)} + ${fmt(limIm, 4)}i.` : ""} ${note}`}
      </Readout>
    </Viz>
  );
}
