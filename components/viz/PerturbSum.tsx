"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "geo" | "k2k" | "sq";

const TERM: Record<Kind, { label: string; a: (k: number, x: number) => number }> = {
  geo: { label: "x^k", a: (k, x) => x ** k },
  k2k: { label: "k·2^k", a: (k) => k * 2 ** k },
  sq: { label: "k²", a: (k) => k * k },
};

/** The perturbation method: write S_n + a_{n+1} in two ways and compare. */
export function PerturbSum() {
  const [n, setN] = useState(5);
  const [x, setX] = useState(3);
  const [kind, setKind] = useState<Kind>("k2k");
  const a = (k: number) => TERM[kind].a(k, x);
  const ks = Array.from({ length: n + 1 }, (_, k) => k);
  const S = ks.reduce((s, k) => s + a(k), 0);
  const left = S + a(n + 1);
  let rule = "";
  let derived = "";
  if (kind === "geo") {
    rule = `a₀ + Σ x^(k+1) = 1 + x·S, so S + x^(n+1) = 1 + xS`;
    derived = `S = (1 − x^(n+1))/(1 − x) = ${(1 - x ** (n + 1)) / (1 - x)}`;
  } else if (kind === "k2k") {
    rule = `a₀ + Σ (k+1)2^(k+1) = 2S + Σ 2^(k+1) = 2S + 2^(n+2) − 2`;
    derived = `S = (n+1)2^(n+1) − 2^(n+2) + 2 = (n − 1)2^(n+1) + 2 = ${(n - 1) * 2 ** (n + 1) + 2}`;
  } else {
    rule = `a₀ + Σ (k+1)² = S + 2Σk + (n+1): the S cancels!`;
    derived = `so (n+1)² = 2Σk + (n+1), giving Σk = n(n+1)/2 = ${(n * (n + 1)) / 2}, but not Σk²`;
  }
  return (
    <Viz label="the perturbation method">
      <Controls>
        <Choice label="term" value={kind} onChange={setKind} options={(Object.keys(TERM) as Kind[]).map((k) => ({ value: k, label: TERM[k].label }))} />
        <Stepper label="n" value={n} min={0} max={12} onChange={setN} />
        {kind === "geo" ? <Stepper label="x" value={x} min={-3} max={5} onChange={(v) => setX(v === 1 ? (x < 1 ? 2 : 0) : v)} /> : null}
      </Controls>
      <p className="mono-line">S = {ks.map((k) => a(k)).join(" + ").replace(/\+ -/g, "− ")} = {S}</p>
      <p className="mono-line">
        S + a(n+1) = {S} + {a(n + 1)} = {left}
      </p>
      <p className="mono-line">peel off the first term instead: {rule}</p>
      <p className="mono-line">{derived}</p>
      <Readout>
        {kind === "sq"
          ? `For k² the unknown sum appears with coefficient 1 on both sides and cancels, so the method finds Σ k instead. With n = ${n}, Σ k = ${(n * (n + 1)) / 2}.`
          : `Both ways of writing S + a(n+1) must agree, and solving for S gives ${derived.split("= ").pop()}, matching the direct total ${S}.`}
      </Readout>
    </Viz>
  );
}
