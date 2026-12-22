"use client";

import { useState } from "react";
import { Handle, Seg, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Gate = { j: number; y: number };
/** The net of functions indexed by finite sets: once F contains the places of all gates, it passes them for good. */
export function FiniteSetNet() {
  const [gates, setGates] = useState<Gate[]>([{ j: 3, y: 0.35 }, { j: 8, y: 0.5 }]);
  const [F, setF] = useState<number[]>([1, 5]);
  const N = 12;
  const flip = (j: number) => setF(F.includes(j) ? F.filter((i) => i !== j) : [...F, j].sort((a, b) => a - b));
  const missed = gates.filter((g) => !F.includes(g.j));
  return (
    <Viz label="a net that needs finite sets as indices">
      <Controls>
        <button type="button" className="choice-option" onClick={() => setGates(gates.length < 4 ? [...gates, { j: [5, 11, 1, 7].find((j) => !gates.some((g) => g.j === j)) ?? 2, y: 0.4 }] : gates)}>one more gate</button>
        <button type="button" className="choice-option" onClick={() => setGates(gates.slice(0, -1))}>one gate less</button>
        <button type="button" className="choice-option" onClick={() => setF([...new Set([...F, ...gates.map((g) => g.j)])].sort((a, b) => a - b))}>F := F ∪ places of the gates</button>
      </Controls>
      <Stage xmin={0} xmax={13} ymin={-0.95} ymax={1.35} width={620} label="Values of the function at twelve of its uncountably many places">
        {(s) => (
          <>
            <Seg a={{ x: 0.4, y: 0 }} b={{ x: 12.6, y: 0 }} s={s} width={1} />
            {gates.map((g, i) => (
              <g key={i}>
                <rect x={s.x(g.j) - 9} y={s.y(g.y)} width={18} height={2 * g.y * s.k} fill="var(--success)" fillOpacity={0.25} stroke="var(--success)" />
                <Handle p={{ x: g.j, y: g.y }} s={s} name={`${i + 1}`} step={1} onMove={(p) => { const j = Math.max(1, Math.min(N, Math.round(p.x))); if (gates.some((h, k) => k !== i && h.j === j)) return; setGates(gates.map((h, k) => (k === i ? { j, y: Math.max(0.15, Math.min(0.7, p.y)) } : h))); }} />
              </g>
            ))}
            {Array.from({ length: N }, (_, i) => i + 1).map((j) => (
              <g key={j} role="button" tabIndex={0} aria-pressed={F.includes(j)} aria-label={`Place ${j} in F`} style={{ cursor: "pointer" }} onClick={() => flip(j)} onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); flip(j); } }}>
                <circle className={F.includes(j) ? "tone-a" : "tone-c"} cx={s.x(j)} cy={s.y(F.includes(j) ? 0 : 1)} r={5.5} fill="currentColor" />
                <rect x={s.x(j) - 11} y={s.y(-0.55) - 11} width={22} height={22} rx={5} className={F.includes(j) ? "tone-a" : ""} fill="currentColor" fillOpacity={F.includes(j) ? 0.3 : 0.06} stroke="currentColor" />
              </g>
            ))}
          </>
        )}
      </Stage>
      <Readout>{`F = {${F.join(", ")}}. The function f_F is 0 on F (blue) and 1 elsewhere (red). ${missed.length === 0 ? "It passes all gates, and so does every f_G with G ⊇ F: the net is in this neighbourhood of 0 from F on." : `It misses the gate${missed.length > 1 ? "s" : ""} at ${missed.map((g) => g.j).join(" and ")}. Click on the boxes below to put places into F.`}`}</Readout>
    </Viz>
  );
}
