"use client";

import { useState } from "react";
import { add, mul, rem, show, type P } from "./gfp";
import { Choice, Controls, Readout, Viz } from "./parts";

const FIELDS = {
  f4: { p: 2, f: [1, 1, 1], label: "F₂, x² + x + 1" },
  f8: { p: 2, f: [1, 1, 0, 1], label: "F₂, x³ + x + 1" },
  f9: { p: 3, f: [1, 0, 1], label: "F₃, x² + 1" },
  bad: { p: 2, f: [1, 0, 1], label: "F₂, x² + 1" },
} as const;
type Key = keyof typeof FIELDS;

/** Dummit and Foote 13.1: arithmetic in F[x]/(p(x)). Multiply two elements as polynomials in θ, then use p(θ) = 0 to come back below the degree of p. The last choice is reducible, and has zero divisors. */
export function AdjoinRoot() {
  const [k, setK] = useState<Key>("f8");
  const [a, setA] = useState(3);
  const [b, setB] = useState(6);
  const { p, f } = FIELDS[k];
  const n = f.length - 1;
  const size = p ** n;
  const el = (m: number): P => {
    const c = Array.from({ length: n }, (_, i) => Math.floor(m / p ** i) % p);
    while (c.length && c[c.length - 1] === 0) c.pop();
    return c;
  };
  const A = el(a % size);
  const B = el(b % size);
  const raw = mul(A, B, p);
  const prod = rem(raw, [...f], p);
  const top = rem([...Array(n).fill(0), 1], [...f], p);
  const inverse = Array.from({ length: size }, (_, m) => m).find((m) => rem(mul(A, el(m), p), [...f], p).join() === "1");
  const row = (label: string, v: number, set: (m: number) => void) => (
    <div className="choice" role="group" aria-label={label} style={{ flexWrap: "wrap", justifyContent: "center", margin: "8px auto" }}>
      {Array.from({ length: size }, (_, m) => (
        <button key={m} type="button" className="choice-option" aria-pressed={v % size === m} onClick={() => set(m)} style={{ textTransform: "none" }}>
          {show(el(m), "θ")}
        </button>
      ))}
    </div>
  );
  return (
    <Viz label="computing with an adjoined root">
      <Controls>
        <Choice<Key> label="Field and polynomial" value={k} onChange={setK} options={(Object.keys(FIELDS) as Key[]).map((value) => ({ value, label: FIELDS[value].label }))} />
      </Controls>
      <p style={{ textAlign: "center", fontSize: 14 }}>first element a</p>
      {row("a", a, setA)}
      <p style={{ textAlign: "center", fontSize: 14 }}>second element b</p>
      {row("b", b, setB)}
      <p className="mono-line" style={{ textAlign: "center" }}>
        rule: θ{["", "", "²", "³"][n]} = {show(top, "θ")} · a + b = {show(add(A, B, p), "θ")}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        ab = {show(raw, "θ")} = {show(prod, "θ")}
      </p>
      <Readout>
        {A.length === 0
          ? "a is 0, the only element that needs no inverse."
          : inverse !== undefined
            ? `The inverse of a = ${show(A, "θ")} is ${show(el(inverse), "θ")}.`
            : `a = ${show(A, "θ")} has no inverse.`}{" "}
        {k === "bad"
          ? "x² + 1 = (x + 1)² over F₂, so θ + 1 is not zero and yet its square is. A reducible polynomial does not give a field."
          : `The polynomial has no factors over F${p === 2 ? "₂" : "₃"}, and every one of the ${size - 1} non-zero elements has an inverse: these ${size} elements form a field.`}
      </Readout>
    </Viz>
  );
}
