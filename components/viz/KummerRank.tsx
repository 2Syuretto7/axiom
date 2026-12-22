"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { inv, mod } from "./gfp";

const primes = [2, 3, 5, 7];
const pool = [2, 3, 5, 6, 10, 12, 14, 15, 18, 20, 21, 24, 28, 35, 36, 45];
const vec = (a: number) =>
  primes.map((p) => {
    let e = 0;
    for (let b = a; b % p === 0; b /= p) e++;
    return e;
  });
const rank = (rows: number[][], n: number) => {
  let r = 0;
  const M = rows.map((v) => v.map((x) => mod(x, n)));
  for (let c = 0; c < primes.length && r < M.length; c++) {
    const k = M.findIndex((v, i) => i >= r && v[c] !== 0);
    if (k < 0) continue;
    [M[r], M[k]] = [M[k], M[r]];
    const u = inv(M[r][c], n);
    M[r] = M[r].map((x) => (x * u) % n);
    M.forEach((v, i) => {
      if (i !== r) M[i] = v.map((x, j) => mod(x - v[c] * M[r][j], n));
    });
    r++;
  }
  return r;
};

/** The degree of F(ⁿ√a₁, …, ⁿ√aᵣ) as n to the rank of the exponent vectors modulo n, for n = 2 and 3. */
export function KummerRank() {
  const [n, setN] = useState<"2" | "3">("2");
  const [chosen, setChosen] = useState([6, 10, 15]);
  const k = Number(n);
  const r = rank(chosen.map(vec), k);
  const cell = { padding: "2px 12px", textAlign: "center" as const };
  return (
    <Viz label="independent roots">
      <Controls>
        <Choice label="roots" value={n} options={[{ value: "2", label: "square roots over ℚ" }, { value: "3", label: "cube roots over ℚ(ω)" }]} onChange={setN} />
      </Controls>
      <div className="choice" role="group" aria-label="numbers under the root" style={{ flexWrap: "wrap" }}>
        {pool.map((a) => {
          const on = chosen.includes(a);
          return (
            <button key={a} type="button" className="choice-option" aria-pressed={on} onClick={() => setChosen(on ? chosen.filter((b) => b !== a) : [...chosen, a].sort((x, y) => x - y))}>
              {a}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", overflowX: "auto" }}>
        <table className="viz-table viz-table-tight" style={{ width: "auto" }}>
          <thead>
            <tr>
              <th style={cell}>a</th>
              {primes.map((p) => (
                <th key={p} style={cell}>
                  exponent of {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chosen.map((a) => (
              <tr key={a}>
                <td style={cell}>{a}</td>
                {vec(a).map((e, i) => (
                  <td key={primes[i]} style={{ ...cell, color: e % k ? "var(--error)" : undefined, opacity: e % k ? 1 : 0.4 }}>
                    {e % k}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {chosen.length === 0
          ? "Choose some numbers."
          : `The ${chosen.length} vector${chosen.length === 1 ? "" : "s"} modulo ${k} span${chosen.length === 1 ? "s" : ""} a space of dimension ${r} over 𝔽${k === 2 ? "₂" : "₃"}. So adjoining the ${chosen.length} root${chosen.length === 1 ? "" : "s"} gives an extension of degree ${k}${["⁰", "¹", "²", "³", "⁴"][r]} = ${k ** r}, with a group that is a product of ${r} cyclic group${r === 1 ? "" : "s"} of order ${k}.${r < chosen.length ? " The roots are not independent: some of them come for free." : ""}`}
      </Readout>
    </Viz>
  );
}
