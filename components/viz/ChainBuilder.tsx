"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

const ROWS = [[2, 3, 5, 7, 11], [4, 6, 9, 10], [8, 12]];
const ALL = ROWS.flat();
/** Divisibility on 2, …, 12: build a chain until nothing can be added. */
export function ChainBuilder() {
  const [chain, setChain] = useState<number[]>([2]);
  const comparable = (a: number, b: number) => a % b === 0 || b % a === 0;
  const free = ALL.filter((n) => !chain.includes(n) && chain.every((q) => comparable(n, q)));
  const place = (n: number): [number, number] => {
    const r = ROWS.findIndex((row) => row.includes(n));
    const i = ROWS[r].indexOf(n);
    return [60 + (i + (5 - ROWS[r].length) / 2) * 88, 190 - r * 74];
  };
  const covers = ALL.flatMap((a) => ALL.filter((b) => b > a && b % a === 0 && !ALL.some((q) => q > a && q < b && q % a === 0 && b % q === 0)).map((b) => [a, b]));
  const flip = (n: number) => setChain(chain.includes(n) ? chain.filter((q) => q !== n) : free.includes(n) ? [...chain, n].sort((a, b) => a - b) : chain);
  return (
    <Viz label="how long can a chain get?">
      <svg viewBox="0 0 480 224" role="group" aria-label="The numbers 2 to 12 ordered by divisibility" style={{ width: "100%", maxWidth: 520 }}>
        {covers.map(([a, b]) => {
          const [p, q] = [place(a), place(b)];
          return <line key={`${a}-${b}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={chain.includes(a) && chain.includes(b) ? "var(--link)" : "currentColor"} strokeWidth={chain.includes(a) && chain.includes(b) ? 3 : 1} opacity={chain.includes(a) && chain.includes(b) ? 1 : 0.35} />;
        })}
        {ALL.map((n) => {
          const [x, y] = place(n);
          const inside = chain.includes(n);
          const open = free.includes(n);
          return (
            <g key={n} role="button" tabIndex={0} aria-pressed={inside} aria-label={`${n}${inside ? ", in the chain" : open ? ", can be added" : ", not comparable with the whole chain"}`} style={{ cursor: inside || open ? "pointer" : "not-allowed" }} onClick={() => flip(n)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(n); } }}>
              <circle cx={x} cy={y} r={18} fill={inside ? "var(--link)" : "var(--canvas)"} stroke={open ? "var(--success)" : "currentColor"} strokeWidth={open ? 3 : 1} opacity={inside || open ? 1 : 0.45} />
              <text x={x} y={y + 5} fontSize={15} textAnchor="middle" fill={inside ? "var(--canvas)" : "currentColor"} opacity={inside || open ? 1 : 0.5}>{n}</text>
            </g>
          );
        })}
      </svg>
      <Readout>{chain.length ? `Chain: ${chain.join(" divides ")}. ` : "The chain is empty. "}{free.length ? `You can still add ${free.join(", ")}.` : `Nothing can be added: this is a maximal chain with ${chain.length} element${chain.length > 1 ? "s" : ""}. Others are longer or shorter.`}</Readout>
    </Viz>
  );
}
