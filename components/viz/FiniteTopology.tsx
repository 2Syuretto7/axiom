"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

const NAMES = ["∅", "{a}", "{b}", "{a, b}", "{c}", "{a, c}", "{b, c}", "{a, b, c}"];
const ORDER = [1, 2, 4, 3, 5, 6];
/** The subsets of a three-point set as bit patterns: switch them on and off until the rules hold. */
export function FiniteTopology() {
  const [on, setOn] = useState<number[]>([1, 2]);
  const open = [0, ...on, 7];
  const missing = () => {
    for (const a of open)
      for (const b of open) {
        if (!open.includes(a | b)) return `${NAMES[a]} ∪ ${NAMES[b]} = ${NAMES[a | b]} is missing`;
        if (!open.includes(a & b)) return `${NAMES[a]} ∩ ${NAMES[b]} = ${NAMES[a & b]} is missing`;
      }
    return null;
  };
  const bad = missing();
  const closed = open.map((u) => 7 & ~u);
  const near = [1, 2, 4].map((p) => open.filter((u) => u & p).reduce((a, u) => a & u, 7));
  const kind = open.length === 8 ? "This is the discrete topology." : open.length === 2 ? "This is the indiscrete topology." : "";
  return (
    <Viz label="topologies on three points">
      <div style={{ width: "100%", maxWidth: 460, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8, margin: "8px 0" }}>
        {ORDER.map((u) => (
          <button key={u} type="button" className="choice-option" aria-pressed={on.includes(u)} onClick={() => setOn(on.includes(u) ? on.filter((q) => q !== u) : [...on, u].sort((a, b) => a - b))} style={{ padding: "6px 4px" }}>
            <svg viewBox="0 0 80 56" width={80} height={56} aria-hidden="true">
              {[[18, 40], [40, 14], [62, 40]].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r={11} fill={u & (1 << i) ? "var(--link)" : "none"} stroke="currentColor" opacity={u & (1 << i) ? 0.9 : 0.4} />
                  <text x={x} y={y + 4} fontSize={12} textAnchor="middle" fill={u & (1 << i) ? "var(--canvas)" : "currentColor"}>{"abc"[i]}</text>
                </g>
              ))}
            </svg>
            <span style={{ display: "block", fontSize: 13 }}>{NAMES[u]}</span>
          </button>
        ))}
      </div>
      <Readout>
        Open: {open.map((u) => NAMES[u]).join(", ")}. {bad ? `No topology yet: ${bad}.` : `A topology. ${kind} Closed sets: ${[...closed].sort((a, b) => a - b).map((u) => NAMES[u]).join(", ")}. Smallest neighbourhoods: of a ${NAMES[near[0]]}, of b ${NAMES[near[1]]}, of c ${NAMES[near[2]]}.`}
      </Readout>
    </Viz>
  );
}
