"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const tau = (1 + Math.sqrt(5)) / 2;
const tauHat = (1 - Math.sqrt(5)) / 2;

/** Lovász 4.3: ratios of consecutive Fibonacci numbers, and the formula with two geometric progressions. */
export function GoldenRatio() {
  const [N, setN] = useState(12);
  const [A, setA] = useState(0);
  const [B, setB] = useState(1);
  const seq = [A, B];
  for (let i = 2; i <= N; i++) seq.push(seq[i - 1] + seq[i - 2]);
  // E_n = c1 tau^n + c2 tauHat^n with c1 + c2 = A, c1 tau + c2 tauHat = B
  const c1 = (B - A * tauHat) / (tau - tauHat);
  const c2 = A - c1;
  return (
    <Viz label="the golden ratio">
      <Controls>
        <Stepper label="E0" value={A} min={-5} max={10} onChange={setA} />
        <Stepper label="E1" value={B} min={-5} max={10} onChange={setB} />
        <Stepper label="terms" value={N} min={4} max={30} onChange={setN} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>n</th>
            <th>E(n)</th>
            <th>E(n)/E(n−1)</th>
            <th>c₁τⁿ</th>
            <th>c₂τ̂ⁿ</th>
          </tr>
        </thead>
        <tbody>
          {seq.map((e, n) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{e.toLocaleString("en-IN")}</td>
              <td>{n > 0 && seq[n - 1] !== 0 ? (e / seq[n - 1]).toFixed(9) : ""}</td>
              <td>{(c1 * tau ** n).toFixed(4)}</td>
              <td>{(c2 * tauHat ** n).toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Every sequence with E(n+1) = E(n) + E(n−1) is a combination c₁τⁿ + c₂τ̂ⁿ of the two geometric progressions with ratios τ = (1+√5)/2 ≈ 1.618034 and τ̂ = (1−√5)/2 ≈ −0.618034, the roots of q² = q + 1. Here c₁ = ${c1.toFixed(5)} and c₂ = ${c2.toFixed(5)}, chosen to match E0 and E1. Since |τ̂| < 1 the second column dies away, so ${c1 !== 0 ? "the ratios approach τ" : "here c₁ = 0 and the sequence shrinks geometrically"}. For the Fibonacci numbers (E0 = 0, E1 = 1), c₁ = 1/√5 and Fn is the integer nearest τⁿ/√5.`}
      </Readout>
    </Viz>
  );
}
