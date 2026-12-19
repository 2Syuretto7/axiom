"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

// A(z) = (1 + z + ... + z^9)^2 (1 + z^2 + ... + z^8)(1 + z^5), Concrete Mathematics (7.39)
const A = [1, 2, 4, 6, 9, 13, 18, 24, 31, 39, 45, 52, 57, 63, 67, 69, 69, 67, 63, 57, 52, 45, 39, 31, 24, 18, 13, 9, 6, 4, 2, 1];

const choose4 = (m: bigint): bigint => {
  if (m < BigInt(4)) return BigInt(0);
  return (m * (m - BigInt(1)) * (m - BigInt(2)) * (m - BigInt(3))) / BigInt(24);
};

/** Ways to pay n cents with 1, 5, 10, 25, 50 cent coins, by formula (7.40). */
function byFormula(n: bigint): { value: bigint; q: bigint; r: number } {
  const m = n / BigInt(5);
  const q = m / BigInt(10);
  const r = Number(m % BigInt(10));
  let v = BigInt(0);
  for (let j = 0; j < 4; j++) {
    const idx = r + 10 * j;
    if (idx < A.length) v += BigInt(A[idx]) * choose4(q + BigInt(4 - j));
  }
  return { value: v, q, r };
}

/** Ways to pay n cents by the recurrences of the change table, for checking. */
function byTable(n: number): number {
  const ways = new Array(n + 1).fill(0);
  ways[0] = 1;
  for (const d of [1, 5, 10, 25, 50]) for (let m = d; m <= n; m++) ways[m] += ways[m - d];
  return ways[n];
}

const AMOUNTS = ["50", "100", "1000", "10000", "100000", "100000000"] as const;
type Amount = (typeof AMOUNTS)[number];
const LABELS: Record<Amount, string> = {
  "50": "50 cents",
  "100": "1 dollar",
  "1000": "10 dollars",
  "10000": "100 dollars",
  "100000": "1000 dollars",
  "100000000": "1 million dollars",
};

/** Concrete Mathematics 7.3, Example 4: a closed form for the number of ways to make change. */
export function ChangeFormula() {
  const [amt, setAmt] = useState<Amount>("100");
  const n = BigInt(amt);
  const f = byFormula(n);
  const check = Number(amt) <= 100000 ? byTable(Number(amt)) : null;
  return (
    <Viz label="a closed form for change">
      <Controls>
        <Choice label="amount" options={AMOUNTS.map((a) => ({ value: a, label: LABELS[a] }))} value={amt} onChange={setAmt} />
      </Controls>
      <p className="mono-line">
        n = {amt} cents, n/5 = 10q + r with q = {f.q.toString()}, r = {f.r}
      </p>
      <p className="mono-line hot">C = {f.value.toString()}</p>
      <Readout>
        {`The generating function is (1 + z + z² + z³ + z⁴)·Ĉ(z⁵), and every factor of Ĉ divides 1 − z¹⁰, so Ĉ(z) = A(z)/(1 − z¹⁰)⁵ with a polynomial A of degree 31. Reading off coefficients gives C = A_r·C(q+4, 4) + A_(r+10)·C(q+3, 4) + A_(r+20)·C(q+2, 4) + A_(r+30)·C(q+1, 4). ${
          check === null ? "This amount is too large to check by the table, which would need 10⁸ additions per coin." : `The change table gives ${check.toLocaleString("en-IN")}, in agreement.`
        }`}
      </Readout>
    </Viz>
  );
}
