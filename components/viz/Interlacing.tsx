"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { sym3eig } from "./PdTests";

/** Treil 7.4 (Corollary 4.4, intertwining of eigenvalues): the eigenvalues of the upper left corners A₁, A₂, A₃ of a symmetric matrix interlace. Here A₂ = [2 1; 1 2] is fixed and the third row and column are chosen. */
export function Interlacing() {
  const [p, setP] = useState(1.5);
  const [q, setQ] = useState(-0.5);
  const [r, setR] = useState(4);
  const A = [
    [2, 1, p],
    [1, 2, q],
    [p, q, r],
  ];
  const e1 = [2];
  const e2 = [1, 3];
  const e3 = sym3eig(A);
  const lo = Math.min(-2, Math.floor(e3[0]) - 1);
  const hi = Math.max(6, Math.ceil(e3[2]) + 1);
  const W = 480;
  const X = (v: number) => 30 + ((v - lo) / (hi - lo)) * (W - 50);
  const rows: [string, number[], string][] = [
    ["A₁", e1, "var(--success)"],
    ["A₂", e2, "var(--link)"],
    ["A₃", e3, "var(--error)"],
  ];
  const ok =
    e3[0] <= 1 + 1e-9 &&
    1 <= e3[1] + 1e-9 &&
    e3[1] <= 3 + 1e-9 &&
    3 <= e3[2] + 1e-9;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo); v <= hi; v++) ticks.push(v);

  return (
    <Viz label="Eigenvalues of the corners interlace">
      <Controls>
        <Stepper
          label="a₁₃"
          value={p}
          min={-3}
          max={3}
          step={0.5}
          onChange={setP}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="a₂₃"
          value={q}
          min={-3}
          max={3}
          step={0.5}
          onChange={setQ}
          format={(v) => fmt(v)}
        />
        <Stepper
          label="a₃₃"
          value={r}
          min={-4}
          max={6}
          step={0.5}
          onChange={setR}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        A = [{A.map((row) => row.map((v) => fmt(v)).join(", ")).join("; ")}]
      </p>
      <svg
        viewBox={`0 0 ${W} 170`}
        role="img"
        aria-label="eigenvalues of A1, A2 and A3 on three number lines"
        style={{ width: "100%", maxWidth: W }}
      >
        {e2.map((v, i) => (
          <line
            key={`g${i}`}
            x1={X(v)}
            x2={X(v)}
            y1={20}
            y2={140}
            stroke="var(--link)"
            strokeDasharray="4 3"
            opacity={0.6}
          />
        ))}
        {rows.map(([name, vals, col], k) => {
          const y = 30 + 50 * k;
          return (
            <g key={name}>
              <text x={4} y={y + 4} fontSize={12} fill="currentColor">
                {name}
              </text>
              <line
                x1={X(lo)}
                x2={X(hi)}
                y1={y}
                y2={y}
                stroke="currentColor"
                opacity={0.4}
              />
              {vals.map((v, i) => (
                <circle key={i} cx={X(v)} cy={y} r={6} fill={col} />
              ))}
            </g>
          );
        })}
        {ticks.map((v) => (
          <text
            key={v}
            x={X(v)}
            y={162}
            fontSize={10}
            textAnchor="middle"
            fill="currentColor"
            opacity={0.6}
          >
            {v}
          </text>
        ))}
      </svg>
      <Readout>
        A₁ has eigenvalue 2, A₂ has 1 and 3, and A₃ has{" "}
        {e3.map((v) => fmt(v)).join(", ")}.{" "}
        {ok
          ? "Each dashed line has an eigenvalue of A₃ on either side: λ₁ ≤ 1 ≤ λ₂ ≤ 3 ≤ λ₃."
          : ""}{" "}
        However the third row is chosen, the new eigenvalues can only fall into
        the gaps the old ones leave: one at most 1, one between 1 and 3, one at
        least 3. And between 1 and 3 sits the single eigenvalue 2 of A₁.
      </Readout>
    </Viz>
  );
}
