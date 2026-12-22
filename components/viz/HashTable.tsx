"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Graham, Knuth and Patashnik, section 8.5: keys thrown at random into m lists, and the work of finding one of them. */
export function HashTable() {
  const [m, setM] = useState(10);
  const [n, setN] = useState(20);
  const [seed, setSeed] = useState(1);
  const u = rng(seed);
  const lists: number[][] = Array.from({ length: m }, () => []);
  for (let k = 1; k <= n; k++) lists[Math.floor(u() * m)].push(k);
  const miss = lists.reduce((s, l) => s + l.length, 0) / m;
  const hit = lists.reduce((s, l) => s + (l.length * (l.length + 1)) / 2, 0) / n;
  const longest = Math.max(...lists.map((l) => l.length));
  const W = 520;
  const h = 17;
  return (
    <Viz label="many short lists">
      <Controls>
        <Stepper label="lists m" value={m} min={2} max={16} onChange={setM} />
        <Stepper label="keys n" value={n} min={4} max={48} step={4} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new hash
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${m * h + 8}`} role="img" aria-label="Keys in their lists, in order of arrival" style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        {lists.map((l, i) => (
          <g key={i}>
            <text x={24} y={i * h + 14} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
              {i + 1}
            </text>
            <line x1={30} x2={30} y1={i * h + 3} y2={i * h + h} stroke="currentColor" opacity={0.5} />
            {l.map((k, j) => (
              <g key={k}>
                <rect x={34 + j * 20} y={i * h + 3} width={18} height={h - 3} rx={2} fill="var(--link)" opacity={0.2} />
                <text x={43 + j * 20} y={i * h + 13.5} fontSize={10} textAnchor="middle" fill="currentColor">
                  {k}
                </text>
              </g>
            ))}
          </g>
        ))}
      </svg>
      <Readout>
        To find a key, look through its list from the left. Here a key that is present takes {hit.toFixed(2)} looks on average (expected before hashing: 1 + (n − 1)/(2m) = {(1 + (n - 1) / (2 * m)).toFixed(2)}). For an absent key you read a whole list, {miss.toFixed(2)} keys on average. The longest list has {longest}. One single list would take {((n + 1) / 2).toFixed(1)} looks.
      </Readout>
    </Viz>
  );
}
