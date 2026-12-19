"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function strings(n: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < 2 ** n; i++) {
    const s = i.toString(2).padStart(n, "0");
    if (!s.includes("00")) out.push(s);
  }
  return out;
}

/** Rosen 8.1, Example 3: bit strings with no two consecutive 0s, split by how they end. */
export function StringRecurrence() {
  const [n, setN] = useState(5);
  const all = strings(n);
  const end1 = all.filter((s) => s.endsWith("1"));
  const end0 = all.filter((s) => s.endsWith("0"));
  const cell = (s: string, tail: number) => (
    <span key={s} className="mono-line" style={{ display: "inline-block", margin: "2px 6px" }}>
      {s.slice(0, n - tail)}
      <span style={{ color: "var(--error)", fontWeight: 600 }}>{s.slice(n - tail)}</span>
    </span>
  );
  return (
    <Viz label="no two consecutive zeros">
      <Controls>
        <Stepper label="length n" value={n} min={2} max={8} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
        <div style={{ maxWidth: 230 }}>
          <div style={{ fontSize: 13, marginBottom: 4 }}>{`ending in 1: ${end1.length}`}</div>
          {end1.map((s) => cell(s, 1))}
        </div>
        <div style={{ maxWidth: 230 }}>
          <div style={{ fontSize: 13, marginBottom: 4 }}>{`ending in 0, hence in 10: ${end0.length}`}</div>
          {end0.map((s) => cell(s, 2))}
        </div>
      </div>
      <Readout>
        {`There are a${n} = ${all.length} strings of length ${n}. Deleting the final 1 from those in the first column gives every good string of length ${n - 1} exactly once (${end1.length} of them); deleting the final 10 from those in the second gives every good string of length ${n - 2} (${end0.length}). So a${n} = a${n - 1} + a${n - 2} = ${end1.length} + ${end0.length}.`}
      </Readout>
    </Viz>
  );
}
