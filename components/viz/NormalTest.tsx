"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { abs, c, cfmt, dotH, eig2, evec2 } from "./cx";

/** Strang 5.6 (5T), Treil 6.2 (theorem 2.4, proposition 2.5): N is normal, NNᵀ = NᵀN, exactly when its eigenvectors are orthonormal, and exactly when ‖Nx‖ = ‖Nᵀx‖ for every x. */
export function NormalTest() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [cc, setC] = useState(0);
  const [d, setD] = useState(1);
  // Commutator NNᵀ − NᵀN = [b²−c², (a−d)(c−b)... ] computed directly.
  const NNt = [a * a + b * b, a * cc + b * d, cc * a + d * b, cc * cc + d * d];
  const NtN = [a * a + cc * cc, a * b + cc * d, b * a + d * cc, b * b + d * d];
  const comm = Math.hypot(...NNt.map((v, i) => v - NtN[i]));
  const normal = comm < 1e-9;
  const [l1, l2] = eig2(c(a), c(b), c(cc), c(d));
  const repeated = abs(c(l1.re - l2.re, l1.im - l2.im)) < 1e-9;
  const v1 = evec2(c(a), c(b), c(cc), c(d), l1);
  const v2 = evec2(c(a), c(b), c(cc), c(d), l2);
  const ip = abs(dotH(v1, v2));
  const realEig = Math.abs(l1.im) < 1e-9;
  const nx = (t: number) =>
    Math.hypot(
      a * Math.cos(t) + b * Math.sin(t),
      cc * Math.cos(t) + d * Math.sin(t),
    );
  const ntx = (t: number) =>
    Math.hypot(
      a * Math.cos(t) + cc * Math.sin(t),
      b * Math.cos(t) + d * Math.sin(t),
    );
  let top = 1;
  for (let k = 0; k <= 60; k++)
    top = Math.max(top, nx((Math.PI * k) / 60), ntx((Math.PI * k) / 60));
  top = Math.ceil(top + 0.5);
  const R = 3;

  return (
    <Viz label="Normal matrices and orthogonal eigenvectors">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-3}
          max={3}
          step={0.5}
          onChange={setA}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="b"
          value={b}
          min={-3}
          max={3}
          step={0.5}
          onChange={setB}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="c"
          value={cc}
          min={-3}
          max={3}
          step={0.5}
          onChange={setC}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="d"
          value={d}
          min={-3}
          max={3}
          step={0.5}
          onChange={setD}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        N = [{fmt(a)}, {fmt(b)}; {fmt(cc)}, {fmt(d)}], and NNᵀ − NᵀN has size{" "}
        {fmt(comm)}: {normal ? "N is normal" : "N is not normal"}
      </p>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={260}
          height={260}
          label="real eigenvector lines of N"
        >
          {(s) =>
            realEig ? (
              <>
                {[v1, v2].map((v, i) => (
                  <line
                    key={i}
                    x1={s.x(-R * 2 * v[0].re)}
                    y1={s.y(-R * 2 * v[1].re)}
                    x2={s.x(R * 2 * v[0].re)}
                    y2={s.y(R * 2 * v[1].re)}
                    stroke={normal ? "var(--success)" : "var(--error)"}
                    strokeWidth={2}
                  />
                ))}
              </>
            ) : (
              <text
                x={s.x(-R) + 8}
                y={s.y(R) + 18}
                fontSize={13}
                fill="currentColor"
              >
                complex eigenvalues: no real lines
              </text>
            )
          }
        </Plot>
        <Plot
          xmin={0}
          xmax={Math.PI}
          ymin={0}
          ymax={top}
          width={320}
          height={260}
          label="‖Nx‖ (blue) and ‖Nᵀx‖ (red) for x = (cos θ, sin θ), θ from 0 to π"
        >
          {(s) => (
            <>
              <path
                d={curve(nx, 0, Math.PI, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={3}
              />
              <path
                d={curve(ntx, 0, Math.PI, s)}
                fill="none"
                stroke="var(--error)"
                strokeWidth={1.5}
                strokeDasharray="5 3"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        λ = {cfmt(l1)} and {cfmt(l2)}.{" "}
        {repeated
          ? normal
            ? "A repeated eigenvalue of a normal matrix: N is a multiple of I, and every vector is an eigenvector."
            : "A repeated eigenvalue with a single line of eigenvectors: N is defective, as far from normal as it gets."
          : `Unit eigenvectors have |xᴴy| = ${fmt(ip)}, ${ip < 1e-9 ? "so they are orthogonal" : "so they are not orthogonal"}.`}{" "}
        {normal
          ? "The two curves coincide: ‖Nx‖ = ‖Nᵀx‖ for every x."
          : "The two curves separate somewhere: some x has ‖Nx‖ ≠ ‖Nᵀx‖."}{" "}
        Real 2 by 2 normal matrices are the symmetric ones (b = c) and the
        rotation-and-scaling ones (a = d, c = −b).
      </Readout>
    </Viz>
  );
}
