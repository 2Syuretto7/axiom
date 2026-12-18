"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function cfSqrt(d: number): number[] {
  const a0 = Math.floor(Math.sqrt(d));
  if (a0 * a0 === d) return [a0];
  const out = [a0];
  let m = 0;
  let q = 1;
  let a = a0;
  while (a !== 2 * a0) {
    m = q * a - m;
    q = (d - m * m) / q;
    a = Math.floor((a0 + m) / q);
    out.push(a);
  }
  return out;
}

/** Solve x² − dy² = 1 from the convergents of √d, marking p² − dq² for each convergent. */
export function PellSolver() {
  const [d0, setD] = useState(13);
  const d = Math.min(Math.max(d0, 2), 999);
  const cf = cfSqrt(d);
  const n = cf.length - 1;
  const square = n === 0;
  const D = BigInt(d);
  const rows: { k: number; a: number; p: bigint; q: bigint; v: bigint }[] = [];
  if (!square) {
    const len = n % 2 === 0 ? n : 2 * n;
    let p1 = BigInt(1);
    let p2 = BigInt(0);
    let q1 = BigInt(0);
    let q2 = BigInt(1);
    for (let k = 0; k < len; k++) {
      const a = k === 0 ? cf[0] : cf[((k - 1) % n) + 1];
      const A = BigInt(a);
      const p = A * p1 + p2;
      const q = A * q1 + q2;
      rows.push({ k, a, p, q, v: p * p - D * q * q });
      p2 = p1;
      p1 = p;
      q2 = q1;
      q1 = q;
    }
  }
  const last = rows[rows.length - 1];
  const neg = rows.find((r) => r.v === BigInt(-1));
  const show = rows.length > 24 ? [...rows.slice(0, 10), ...rows.slice(-6)] : rows;
  let second = "";
  if (last) {
    const x2 = last.p * last.p + D * last.q * last.q;
    const y2 = BigInt(2) * last.p * last.q;
    second = `${x2} + ${y2}√${d}`;
  }
  return (
    <Viz label="Pell's equation by continued fractions">
      <Controls>
        <NumberField label="d" value={d} min={2} max={999} onChange={setD} />
      </Controls>
      {square ? (
        <p className="mono-line">{d} is a perfect square: x² − {d}y² = (x − {cf[0]}y)(x + {cf[0]}y) = 1 has only the trivial solutions.</p>
      ) : (
        <>
          <p className="mono-line">
            √{d} = [{cf[0]}; {cf.slice(1).join(", ")} repeated], period n = {n}
          </p>
          <table className="viz-table viz-table-tight">
            <thead>
              <tr>
                <th>k</th>
                <th>a_k</th>
                <th>p_k</th>
                <th>q_k</th>
                <th>p_k² − {d}q_k²</th>
              </tr>
            </thead>
            <tbody>
              {show.map((r, i) => (
                <tr key={r.k} className={r.v === BigInt(1) || r.v === BigInt(-1) ? "hot" : undefined}>
                  <td>{i > 0 && show[i - 1].k !== r.k - 1 ? `… ${r.k}` : r.k}</td>
                  <td>{r.a}</td>
                  <td className="mono-line">{r.p.toString()}</td>
                  <td className="mono-line">{r.q.toString()}</td>
                  <td>{r.v.toString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <Readout>
        {square
          ? "Choose a non-square d."
          : `The period has length ${n}, which is ${n % 2 === 0 ? "even" : "odd"}, so the fundamental solution comes from p_${rows.length - 1}/q_${rows.length - 1}: x = ${last.p}, y = ${last.q} (${last.p.toString().length} digit${last.p.toString().length === 1 ? "" : "s"}). ${
              neg ? `Since n is odd, p_${neg.k}/q_${neg.k} solves x² − ${d}y² = −1: ${neg.p}² − ${d}·${neg.q}² = −1. ` : `Since n is even, x² − ${d}y² = −1 has no solution. `
            }Squaring x + y√${d} gives the next solution, ${second}. The values p_k² − ${d}q_k² alternate in sign and stay below 1 + 2√${d} ≈ ${(1 + 2 * Math.sqrt(d)).toFixed(1)} in size.`}
      </Readout>
    </Viz>
  );
}
