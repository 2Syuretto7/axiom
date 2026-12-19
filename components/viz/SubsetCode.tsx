"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Lovász's numbering of subsets: subset number k of {a1, ..., an} has code = k in binary, padded to n bits. */
export function SubsetCode() {
  const [n, setN] = useState(10);
  const [k, setK] = useState(233);
  const max = 2 ** n - 1;
  const kk = Math.min(k, max);
  const code = kk.toString(2).padStart(n, "0");
  const members = [...code].map((b, i) => (b === "1" ? i + 1 : 0)).filter(Boolean);
  const partner = kk ^ (1 << (n - 1));
  return (
    <Viz label="numbering the subsets of an n-element set">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={1}
          max={12}
          onChange={(v) => {
            setN(v);
            setK(Math.min(k, 2 ** v - 1));
          }}
        />
        <Stepper label="subset number k" value={kk} min={0} max={max} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap" }}>
        {[...code].map((b, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 13 }}>
            <div className={b === "1" ? "viz-cell mark" : "viz-cell"} style={{ width: 28, height: 28, lineHeight: "28px", color: b === "1" ? "var(--canvas)" : undefined }}>
              {b}
            </div>
            <div style={{ opacity: 0.7 }}>a{i + 1}</div>
          </div>
        ))}
      </div>
      <Readout>
        {`${kk} in binary is ${kk.toString(2)}; padded to ${n} bits it is the code ${code}, so subset number ${kk} is ${members.length ? `{${members.map((m) => `a${m}`).join(", ")}}` : "the empty set"}, with ${members.length} element${members.length === 1 ? "" : "s"}. The numbers 0 to ${max.toLocaleString("en-IN")} give all ${(max + 1).toLocaleString("en-IN")} subsets, each exactly once. Switching a1 in or out pairs it with subset number ${partner}, which has ${members.length % 2 === 0 ? "one element more or fewer, so odd size" : "one element more or fewer, so even size"}.`}
      </Readout>
    </Viz>
  );
}
