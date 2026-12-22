"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { sup } from "./poly";

const B = (n: number) => BigInt(n);
const ZERO = B(0);
const ONE = B(1);
const gcdBig = (a: bigint, b: bigint): bigint => (b === ZERO ? (a < ZERO ? -a : a) : gcdBig(b, a % b));
const mulPoly = (f: bigint[], g: bigint[]) => {
  const out = Array<bigint>(f.length + g.length - 1).fill(ZERO);
  f.forEach((a, i) => g.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};
const SCALE = 60;
const TEN = B(10) ** B(SCALE);
/** e^k with 60 decimals, as an integer times 10^-60. */
const expBig = (k: number) => {
  let term = TEN * B(10) ** B(10);
  let sum = ZERO;
  for (let j = 1; term > ZERO; j++) {
    sum += term;
    term = (term * B(k)) / B(j);
  }
  return sum / B(10) ** B(10);
};
/** F(k) for F = f + f′ + f″ + …, f = x^(p−1) (x−1)^p … (x−n)^p / (p−1)! */
const values = (n: number, p: number) => {
  let g: bigint[] = [ONE];
  for (let i = 1; i < p; i++) g = mulPoly(g, [ZERO, ONE]);
  for (let k = 1; k <= n; k++) for (let i = 0; i < p; i++) g = mulPoly(g, [B(-k), ONE]);
  let fact = ONE;
  for (let i = 2; i < p; i++) fact *= B(i);
  const F = Array<bigint>(n + 1).fill(ZERO);
  while (g.length) {
    for (let k = 0; k <= n; k++) F[k] += g.reduceRight((s, a) => s * B(k) + a, ZERO);
    g = g.slice(1).map((a, i) => a * B(i + 1));
  }
  return F.map((v) => v / fact);
};
const dec = (v: bigint, digits: number) => {
  const neg = v < ZERO;
  const w = neg ? -v : v;
  const cut = w / B(10) ** B(SCALE - digits);
  const s = String(cut).padStart(digits + 1, "0");
  return `${neg ? "−" : ""}${s.slice(0, -digits)}.${s.slice(-digits)}`;
};
const sci = (v: bigint) => {
  const x = Number(v) / 1e60;
  return Math.abs(x) >= 0.001 && Math.abs(x) < 1e6 ? x.toPrecision(3) : x.toExponential(2).replace("-", "−").replace("+", "");
};

/** Hermite's approximations F(k)/F(0) of the powers of e with one common denominator. */
export function HermiteSqueeze() {
  const [n, setN] = useState<"1" | "2" | "3">("1");
  const [p, setP] = useState(3);
  const F = values(Number(n), p);
  const rows = F.slice(1).map((v, i) => {
    const e = expBig(i + 1);
    const d = gcdBig(v, F[0]);
    const q = (v * TEN) / F[0];
    return { k: i + 1, frac: `${v / d < ZERO === F[0] / d < ZERO ? "" : "−"}${String(v / d).replace("-", "")} / ${String(F[0] / d).replace("-", "")}`, q, e, diff: v * TEN - e * F[0] };
  });
  return (
    <Viz label="Hermite's approximations">
      <Controls>
        <Choice label="powers of e" value={n} options={(["1", "2", "3"] as const).map((v) => ({ value: v, label: ["e", "e and e²", "e, e² and e³"][Number(v) - 1] }))} onChange={setN} />
        <Stepper label="p" value={p} min={2} max={12} onChange={setP} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table className="viz-table viz-table-tight" style={{ width: "auto", margin: "0 auto" }}>
          <thead>
            <tr>
              <th>k</th>
              <th>F(k) / F(0) as a decimal</th>
              <th>eᵏ</th>
              <th>|F(k) − eᵏ F(0)|</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td>{r.k}</td>
                <td>{dec(r.q, 14)}</td>
                <td>{dec(r.e, 14)}</td>
                <td>{sci(r.diff < ZERO ? -r.diff : r.diff)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        f = x{p > 2 ? sup(p - 1) : ""}
        {Array.from({ length: Number(n) }, (_, i) => `(x − ${i + 1})${sup(p)}`).join("")} / {p - 1}!. F(0) = {String(F[0]).replace("-", "−")}
        {F[0].toString().length < 16 ? `, and e ≈ ${rows[0].frac}` : ""}. The integers have up to {String(F[Number(n)]).replace("-", "").length} digits. The differences in the last column {rows.every((r) => Math.abs(Number(r.diff) / 1e60) < 1) ? "are already smaller than 1" : "are not yet small; increase p"}.
      </Readout>
    </Viz>
  );
}
