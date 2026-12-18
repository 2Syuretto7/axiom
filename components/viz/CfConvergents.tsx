"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz, gcd } from "./parts";
import { Plot } from "./plot";

/** The continued fraction of a/b from Euclid's algorithm, with the p_k, q_k table and the alternating convergents. */
export function CfConvergents() {
  const [a, setA] = useState(172);
  const [b, setB] = useState(51);
  const steps: string[] = [];
  const quot: number[] = [];
  let x = a;
  let y = b;
  while (y !== 0 && quot.length < 30) {
    const q = Math.floor(x / y);
    const r = x - q * y;
    steps.push(`${x} = ${q}·${y} + ${r}`);
    quot.push(q);
    x = y;
    y = r;
  }
  // p_{-2} = 0, p_{-1} = 1, q_{-2} = 1, q_{-1} = 0, then p_k = a_k p_{k-1} + p_{k-2}.
  const P = [0, 1];
  const Q = [1, 0];
  for (const ak of quot) {
    P.push(ak * P[P.length - 1] + P[P.length - 2]);
    Q.push(ak * Q[Q.length - 1] + Q[Q.length - 2]);
  }
  const p = P.slice(2);
  const q = Q.slice(2);
  const target = a / b;
  const n = quot.length - 1;
  const pts = quot.slice(0, n).map((_, k) => {
    const e = p[k] / q[k] - target;
    const digits = Math.min(12, -Math.log10(Math.abs(e)));
    return { k, s: Math.sign(e), h: Math.max(digits, 0.15) };
  });
  const top = Math.max(1, ...pts.map((t) => t.h)) + 0.5;
  const g = gcd(a, b);
  return (
    <Viz label="continued fraction and convergents">
      <Controls>
        <NumberField label="a" value={a} min={1} max={99999} onChange={setA} />
        <NumberField label="b" value={b} min={1} max={99999} onChange={setB} />
      </Controls>
      <p className="mono-line">{steps.join(";  ")}</p>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>k</th>
            {quot.map((_, k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>a_k</td>
            {quot.map((v, k) => (
              <td key={k}>{v}</td>
            ))}
          </tr>
          <tr>
            <td>p_k</td>
            {p.map((v, k) => (
              <td key={k}>{v}</td>
            ))}
          </tr>
          <tr>
            <td>q_k</td>
            {q.map((v, k) => (
              <td key={k}>{v}</td>
            ))}
          </tr>
          <tr>
            <td>p_k q_(k−1) − q_k p_(k−1)</td>
            {p.map((v, k) => (
              <td key={k}>{k === 0 ? "" : v * q[k - 1] - q[k] * p[k - 1]}</td>
            ))}
          </tr>
        </tbody>
      </table>
      {pts.length > 0 && (
        <Plot xmin={-0.5} xmax={Math.max(n, 2) - 0.5} ymin={-top} ymax={top} width={460} height={220} label="signed accuracy of the convergents">
          {(sc) => (
            <g>
              {pts.map((t) => (
                <g key={t.k}>
                  <line x1={sc.x(t.k)} x2={sc.x(t.k)} y1={sc.y(0)} y2={sc.y(t.s * t.h)} stroke="var(--link)" strokeWidth={3} />
                  <circle cx={sc.x(t.k)} cy={sc.y(t.s * t.h)} r={4} fill="var(--link)" />
                </g>
              ))}
            </g>
          )}
        </Plot>
      )}
      <Readout>
        {`${a}/${b} = [${quot[0]}; ${quot.slice(1).join(", ")}]${g > 1 ? ` (in lowest terms ${a / g}/${b / g}, since gcd = ${g})` : ""}. Each bar is a convergent C_k = p_k/q_k before the last: it points up when C_k > ${a}/${b} and down when C_k < ${a}/${b}, and its height is the number of correct decimal places, −log₁₀|C_k − ${a}/${b}|. The convergents alternate sides and close in, and the last row shows p_k q_(k−1) − q_k p_(k−1) = (−1)^(k−1).`}
      </Readout>
    </Viz>
  );
}
