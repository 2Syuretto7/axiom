"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Fam = "k" | "k2" | "h";

/** Condition numbers of the n × n Hilbert matrices, computed to 50 digits. */
const HILBERT = [
  1, 19.2815, 524.057, 15513.7, 476607, 1.49511e7, 4.75367e8, 1.52576e10,
  4.93155e11, 1.60263e13,
];

/** c of the second difference matrix tridiag(−1, 2, −1) of order n: its eigenvalues are 2 − 2cos(kπ/(n + 1)). */
const condK = (n: number) => {
  const h = Math.PI / (n + 1);
  return (1 - Math.cos(n * h)) / (1 - Math.cos(h));
};

const FAMS: Record<
  Fam,
  { label: string; c: (n: number) => number; color: string }
> = {
  k: { label: "second difference K", c: condK, color: "var(--link)" },
  k2: {
    label: "K² (fourth difference)",
    c: (n) => condK(n) ** 2,
    color: "var(--success)",
  },
  h: { label: "Hilbert", c: (n) => HILBERT[n - 1], color: "var(--error)" },
};

/** Strang 7.2 (example 2, problems 21 to 23 on the Hilbert matrix, the rule of thumb on lost digits): how fast condition numbers grow with the size of the matrix. */
export function ConditionGrowth() {
  const [fam, setFam] = useState<Fam>("k");
  const [n, setN] = useState(5);
  const c = FAMS[fam].c(n);
  const lost = Math.log10(c);

  return (
    <Viz label="How condition numbers grow with n">
      <Controls>
        <Choice
          label="family"
          options={(Object.keys(FAMS) as Fam[]).map((k) => ({
            value: k,
            label: FAMS[k].label,
          }))}
          value={fam}
          onChange={(v) => setFam(v as Fam)}
        />
        <Stepper
          label="n"
          value={n}
          min={1}
          max={10}
          step={1}
          onChange={setN}
        />
      </Controls>
      <Plot
        xmin={0}
        xmax={11}
        ymin={0}
        ymax={14}
        width={440}
        height={300}
        label="log base 10 of the condition number against n, for the three families"
      >
        {(s) => (
          <>
            {(Object.keys(FAMS) as Fam[]).map((k) => (
              <polyline
                key={k}
                points={Array.from({ length: 10 }, (_, i) => i + 1)
                  .map((m) => `${s.x(m)},${s.y(Math.log10(FAMS[k].c(m)))}`)
                  .join(" ")}
                fill="none"
                stroke={FAMS[k].color}
                strokeWidth={k === fam ? 3 : 1.5}
                opacity={k === fam ? 1 : 0.45}
              />
            ))}
            <circle cx={s.x(n)} cy={s.y(lost)} r={6} fill={FAMS[fam].color} />
          </>
        )}
      </Plot>
      <Readout>
        {FAMS[fam].label}, n = {n}: c ={" "}
        {c < 1e5 ? fmt(c, 2) : c.toExponential(2)}, so log₁₀ c ≈ {fmt(lost, 2)}.
        By the usual rule of thumb, elimination in arithmetic with about 16
        significant digits loses about {fmt(lost, 1)} of them and keeps about{" "}
        {fmt(Math.max(0, 16 - lost), 1)}. The second difference matrix grows
        like 4(n + 1)²/π², its square like the fourth power, and the Hilbert
        matrix exponentially, by a factor of more than 30 for each extra row.
        The vertical axis is log₁₀ c.
      </Readout>
    </Viz>
  );
}
