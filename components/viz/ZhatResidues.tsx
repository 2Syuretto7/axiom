"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { mod } from "./gfp";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** The residue modulo n that is e modulo the l-part of n and 0 modulo the rest. */
const part = (n: number, l: number, e: number) => {
  let q = 1;
  while (n % (q * l) === 0) q *= l;
  const m = n / q;
  for (let t = 0; t < n; t += m) if (mod(t - e, q) === 0) return t;
  return 0;
};
const KINDS = [
  { value: "power", label: "φ^t" },
  { value: "two", label: "1 at 2, 0 at other primes" },
  { value: "odd", label: "0 at 2, 1 at other primes" },
  { value: "fact", label: "1! + 2! + 3! + …" },
] as const;
type Kind = (typeof KINDS)[number]["value"];

/** Elements of Ẑ as compatible residues, and what they do on the finite fields. */
export function ZhatResidues() {
  const [kind, setKind] = useState<Kind>("two");
  const [t, setT] = useState(-1);
  const res = (n: number) => {
    if (kind === "power") return mod(t, n);
    if (kind === "two") return part(n, 2, 1);
    if (kind === "odd") return mod(1 - part(n, 2, 1), n);
    let s = 0;
    let f = 1;
    for (let k = 1; k <= n; k++) {
      f = (f * k) % n;
      s += f;
    }
    return s % n;
  };
  const ns = Array.from({ length: 24 }, (_, i) => i + 1);
  const [n, setN] = useState(12);
  const r = res(n);
  return (
    <Viz label="elements of the group Ẑ">
      <Controls>
        <Choice label="element" value={kind} options={KINDS.map((k) => ({ ...k }))} onChange={setKind} />
        {kind === "power" ? <Stepper label="t" value={t} min={-12} max={30} onChange={setT} format={(v) => String(v).replace("-", "−")} /> : null}
      </Controls>
      <div className="choice" role="group" aria-label="residues modulo n" style={{ flexWrap: "wrap", justifyContent: "center" }}>
        {ns.map((k) => (
          <button key={k} type="button" className="choice-option" aria-pressed={k === n} onClick={() => setN(k)} style={n % k === 0 && k !== n ? { borderColor: "var(--link)" } : undefined}>
            {res(k)} mod {k}
          </button>
        ))}
      </div>
      <Readout>
        On the field with p^{n} elements the automorphism is a ↦ a^(p^{r}){r === 0 ? ", the identity" : ""}. Its fixed field there has p^{gcd(r, n) || n} elements. The framed residues belong to the divisors of {n}, and {r} leaves them as remainders: {ns.filter((k) => n % k === 0 && k > 1).map((k) => `${r} ≡ ${res(k)} mod ${k}`).join(", ") || "nothing to check"}.
        {kind === "power" ? "" : " No single integer t gives all residues at once."}
      </Readout>
    </Viz>
  );
}
