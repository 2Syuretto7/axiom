"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { expm2, partialSums, type M2 } from "./expm";

type Case = "rotation" | "diffusion" | "nilpotent" | "projection" | "jordan";
const CASES: Record<Case, { label: string; A: M2; note: string }> = {
  rotation: {
    label: "[0 −1; 1 0]",
    A: [0, -1, 1, 0],
    note: "A² = −I, so the series splits into the cosine and sine series: e^(At) is a rotation.",
  },
  diffusion: {
    label: "[−2 1; 1 −2]",
    A: [-2, 1, 1, -2],
    note: "Diagonalizable with λ = −1 and −3: e^(At) = S e^(Λt) S⁻¹.",
  },
  nilpotent: {
    label: "[0 1; 0 0]",
    A: [0, 1, 0, 0],
    note: "A² = 0, so the series stops after two terms: e^(At) = I + At.",
  },
  projection: {
    label: "[1 1; 0 0]",
    A: [1, 1, 0, 0],
    note: "A² = A, so e^(At) = I + (e^t − 1)A.",
  },
  jordan: {
    label: "[−1 1; 0 −1]",
    A: [-1, 1, 0, -1],
    note: "Not diagonalizable: e^(At) = e^(−t)[1 t; 0 1], with the factor t e^(−t).",
  },
};

const fmt = (n: number) => {
  const r = Math.round(n * 10000) / 10000;
  return r < 0 ? `−${-r}` : String(r === 0 ? 0 : r);
};
const N = 20;

/** Strang 5.4 (the matrix exponential e^(At) = I + At + (At)²/2! + …): partial sums of the series approach e^(At) for every square matrix, diagonalizable or not. */
export function ExpSeries() {
  const [c, setC] = useState<Case>("rotation");
  const [t, setT] = useState(2);
  const [n, setN] = useState(3);
  const { A, note } = CASES[c];
  const sums = partialSums(A, t, N);
  const E = expm2(A, t);
  const errs = sums.map((S) =>
    Math.max(...S.map((v, i) => Math.abs(v - E[i]))),
  );
  const logs = errs.map((e) => (e > 0 ? Math.max(-16, Math.log10(e)) : -16));
  const S = sums[n];
  const lo = Math.min(-16, Math.floor(Math.min(...logs)));
  const hi = Math.max(2, Math.ceil(Math.max(...logs)) + 1);

  return (
    <Viz label="The series for e^(At), one term at a time">
      <Controls>
        <Choice
          label="A"
          value={c}
          onChange={setC}
          options={(Object.keys(CASES) as Case[]).map((key) => ({
            value: key,
            label: CASES[key].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="t"
          value={t}
          min={0}
          max={4}
          step={0.25}
          onChange={setT}
          format={(v) => String(v)}
        />
        <Stepper
          label="terms after I"
          value={n}
          min={0}
          max={N}
          onChange={setN}
        />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr>
            <th />
            <th>
              partial sum, up to (At)^{n}/{n}!
            </th>
            <th>e^(At)</th>
          </tr>
        </thead>
        <tbody>
          {[0, 1].map((r) => (
            <tr key={r}>
              <td>row {r + 1}</td>
              <td className="mono-line">
                {fmt(S[2 * r])}, {fmt(S[2 * r + 1])}
              </td>
              <td className="mono-line">
                {fmt(E[2 * r])}, {fmt(E[2 * r + 1])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-1}
          xmax={N + 1}
          ymin={lo}
          ymax={hi}
          width={480}
          height={260}
          label="log10 of the largest error in the partial sum, against the number of terms"
        >
          {(s) => (
            <>
              <polyline
                points={logs.map((v, k) => `${s.x(k)},${s.y(v)}`).join(" ")}
                fill="none"
                stroke="currentColor"
                opacity={0.5}
              />
              {logs.map((v, k) => (
                <circle
                  key={k}
                  cx={s.x(k)}
                  cy={s.y(v)}
                  r={k === n ? 5 : 2.5}
                  fill={k === n ? "var(--link)" : "currentColor"}
                />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Largest error after {n} {n === 1 ? "term" : "terms"}:{" "}
        {errs[n] < 1e-12 ? "below 10⁻¹²" : errs[n].toPrecision(3)}. {note} The
        factorials win in the end for every A and t: the error falls faster than
        any geometric sequence once k passes the size of At.
      </Readout>
    </Viz>
  );
}
