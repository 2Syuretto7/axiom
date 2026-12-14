"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

function pairs(c: number): [number, number][] {
  const out: [number, number][] = [];
  const n = Math.abs(c);
  for (let d = -n; d <= n; d++) {
    if (d === 0 || n % Math.abs(d) !== 0) continue;
    const q = c / d;
    if (d <= q) out.push([d, q]);
  }
  return out;
}

const sgn = (n: number) => (n < 0 ? ` − ${-n}` : ` + ${n}`);
const br = (n: number) => (n < 0 ? `(${fmt(n)})` : fmt(n));

export function FactorPairs({ b: b0 = "5", c: c0 = "6" }: Record<string, string>) {
  const [b, setB] = useState(Number(b0));
  const [c, setC] = useState(Number(c0));
  const list = c === 0 ? [] : pairs(c);
  const hit = list.find(([p, q]) => p + q === b);
  const quad = `x²${b === 0 ? "" : b === 1 ? " + x" : b === -1 ? " − x" : sgn(b) + "x"}${c === 0 ? "" : sgn(c)}`;

  return (
    <Viz>
      <Controls>
        <Stepper label="b" value={b} min={-12} max={12} onChange={setB} format={fmt} />
        <Stepper label="c" value={c} min={-24} max={24} onChange={setC} format={fmt} />
      </Controls>
      <p className="mono-line">{quad}</p>
      {c === 0 ? null : (
        <table className="viz-table">
          <thead>
            <tr>
              <th>p</th>
              <th>q</th>
              <th>pq</th>
              <th>p + q</th>
            </tr>
          </thead>
          <tbody>
            {list.map(([p, q]) => (
              <tr key={`${p},${q}`} className={hit && hit[0] === p && hit[1] === q ? "now" : undefined}>
                <td className="num">{fmt(p)}</td>
                <td className="num">{fmt(q)}</td>
                <td className="num">{fmt(p * q)}</td>
                <td className={`num ${p + q === b ? "hot" : ""}`}>{fmt(p + q)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mono-line">
        {c === 0 ? (
          <>
            = <span className="hot">x(x{b === 0 ? "" : sgn(b)})</span>
          </>
        ) : hit ? (
          <>
            = <span className="hot">(x{sgn(hit[0])})(x{sgn(hit[1])})</span>
          </>
        ) : (
          "no pair of integers works"
        )}
      </p>
      <Readout>
        {c === 0
          ? "With no constant term, x is a common factor of both terms."
          : hit
            ? `${fmt(hit[0])} × ${br(hit[1])} = ${fmt(c)} and ${fmt(hit[0])} + ${br(hit[1])} = ${fmt(b)}, so the quadratic factorises.`
            : `Every pair of integers with product ${fmt(c)} is listed, and none has sum ${fmt(b)}. So ${quad} has no factorisation with integer coefficients.`}
      </Readout>
    </Viz>
  );
}
