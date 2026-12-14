"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { evalPoly, polyString } from "./poly";

function divisors(n: number) {
  const out: number[] = [];
  for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) out.push(d);
  return out;
}
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function RationalRoots() {
  const [c, setC] = useState([2, -3, -3, 2]); // 2x³ − 3x² − 3x + 2 = (x − 2)(2x − 1)(x + 1)
  const set = (k: number) => (v: number) => setC(c.map((x, i) => (i === k ? v : x)));
  const lead = c[3];
  const cons = c[0];
  const cands: { p: number; q: number }[] = [];
  if (cons !== 0) {
    for (const p of divisors(cons))
      for (const q of divisors(lead))
        if (gcd(p, q) === 1) {
          cands.push({ p, q });
          cands.push({ p: -p, q });
        }
  }
  cands.sort((u, v) => u.p / u.q - v.p / v.q);
  const val = (u: { p: number; q: number }) => evalPoly(c, u.p / u.q);
  const roots = cands.filter((u) => Math.abs(val(u)) < 1e-9);
  const show = (u: { p: number; q: number }) => (u.q === 1 ? fmt(u.p) : `${u.p < 0 ? "−" : ""}${Math.abs(u.p)}/${u.q}`);

  return (
    <Viz>
      <Controls>
        {[3, 2, 1, 0].map((k) => (
          <Stepper key={k} label={k === 0 ? "const" : k === 1 ? "x" : k === 2 ? "x²" : "x³"} value={c[k]} min={k === 3 ? 1 : -12} max={k === 3 ? 6 : 12} onChange={set(k)} format={fmt} />
        ))}
      </Controls>
      <p className="mono-line">p(x) = {polyString(c)}</p>
      {cons === 0 ? null : (
        <div className="chips">
          {cands.map((u) => (
            <span key={`${u.p}/${u.q}`} className={`chip ${Math.abs(val(u)) < 1e-9 ? "chip-hit" : ""}`} title={`p(${show(u)}) = ${fmt(val(u))}`}>
              {show(u)}
              <small>{fmt(val(u))}</small>
            </span>
          ))}
        </div>
      )}
      <Readout>
        {cons === 0
          ? "The constant term is 0, so x = 0 is a root and x is a factor. Take it out first, then look again."
          : `The candidates are ±p/q with p dividing ${fmt(Math.abs(cons))} and q dividing ${fmt(lead)}: ${cands.length} in all. Under each is the value of p there. ${roots.length ? `Rational roots: ${roots.map(show).join(", ")}.` : "None of them is a root, so this cubic has no rational root at all."}`}
      </Readout>
    </Viz>
  );
}
