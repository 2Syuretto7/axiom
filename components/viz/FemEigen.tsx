"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Strang 6.5 (eigenvalue problems, the mass matrix, problems 7 to 9): Rayleigh–Ritz with hat functions gives Ay = ΛMy, and every Λ_k lies above the true (kπ)². Finite differences land below. */
export function FemEigen() {
  const [n, setN] = useState(2);
  const [kk, setK] = useState(1);
  const k = Math.min(kk, n);
  const h = 1 / (n + 1);
  const th = k * Math.PI * h;
  const fem = (6 / (h * h)) * ((1 - Math.cos(th)) / (2 + Math.cos(th)));
  const fd = (2 - 2 * Math.cos(th)) / (h * h);
  const exact = (k * Math.PI) ** 2;
  const nodes = Array.from({ length: n + 2 }, (_, j) => j * h);
  const mode = (x: number) => Math.sin(k * Math.PI * x);

  return (
    <Viz label="Eigenvalues from finite elements and from finite differences">
      <Controls>
        <Stepper
          label="hat functions n"
          value={n}
          min={1}
          max={12}
          step={1}
          onChange={setN}
        />
        <Stepper
          label="mode k"
          value={k}
          min={1}
          max={n}
          step={1}
          onChange={setK}
        />
      </Controls>
      <Plot
        xmin={0}
        xmax={1}
        ymin={-1.2}
        ymax={1.2}
        width={460}
        height={260}
        label="the true mode sin kπx and the finite element eigenvector drawn as a broken line through the nodes"
      >
        {(s) => (
          <>
            <path
              d={curve(mode, 0, 1, s)}
              fill="none"
              stroke="var(--error)"
              strokeWidth={2}
            />
            <polyline
              points={nodes.map((x) => `${s.x(x)},${s.y(mode(x))}`).join(" ")}
              fill="none"
              stroke="var(--link)"
              strokeWidth={2.5}
            />
            {nodes.map((x, j) => (
              <circle
                key={j}
                cx={s.x(x)}
                cy={s.y(mode(x))}
                r={3.5}
                fill="var(--link)"
              />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        Mode {k} with h = 1/{n + 1}. True eigenvalue (kπ)² = {fmt(exact, 3)}.
        Finite elements, from Ay = ΛMy: Λ = {fmt(fem, 3)}, too high by{" "}
        {fmt(fem - exact, 3)} ({fmt((100 * (fem - exact)) / exact, 2)}%). Finite
        differences, from the second difference matrix: {fmt(fd, 3)}, too low by{" "}
        {fmt(exact - fd, 3)}. The finite element value is a Rayleigh quotient
        over fewer trial functions, so it can only be above the truth. The
        eigenvector (blue) samples sin kπx exactly at the nodes; the low modes
        are accurate, the high modes on the same mesh much less so.
      </Readout>
    </Viz>
  );
}
