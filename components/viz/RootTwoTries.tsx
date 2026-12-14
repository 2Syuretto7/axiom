"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

const GOOD = [1, 2, 5, 12, 29, 70, 169, 408, 985];

export function RootTwoTries({ q: q0 = "5" }: Record<string, string>) {
  const [q, setQ] = useState(Number(q0));
  const p = Math.round(q * Math.SQRT2);
  const diff = p * p - 2 * q * q;
  const next = GOOD.find((g) => g > q) ?? GOOD[0];

  return (
    <Viz>
      <Controls>
        <NumberField label="Denominator q" value={q} min={1} max={1000} onChange={setQ} />
        <button type="button" className="button button-tertiary button-small" onClick={() => setQ(next)}>
          Try a very good one
        </button>
      </Controls>
      <p className="mono-line" style={{ fontSize: 22, lineHeight: "32px" }}>
        {p}/{q} = {(p / q).toFixed(6)}
      </p>
      <p className="mono-line">
        p² = {p}² = {p * p}
      </p>
      <p className="mono-line">
        2q² = 2 × {q}² = {2 * q * q}
      </p>
      <p className="mono-line">
        p² − 2q² = <span className="hot">{diff}</span>
      </p>
      <Readout>
        {Math.abs(diff) === 1
          ? `A miss by just 1. The fraction ${p}/${q} squares to within 1/${q * q} of 2, yet p² is still not 2q². It never will be.`
          : `For each q, p is the whole number that makes p/q closest to √2. We need p² = 2q² exactly, and we miss by ${Math.abs(diff)}. Try any q you like.`}
      </Readout>
    </Viz>
  );
}
