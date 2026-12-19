"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Strang 5.6 (the Jordan form is unstable): the n by n Jordan block with eigenvalue 0, plus ε in the bottom left corner, has eigenvalues the n complex nth roots of ε, all of size ε^(1/n). A change of 10^-12 moves the eigenvalues by far more. */
export function JordanPerturb() {
  const [n, setN] = useState(4);
  const [p, setP] = useState(-8);
  const eps = 10 ** p;
  const r = eps ** (1 / n);
  const pts = Array.from({ length: n }, (_, k) => [
    r * Math.cos((2 * Math.PI * k) / n),
    r * Math.sin((2 * Math.PI * k) / n),
  ]);
  const R = 1.6 * r;
  return (
    <Viz label="How far a tiny change moves a repeated eigenvalue">
      <Controls>
        <Stepper
          label="block size n"
          value={n}
          min={2}
          max={10}
          step={1}
          onChange={setN}
        />
        <Stepper
          label="ε = 10^p, with p"
          value={p}
          min={-16}
          max={0}
          step={1}
          onChange={setP}
          format={(v) => fmt(v)}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={300}
          height={300}
          label={`eigenvalues of the perturbed block; the plot spans ±${fmt(R, 6)}`}
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(r) - s.x(0)}
                fill="none"
                stroke="var(--link)"
                strokeDasharray="4 3"
              />
              {pts.map(([x, y], k) => (
                <circle
                  key={k}
                  cx={s.x(x)}
                  cy={s.y(y)}
                  r={5}
                  fill="var(--error)"
                />
              ))}
              <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="var(--success)" />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The {n} by {n} Jordan block with λ = 0 has a single eigenvalue 0 (green)
        and a single eigenvector. Putting ε = 10^{fmt(p)} in the corner gives λⁿ
        = ε, so the eigenvalues spread to the {n} points on a circle of radius
        ε^(1/
        {n}) = {r < 1e-3 ? r.toExponential(2).replace("-", "−") : fmt(r, 4)}.{" "}
        {p < 0
          ? `A change of 10^${fmt(p)} in one entry moved them by about 10^${fmt(Math.round(Math.log10(r)))}, roughly 10^${Math.round(Math.log10(r / eps))} times as far.`
          : ""}{" "}
        With ε ≠ 0 the eigenvalues are distinct, so the matrix is diagonalizable
        and its Jordan form jumps from one block to {n} blocks of size 1.
      </Readout>
    </Viz>
  );
}
