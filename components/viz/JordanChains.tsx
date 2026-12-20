"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Axler 8.45 and Halmos 57, Theorem 2: a nilpotent operator is fixed, up to similarity, by the lengths of its Jordan chains. The dot diagram has one column per chain; N moves each dot one step down and sends the bottom dot to 0, so dim null N^k counts the dots in the bottom k rows. */
export function JordanChains() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const chains = [a, b, c].filter((x) => x > 0).sort((x, y) => y - x);
  const n = chains.reduce((s, x) => s + x, 0);
  const q = chains.length ? chains[0] : 0;
  const nullDims = Array.from({ length: q + 1 }, (_, k) => chains.reduce((s, x) => s + Math.min(x, k), 0));
  const rowCounts = Array.from({ length: q }, (_, r) => chains.filter((x) => x > r).length);

  const cell = 30;
  const gap = 46;
  const diagW = Math.max(1, chains.length) * gap + 20;
  const diagH = Math.max(1, q) * cell + 40;

  const mcell = 22;
  const mW = Math.max(1, n) * mcell + 4;
  const starts: number[] = [];
  chains.reduce((s, x) => {
    starts.push(s);
    return s + x;
  }, 0);
  const superOne = (i: number) => starts.some((s, j) => i >= s && i < s + chains[j] - 1);

  return (
    <Viz label="Jordan chains of a nilpotent operator">
      <Controls>
        <Stepper label="chain 1" value={a} min={0} max={5} onChange={setA} />
        <Stepper label="chain 2" value={b} min={0} max={5} onChange={setB} />
        <Stepper label="chain 3" value={c} min={0} max={5} onChange={setC} />
      </Controls>
      {n === 0 ? (
        <Readout>Choose at least one chain of positive length.</Readout>
      ) : (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 24, justifyContent: "center", alignItems: "flex-start" }}>
            <svg width={diagW} height={diagH} role="img" aria-label="dot diagram: one column of dots for each chain">
              {chains.map((len, j) =>
                Array.from({ length: len }, (_, r) => {
                  const x = 20 + j * gap + 10;
                  const y = 20 + (q - 1 - r) * cell + 10;
                  return (
                    <g key={`${j}-${r}`}>
                      {r > 0 && <line x1={x} y1={y + 6} x2={x} y2={y + cell - 6} stroke="currentColor" strokeWidth={1.2} opacity={0.6} />}
                      <circle cx={x} cy={y} r={7} fill={r === 0 ? "var(--success)" : "var(--link)"} />
                    </g>
                  );
                }),
              )}
              {Array.from({ length: q }, (_, r) => (
                <text key={r} x={4} y={20 + (q - 1 - r) * cell + 14} fontSize={11} fill="var(--ink-faint)">
                  {r + 1}
                </text>
              ))}
            </svg>
            <svg width={mW} height={mW} role="img" aria-label="matrix of N in the Jordan basis">
              {Array.from({ length: n }, (_, i) =>
                Array.from({ length: n }, (_, j) => {
                  const one = j === i + 1 && superOne(i);
                  const inBlock = starts.some((s, k) => i >= s && i < s + chains[k] && j >= s && j < s + chains[k]);
                  return (
                    <g key={`${i}-${j}`}>
                      <rect x={2 + j * mcell} y={2 + i * mcell} width={mcell} height={mcell} fill={inBlock ? "var(--canvas)" : "none"} stroke="var(--ink-faint)" strokeWidth={0.4} />
                      <text x={2 + j * mcell + mcell / 2} y={2 + i * mcell + mcell / 2 + 4} fontSize={11} textAnchor="middle" fill={one ? "var(--error)" : "var(--ink-faint)"}>
                        {one ? "1" : "0"}
                      </text>
                    </g>
                  );
                }),
              )}
            </svg>
          </div>
          <Readout>
            Chains of lengths {chains.join(", ")} give a nilpotent N on a space of dimension {n}. In the dot diagram each column is a chain v, Nv, …, with N moving every dot one step down and sending the green bottom dot to 0. So null N^k is spanned by the dots in the bottom k rows: dim null N^k = {nullDims.slice(1).join(", ")} for k = 1, …, {q}. The row lengths {rowCounts.join(", ")} are the jumps dim null N^k − dim null N^(k−1), and they determine the chain lengths, which is why the Jordan form is unique. The minimal polynomial is z^{q}, from the longest chain, and the matrix has {chains.length} Jordan block{chains.length === 1 ? "" : "s"} with 1s just above the diagonal.
          </Readout>
        </>
      )}
    </Viz>
  );
}
