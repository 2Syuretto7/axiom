"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { svd2 } from "./svd";

/** Treil 6.3 (exercise 3.9: |λ| ≤ σ₁), Strang 6.3: for the triangular A = [p t; 0 q] the eigenvalues are p and q, but the singular values come from AᵀA and spread apart as t grows. */
export function SvdVsEigen() {
  const [p, setP] = useState(1);
  const [q, setQ] = useState(1);
  const [t, setT] = useState(2);
  const { s1, s2, v1, v2 } = svd2(p, t, 0, q);
  const A = (x: number, y: number): [number, number] => [p * x + t * y, q * y];
  const pts: [number, number][] = [];
  for (let i = 0; i <= 120; i++) {
    const th = (2 * Math.PI * i) / 120;
    pts.push(A(Math.cos(th), Math.sin(th)));
  }
  // Eigenvectors: (1, 0) for p, and (t, q − p) for q when q ≠ p.
  const evs: [number, number][] = [[1, 0]];
  if (Math.abs(q - p) > 1e-9) {
    const n = Math.hypot(t, q - p);
    evs.push([t / n, (q - p) / n]);
  }
  const R = Math.max(1.5, s1 + 0.4);
  const Av1 = A(v1[0], v1[1]);
  const Av2 = A(v2[0], v2[1]);
  const lmax = Math.max(Math.abs(p), Math.abs(q));
  const lmin = Math.min(Math.abs(p), Math.abs(q));

  return (
    <Viz label="Eigenvalues are not singular values">
      <Controls>
        <Stepper
          label="p"
          value={p}
          min={-3}
          max={3}
          step={0.5}
          onChange={setP}
          format={(x) => fmt(x)}
        />
        <Stepper
          label="q"
          value={q}
          min={-3}
          max={3}
          step={0.5}
          onChange={setQ}
          format={(x) => fmt(x)}
        />
        <Stepper
          label="t"
          value={t}
          min={-4}
          max={4}
          step={0.5}
          onChange={setT}
          format={(x) => fmt(x)}
        />
      </Controls>
      <p className="mono-line">
        A = [{fmt(p)}, {fmt(t)}; 0, {fmt(q)}]: eigenvalues {fmt(p)}, {fmt(q)};
        singular values {fmt(s1)}, {fmt(s2)}
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="the image of the unit circle, with the stretched singular directions and the eigenvector lines"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(0)}
                cy={s.y(0)}
                r={s.x(1) - s.x(0)}
                fill="none"
                stroke="currentColor"
                opacity={0.3}
              />
              <path
                d={pts
                  .map(
                    ([x, y], i) =>
                      `${i ? "L" : "M"}${s.x(x).toFixed(2)} ${s.y(y).toFixed(2)}`,
                  )
                  .join(" ")}
                fill="var(--success)"
                fillOpacity={0.12}
                stroke="var(--success)"
                strokeWidth={2}
              />
              {evs.map((e, i) => (
                <line
                  key={i}
                  x1={s.x(-2 * R * e[0])}
                  y1={s.y(-2 * R * e[1])}
                  x2={s.x(2 * R * e[0])}
                  y2={s.y(2 * R * e[1])}
                  stroke="currentColor"
                  strokeDasharray="5 3"
                  opacity={0.7}
                />
              ))}
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Av1[0]}
                y1={Av1[1]}
                color="var(--link)"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Av2[0]}
                y1={Av2[1]}
                color="var(--error)"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The arrows are σ₁u₁ and σ₂u₂, the half-axes of the ellipse; the dashed
        lines are the eigenvector directions, along which A only stretches by λ.
        Every |λ| lies between σ₂ = {fmt(s2)} and σ₁ = {fmt(s1)} (here |λ| runs
        from {fmt(lmin)} to {fmt(lmax)}), and |λ₁λ₂| = σ₁σ₂ ={" "}
        {fmt(Math.abs(p * q))}.{" "}
        {Math.abs(t) > 1e-9
          ? "Raising |t| leaves the eigenvalues alone but stretches the ellipse further: the largest stretch is not an eigenvalue."
          : "With t = 0 the matrix is diagonal, and singular values are the absolute values of the eigenvalues."}
      </Readout>
    </Viz>
  );
}
