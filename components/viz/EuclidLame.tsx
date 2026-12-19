"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765];

/** The divisions r_{i-1} = r_i q_i + r_{i+1} of the Euclidean algorithm on (a, b), a ≥ b > 0. */
function steps(a: number, b: number): { r0: number; r1: number; q: number; r2: number }[] {
  const out = [];
  while (b > 0) {
    out.push({ r0: a, r1: b, q: Math.floor(a / b), r2: a % b });
    [a, b] = [b, a % b];
  }
  return out;
}

export function EuclidLame() {
  const [a, setA] = useState(89);
  const [b, setB] = useState(55);
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  const s = steps(big, small);
  const digits = String(small).length;
  let worst = 0;
  let worstPair = [1, 1];
  // n divisions force b ≥ f_{n+1} (FIB[i] is f_{i+2}), and the consecutive pair (f_{n+2}, f_{n+1}) needs exactly n.
  for (let i = 0; i + 1 < FIB.length; i++) {
    if (FIB[i] <= small) {
      worst = i + 1;
      worstPair = [FIB[i + 1], FIB[i]];
    }
  }
  return (
    <Viz label="Lamé's theorem and the Euclidean algorithm">
      <Controls>
        <Stepper label="a" value={a} min={1} max={2000} onChange={setA} />
        <Stepper label="b" value={b} min={1} max={2000} onChange={setB} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <tbody>
          {s.map((r, i) => (
            <tr key={i}>
              <td className="mono-line">{`${r.r0} = ${r.r1} · ${r.q} + ${r.r2}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`gcd(${big}, ${small}) = ${s[s.length - 1].r1}, found with ${s.length} division${s.length === 1 ? "" : "s"}. Lamé's bound: at most 5 × ${digits} = ${5 * digits}, since ${small} has ${digits} digit${digits === 1 ? "" : "s"}. Among all b ≤ ${small}, the most divisions is ${worst}, reached first at the consecutive Fibonacci numbers (${worstPair[0]}, ${worstPair[1]}).`}
      </Readout>
    </Viz>
  );
}
