"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function factor(n: number): [number, number][] {
  const out: [number, number][] = [];
  let m = n;
  for (let p = 2; p * p <= m; p++) {
    if (m % p) continue;
    let k = 0;
    while (m % p === 0) {
      m /= p;
      k++;
    }
    out.push([p, k]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
}

function divisors(n: number) {
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= n; d++)
    if (n % d === 0) {
      small.push(d);
      if (d * d !== n) large.unshift(n / d);
    }
  return [...small, ...large];
}

const sup = (k: number) => String(k).replace(/\d/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]);

/** Lay the divisors of n = p^k · m out as a table: row a holds p^a times each divisor of m, so τ and σ factor. */
export function DivisorLattice() {
  const [n, setN] = useState(180);
  const f = factor(n);
  if (n === 1 || f.length === 0)
    return (
      <Viz label="the divisors of n as a table">
        <Controls>
          <NumberField label="n" value={n} min={1} max={9999999} onChange={setN} />
        </Controls>
        <Readout>1 has the single divisor 1, so τ(1) = σ(1) = 1.</Readout>
      </Viz>
    );
  const [p, k] = f[0];
  const m = n / p ** k;
  const cols = divisors(m);
  const rows = Array.from({ length: k + 1 }, (_, a) => p ** a);
  const tau = rows.length * cols.length;
  const sigmaP = rows.reduce((s, r) => s + r, 0);
  const sigmaM = cols.reduce((s, c) => s + c, 0);
  const shownCols = cols.slice(0, 30);
  const canon = f.map(([q, e]) => (e > 1 ? `${q}${sup(e)}` : `${q}`)).join(" · ");
  return (
    <Viz label="the divisors of n as a table">
      <Controls>
        <NumberField label="n" value={n} min={1} max={9999999} onChange={setN} />
      </Controls>
      <p className="mono-line">
        n = {canon} = {p}
        {k > 1 ? sup(k) : ""} · {m}
      </p>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>×</th>
              {shownCols.map((c) => (
                <th key={c}>{c}</th>
              ))}
              {cols.length > 30 ? <th>…</th> : null}
              <th>row sum</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <th>{r}</th>
                {shownCols.map((c) => (
                  <td key={c}>{r * c}</td>
                ))}
                {cols.length > 30 ? <td>…</td> : null}
                <td className="hot">{r * sigmaM}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`Every divisor of ${n} is a power of ${p} (the row) times a divisor of ${m} (the column), in exactly one way. So τ(${n}) = ${rows.length} × ${cols.length} = ${tau}, and σ(${n}) = (${rows.join(" + ")}) × ${sigmaM} = ${sigmaP} × ${sigmaM} = ${sigmaP * sigmaM}. ${m > 1 ? `Repeating the split on ${m} gives τ(n) = ${f.map(([, e]) => e + 1).join(" × ")} and σ(n) as a product of one geometric sum per prime.` : ""}`}
      </Readout>
    </Viz>
  );
}
