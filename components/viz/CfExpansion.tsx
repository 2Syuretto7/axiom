"use client";

import { useState } from "react";
import { Choice, Controls, NumberField, Readout, Viz } from "./parts";

type Kind = "root" | "pi" | "e" | "phi";

const PI_CF = [3, 7, 15, 1, 292, 1, 1, 1, 2, 1, 3, 1, 14, 2, 1, 1, 2, 2, 2, 2];
const E_CF = [2, 1, 2, 1, 1, 4, 1, 1, 6, 1, 1, 8, 1, 1, 10, 1, 1, 12, 1, 1];

/** Exact expansion of √N: x_k = (√N + m_k)/d_k, a_k = ⌊(a_0 + m_k)/d_k⌋. */
function rootCf(N: number, count: number) {
  const a0 = Math.floor(Math.sqrt(N));
  const rows: { m: number; d: number; a: number }[] = [{ m: 0, d: 1, a: a0 }];
  if (a0 * a0 === N) return { rows, period: 0 };
  let period = 0;
  while (rows.length < count) {
    const { m, d, a } = rows[rows.length - 1];
    const m1 = d * a - m;
    const d1 = (N - m1 * m1) / d;
    const a1 = Math.floor((a0 + m1) / d1);
    rows.push({ m: m1, d: d1, a: a1 });
    if (period === 0 && a1 === 2 * a0) period = rows.length - 1;
  }
  return { rows, period };
}

/** The continued fraction algorithm for an irrational x, with the convergents and the bound |x − p/q| < 1/q². */
export function CfExpansion() {
  const [kind, setKind] = useState<Kind>("root");
  const [N0, setN] = useState(23);
  const N = Math.min(Math.max(N0, 2), 999);
  const count = 14;
  let quot: number[];
  let x: number;
  let steps: string[] = [];
  let note = "";
  if (kind === "root") {
    const { rows, period } = rootCf(N, count);
    quot = rows.map((r) => r.a);
    x = Math.sqrt(N);
    if (rows.length === 1) {
      note = `${N} is a perfect square, so √${N} = ${quot[0]} is rational and the expansion stops at once.`;
    } else {
      steps = rows.slice(0, 6).map((r, k) => `x${k} = (√${N} + ${r.m})/${r.d}, a${k} = ${r.a}`);
      note = `The pairs (m_k, d_k) can take only finitely many values, so the expansion of √${N} is periodic: √${N} = [${quot[0]}; ${quot
        .slice(1, period + 1)
        .join(", ")} repeated], with period ${period} ending in 2a₀ = ${2 * quot[0]}.`;
    }
  } else if (kind === "pi") {
    quot = PI_CF.slice(0, count);
    x = Math.PI;
    note = "No pattern is known in the partial quotients of π. The large quotient 292 explains why 355/113 is so good.";
  } else if (kind === "e") {
    quot = E_CF.slice(0, count);
    x = Math.E;
    note = "Euler found the pattern e = [2; 1, 2, 1, 1, 4, 1, 1, 6, …]: the even numbers in order, separated by pairs of 1s.";
  } else {
    quot = Array(count).fill(1);
    x = (1 + Math.sqrt(5)) / 2;
    note = "All partial quotients are 1, the smallest possible, so the convergents (ratios of Fibonacci numbers) approach the golden ratio as slowly as possible.";
  }
  const P = [0, 1];
  const Q = [1, 0];
  for (const ak of quot) {
    P.push(ak * P[P.length - 1] + P[P.length - 2]);
    Q.push(ak * Q[Q.length - 1] + Q[Q.length - 2]);
  }
  const conv = quot
    .map((_, k) => ({ k, p: P[k + 2], q: Q[k + 2] }))
    .filter((c) => c.q < 2e6);
  return (
    <Viz label="continued fraction of an irrational number">
      <Controls>
        <Choice
          label="x"
          value={kind}
          options={[
            { value: "root", label: "√N" },
            { value: "pi", label: "π" },
            { value: "e", label: "e" },
            { value: "phi", label: "golden ratio" },
          ]}
          onChange={setKind}
        />
        {kind === "root" && <NumberField label="N" value={N} min={2} max={999} onChange={setN} />}
      </Controls>
      {steps.length > 0 && <p className="mono-line">{steps.join(";  ")}</p>}
      <p className="mono-line">
        [{quot[0]}; {quot.slice(1).join(", ")}
        {quot.length > 1 ? ", …" : ""}]
      </p>
      {quot.length > 1 && (
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>k</th>
              <th>p_k/q_k</th>
              <th>|x − p_k/q_k|</th>
              <th>1/q_k²</th>
            </tr>
          </thead>
          <tbody>
            {conv.map((c) => (
              <tr key={c.k}>
                <td>{c.k}</td>
                <td className="mono-line">
                  {c.p}/{c.q}
                </td>
                <td>{Math.abs(x - c.p / c.q).toExponential(2)}</td>
                <td>{(1 / (c.q * c.q)).toExponential(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Readout>{`${note}${quot.length > 1 ? " In every row the error is below 1/q_k², as the corollary to Theorem 5 promises." : ""}`}</Readout>
    </Viz>
  );
}
