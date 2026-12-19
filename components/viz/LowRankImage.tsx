"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { svdSmall } from "./svd";

const N = 32;

/** A fixed grey-level picture: a disc, a square, a band of stripes and a soft gradient, values in [0, 1]. */
function picture(): number[][] {
  const A: number[][] = [];
  for (let i = 0; i < N; i++) {
    const row: number[] = [];
    for (let j = 0; j < N; j++) {
      let v = 0.15 + 0.25 * (j / N);
      if ((i - 10) ** 2 + (j - 10) ** 2 <= 36) v = 0.95;
      if (i >= 4 && i <= 13 && j >= 18 && j <= 27) v = 0.6;
      if (i >= 19 && i <= 28 && j >= 3 && j <= 28)
        v = 0.45 + 0.4 * Math.sin((i + j) / 1.6);
      row.push(Math.max(0, Math.min(1, v)));
    }
    A.push(row);
  }
  return A;
}

/** Strang 6.3 (image processing: A = Σ σᵢuᵢvᵢᵀ, keep the large terms), Lay 7.5: the best rank k approximation of a 32 × 32 picture. */
export function LowRankImage() {
  const [k, setK] = useState(4);
  const { A, s, U, V } = useMemo(() => {
    const A = picture();
    return { A, ...svdSmall(A) };
  }, []);
  const Ak = useMemo(() => {
    const B: number[][] = [];
    for (let i = 0; i < N; i++) {
      const row: number[] = [];
      for (let j = 0; j < N; j++) {
        let v = 0;
        for (let t = 0; t < k; t++) v += s[t] * U[i][t] * V[j][t];
        row.push(v);
      }
      B.push(row);
    }
    return B;
  }, [k, s, U, V]);
  const total = s.reduce((acc, x) => acc + x * x, 0);
  const rest = s.slice(k).reduce((acc, x) => acc + x * x, 0);
  const cell = 6;
  const grid = (M: number[][], label: string) => (
    <svg
      viewBox={`0 0 ${N * cell} ${N * cell}`}
      role="img"
      aria-label={label}
      style={{ width: "100%", maxWidth: N * cell }}
    >
      {M.map((row, i) =>
        row.map((v, j) => (
          <rect
            key={`${i}-${j}`}
            x={j * cell}
            y={i * cell}
            width={cell + 0.3}
            height={cell + 0.3}
            fill="currentColor"
            fillOpacity={Math.max(0, Math.min(1, v))}
          />
        )),
      )}
    </svg>
  );
  const W = 400;
  const H = 90;
  const bw = W / N;

  return (
    <Viz label="Keeping the largest singular values">
      <Controls>
        <Stepper
          label="rank k"
          value={k}
          min={1}
          max={N}
          step={1}
          onChange={setK}
          format={(v) => String(v)}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ width: 192 }}>
          {grid(A, "the original 32 by 32 picture")}
        </div>
        <div style={{ width: 192 }}>
          {grid(Ak, `its best approximation of rank ${k}`)}
        </div>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H + 14}`}
        role="img"
        aria-label="the singular values as bars, the kept ones in blue"
        style={{ width: "100%", maxWidth: W }}
      >
        {s.map((x, i) => {
          const h = (H * Math.sqrt(x / s[0])) | 0;
          return (
            <rect
              key={i}
              x={i * bw + 1}
              y={H - h}
              width={bw - 2}
              height={h}
              fill={i < k ? "var(--link)" : "currentColor"}
              fillOpacity={i < k ? 0.9 : 0.3}
            />
          );
        })}
        <text x={0} y={H + 12} fontSize={10} fill="currentColor" opacity={0.7}>
          σ₁ = {fmt(s[0], 2)} … σ₃₂ = {fmt(s[N - 1], 4)} (bar heights ∝ √σ)
        </text>
      </svg>
      <Readout>
        Left: the picture, a 32 × 32 matrix of grey levels. Right: σ₁u₁v₁ᵀ + ⋯ +
        σₖuₖvₖᵀ with k = {k}. Storing it takes {k * (2 * N + 1)} numbers instead
        of {N * N}. The relative error ‖A − Aₖ‖/‖A‖ (sum of squares of entries)
        is {fmt(Math.sqrt(rest / total) * 100, 1)}%, the square root of the
        share of σ₁² + ⋯ + σ₃₂² that was thrown away. A block of constant grey
        aligned with the axes has rank one, so the square is cheap; the round
        edge of the disc needs many terms.
      </Readout>
    </Viz>
  );
}
