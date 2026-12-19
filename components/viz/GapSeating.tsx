"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const fmt = (x: bigint) => x.toLocaleString("en-IN");

function fact(m: number): bigint {
  let r = BigInt(1);
  for (let i = 2; i <= m; i++) r *= BigInt(i);
  return r;
}

function falling(a: number, b: number): bigint {
  let r = BigInt(1);
  for (let i = 0; i < b; i++) r *= BigInt(a - i);
  return r;
}

/** Rosen 6.3, exercise 23: line up the men first, then put the women into distinct gaps. */
export function GapSeating() {
  const [m, setM] = useState(8);
  const [w, setW] = useState(5);
  const [seed, setSeed] = useState(1);
  const ww = Math.min(w, m + 1);
  // a deterministic choice of gaps from the seed: spread ww gaps among m + 1
  const gaps: number[] = [];
  for (let i = 0; i < ww; i++) gaps.push(Math.floor(((i + ((seed * 0.618) % 1)) * (m + 1)) / ww));
  const line: { kind: "M" | "W" | "gap"; label: string }[] = [];
  let woman = 1;
  for (let g = 0; g <= m; g++) {
    if (gaps.includes(g)) line.push({ kind: "W", label: `W${woman++}` });
    else line.push({ kind: "gap", label: "" });
    if (g < m) line.push({ kind: "M", label: `M${((g + seed) % m) + 1}` });
  }
  const total = fact(m) * falling(m + 1, ww);
  return (
    <Viz label="no two women next to each other">
      <Controls>
        <Stepper label="men" value={m} min={1} max={12} onChange={(v) => { setM(v); setW(Math.min(w, v + 1)); }} />
        <Stepper label="women" value={ww} min={0} max={m + 1} onChange={setW} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another arrangement
        </button>
      </Controls>
      <div style={{ display: "flex", gap: 3, justifyContent: "center", flexWrap: "wrap", alignItems: "center" }}>
        {line.map((c, i) =>
          c.kind === "gap" ? (
            <div key={i} style={{ width: 8, height: 30, borderBottom: "2px solid var(--link)", opacity: 0.6 }} />
          ) : (
            <div
              key={i}
              className={c.kind === "W" ? "viz-cell mark" : "viz-cell"}
              style={{ minWidth: 34, height: 30, lineHeight: "30px", fontSize: 12, textAlign: "center", color: c.kind === "W" ? "var(--canvas)" : undefined }}
            >
              {c.label}
            </div>
          ),
        )}
      </div>
      <Readout>
        {`The ${m} men can stand in ${m}! = ${fmt(fact(m))} orders. They leave ${m + 1} gaps (the short marks, including both ends), and no two women are adjacent exactly when they stand in different gaps. The women fill ${ww} different gaps in order: ${m + 1}·${m}··· (${ww} factors) = ${fmt(falling(m + 1, ww))} ways. Total ${fmt(fact(m))} × ${fmt(falling(m + 1, ww))} = ${fmt(total)}.`}
      </Readout>
    </Viz>
  );
}
