"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const SECRET = [3, 5, 11, 20, 41];
const M = 85;
const MULTS = Array.from({ length: M - 2 }, (_, i) => i + 2).filter((a) => gcd(a, M) === 1);

/** Merkle–Hellman: disguise a superincreasing sequence by a ↦ aa mod m; the owner undoes the disguise with a⁻¹ and solves the easy knapsack greedily. */
export function KnapsackCipher() {
  const [ai, setAi] = useState(MULTS.indexOf(44));
  const [letter, setLetter] = useState(7);
  const a = MULTS[ai];
  let c = 1;
  while ((a * c) % M !== 1) c++;
  const pub = SECRET.map((s) => (a * s) % M);
  const bits = letter.toString(2).padStart(5, "0").split("").map(Number);
  const S = bits.reduce((t, x, i) => t + x * pub[i], 0);
  const S2 = (c * S) % M;
  const steps: string[] = [];
  let rest = S2;
  const found = [0, 0, 0, 0, 0];
  for (let i = SECRET.length - 1; i >= 0; i--) {
    if (rest >= SECRET[i]) {
      found[i] = 1;
      steps.push(`${rest} ≥ ${SECRET[i]}: take it, leaving ${rest - SECRET[i]}`);
      rest -= SECRET[i];
    } else steps.push(`${rest} < ${SECRET[i]}: skip`);
  }
  return (
    <Viz label="the Merkle–Hellman knapsack cryptosystem">
      <Controls>
        <Stepper label="multiplier a" value={ai} min={0} max={MULTS.length - 1} onChange={setAi} format={(v) => String(MULTS[v])} />
        <Stepper label="letter" value={letter} min={0} max={25} onChange={setLetter} format={(v) => String.fromCharCode(65 + v)} />
      </Controls>
      <p className="mono-line">secret superincreasing: {SECRET.join(", ")}; m = {M}, a = {a}, a⁻¹ = {c}</p>
      <p className="mono-line">public key: {pub.join(", ")}</p>
      <p className="mono-line">
        {String.fromCharCode(65 + letter)} = {bits.join("")} → S = {bits.map((x, i) => (x ? pub[i] : null)).filter((v) => v !== null).join(" + ") || "0"} = {S}
      </p>
      <p className="mono-line">
        owner: {c}·{S} mod {M} = {S2}
      </p>
      {steps.map((s, i) => (
        <p key={i} className="mono-line">
          {s}
        </p>
      ))}
      <Readout>
        {`An eavesdropper must find which of ${pub.join(", ")} add up to ${S}, a knapsack problem with no visible structure. The owner multiplies by a⁻¹ = ${c}, which turns the public numbers back into ${SECRET.join(", ")}, and solves ${S2} greedily from the largest term down, recovering ${found.join("")}, the letter ${String.fromCharCode(65 + parseInt(found.join(""), 2))}.`}
      </Readout>
    </Viz>
  );
}
