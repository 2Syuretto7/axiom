"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type Perm, cycleString, cyclesOf } from "./groups";
import { Act, r1, tap, tint } from "./gparts";

const N = 6;
const ID = Array.from({ length: N }, (_, i) => i);

/** Dummit and Foote 3.5: a transposition either joins two cycles or cuts one, so it always changes the parity of the number of cycles. */
export function SwapParity() {
  const [p, setP] = useState<Perm>(ID);
  const [log, setLog] = useState<string[]>([]);
  const [held, setHeld] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const touch = (i: number) => {
    if (held === null) return setHeld(i);
    if (held !== i) {
      // Multiply on the left by (held i): swap the two values.
      const q = p.map((x) => (x === held ? i : x === i ? held : x));
      const [before, after] = [cyclesOf(p).length, cyclesOf(q).length];
      setNote(after < before ? `(${held + 1} ${i + 1}) joined two cycles into one: ${before} became ${after}. ` : `(${held + 1} ${i + 1}) cut one cycle in two: ${before} became ${after}. `);
      setP(q);
      setLog((l) => [`(${held + 1} ${i + 1})`, ...l]);
    }
    setHeld(null);
  };
  const cs = cyclesOf(p);
  const k = cs.length;
  const pos = (i: number) => [r1(150 + 100 * Math.sin((2 * Math.PI * i) / N)), r1(140 - 100 * Math.cos((2 * Math.PI * i) / N))];
  const arrow = (i: number, j: number) => {
    const [a, b] = [pos(i), pos(j)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(dx, dy);
    const [ux, uy] = [dx / L, dy / L];
    // Bend to one side, so that a 2-cycle shows two arrows.
    const m = [r1((a[0] + b[0]) / 2 - uy * 16), r1((a[1] + b[1]) / 2 + ux * 16)];
    return `M ${r1(a[0] + ux * 18)} ${r1(a[1] + uy * 18)} Q ${m[0]} ${m[1]} ${r1(b[0] - ux * 22)} ${r1(b[1] - uy * 22)}`;
  };
  return (
    <Viz label="every swap joins or cuts">
      <Controls>
        <Act onClick={() => {
          setP(ID);
          setLog([]);
          setHeld(null);
          setNote("");
        }}>Start again</Act>
      </Controls>
      <svg viewBox="0 0 300 280" width={300} height={280} role="group" aria-label={`Six points joined in ${k} cycles`}>
        <defs>
          <marker id="swap-head" viewBox="0 0 8 8" refX={6} refY={4} markerWidth={7} markerHeight={7} orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="currentColor" />
          </marker>
        </defs>
        {p.map((j, i) => (j === i ? null : <path key={i} d={arrow(i, j)} fill="none" stroke="currentColor" strokeWidth={1.8} markerEnd="url(#swap-head)" />))}
        {ID.map((i) => {
          const [x, y] = pos(i);
          return (
            <g key={i} {...tap(held === null ? `Point ${i + 1}` : `Swap ${held + 1} and ${i + 1}`, () => touch(i), held === i)}>
              <circle cx={x} cy={y} r={17} fill="var(--canvas)" />
              <circle cx={x} cy={y} r={17} fill={tint(cs.findIndex((c) => c.includes(i)), k, 0.55)} stroke={held === i ? "var(--link)" : "currentColor"} strokeWidth={held === i ? 3 : 1} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={15} fill="currentColor">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {note}
        {log.length ? `After ${log.length} ${log.length === 1 ? "swap" : "swaps"}, σ = ${log.slice(0, 8).join("")}${log.length > 8 ? "…" : ""} = ${cycleString(p)}. ` : "Tap two points to multiply by the transposition that swaps them. "}
        It has {k} cycles, counting fixed points, so ε(σ) = (−1)^(6 − {k}) = {(N - k) % 2 ? "−1: odd" : "1: even"}{log.length ? `, and ${log.length} is ${log.length % 2 ? "odd" : "even"} too` : ""}. Challenge: can you return to the identity after an odd number of swaps?
      </Readout>
    </Viz>
  );
}
