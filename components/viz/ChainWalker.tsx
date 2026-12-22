"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Viz } from "./parts";
import { rng } from "./prob";

type Kind = "weather" | "mood" | "fourth" | "ring" | "trap";
const C: Record<Kind, { names: string[]; P: number[][] }> = {
  weather: { names: ["rain", "dry"], P: [[0.7, 0.3], [0.2, 0.8]] },
  mood: { names: ["cheerful", "so-so", "gloomy"], P: [[0.7, 0.2, 0.1], [0.4, 0.3, 0.3], [0.2, 0.4, 0.4]] },
  fourth: { names: ["RR", "DR", "RD", "DD"], P: [[0.8, 0, 0.2, 0], [0.4, 0, 0.6, 0], [0, 0.3, 0, 0.7], [0, 0.2, 0, 0.8]] },
  ring: { names: ["1", "2", "3", "4"], P: [[0, 0.5, 0, 0.5], [0.5, 0, 0.5, 0], [0, 0.5, 0, 0.5], [0.5, 0, 0.5, 0]] },
  trap: { names: ["1", "2", "3", "4"], P: [[1, 0, 0, 0], [0.5, 0, 0.5, 0], [0, 0.5, 0, 0.5], [0, 0, 0, 1]] },
};

/** Blitzstein and Hwang, section 11.1: walk a small chain, and compare the walk with the row of the n-step matrix. */
export function ChainWalker() {
  const [kind, setKind] = useState<Kind>("weather");
  const [start, setStart] = useState(0);
  const [n, setN] = useState(0);
  const { names, P } = C[kind];
  const m = names.length;
  const s0 = Math.min(start, m - 1);
  const step = (v: number[]) => names.map((_, j) => v.reduce((s, x, i) => s + x * P[i][j], 0));
  let row: number[] = names.map((_, i) => (i === s0 ? 1 : 0));
  for (let i = 0; i < n; i++) row = step(row);
  const u = rng(77 + s0 + 10 * m);
  const path = [s0];
  for (let i = 0; i < n; i++) {
    const r = u();
    let j = 0;
    let a = P[path[i]][0];
    while (r > a && j < m - 1) {
      j++;
      a += P[path[i]][j];
    }
    path.push(j);
  }
  const at = path[n];
  const pos = names.map((_, i) => {
    const t = (2 * Math.PI * i) / m - Math.PI / 2 - (m === 4 ? Math.PI / 4 : m === 2 ? Math.PI / 2 : 0);
    return [150 + 88 * Math.cos(t), 125 + 82 * Math.sin(t)];
  });
  return (
    <Viz label="walking a chain">
      <Controls>
        <Choice
          label="chain"
          value={kind}
          onChange={(v) => {
            setKind(v);
            setN(0);
            setStart(v === "trap" ? 1 : 0);
          }}
          options={[
            { value: "weather", label: "weather" },
            { value: "mood", label: "moods" },
            { value: "fourth", label: "two-day weather" },
            { value: "ring", label: "a ring" },
            { value: "trap", label: "two traps" },
          ]}
        />
      </Controls>
      <Controls>
        <button type="button" className="viz-button" onClick={() => setN(n + 1)}>
          one step
        </button>
        <button type="button" className="viz-button" onClick={() => setN(Math.min(5000, n + 25))}>
          25 steps
        </button>
        <button type="button" className="viz-button" onClick={() => { setStart((s0 + 1) % m); setN(0); }}>
          start at {names[(s0 + 1) % m]}
        </button>
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
        <svg viewBox="0 0 300 250" role="img" aria-label="The states and the arrows between them" style={{ flex: "1 1 240px", maxWidth: 320 }}>
          {P.map((r, i) =>
            r.map((p, j) => {
              if (p === 0) return null;
              const [a, b] = [pos[i], pos[j]];
              if (i === j) {
                const dx = (a[0] - 150) / 88;
                const dy = (a[1] - 125) / 82;
                return (
                  <g key={`${i}${j}`}>
                    <circle cx={a[0] + 26 * dx} cy={a[1] + 26 * dy} r={13} fill="none" stroke="currentColor" opacity={0.4} strokeWidth={0.7 + 2.5 * p} />
                    <text x={a[0] + 47 * dx} y={a[1] + 47 * dy + 4} fontSize={10} textAnchor="middle" fill="currentColor">
                      {p}
                    </text>
                  </g>
                );
              }
              const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
              const nx = -(b[1] - a[1]) / d;
              const ny = (b[0] - a[0]) / d;
              const mx = (a[0] + b[0]) / 2 + 16 * nx;
              const my = (a[1] + b[1]) / 2 + 16 * ny;
              return (
                <g key={`${i}${j}`}>
                  <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke="currentColor" opacity={0.4} strokeWidth={0.7 + 2.5 * p} />
                  <circle cx={0.04 * a[0] + 0.32 * mx + 0.64 * b[0]} cy={0.04 * a[1] + 0.32 * my + 0.64 * b[1]} r={2.6} fill="currentColor" />
                  <text x={0.42 * a[0] + 0.16 * b[0] + 0.42 * (mx + 10 * nx)} y={0.42 * a[1] + 0.16 * b[1] + 0.42 * (my + 10 * ny) + 4} fontSize={10} textAnchor="middle" fill="currentColor">
                    {p}
                  </text>
                </g>
              );
            }),
          )}
          {pos.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={21} fill={i === at ? "var(--error)" : "var(--canvas)"} stroke="currentColor" />
              <text x={x} y={y + 4} fontSize={10} textAnchor="middle" fill={i === at ? "var(--canvas)" : "currentColor"}>
                {names[i]}
              </text>
            </g>
          ))}
        </svg>
        <div style={{ flex: "1 1 240px" }}>
          <Bars width={280} height={190} max={1} label="Probability of each state after n steps, with the share of time spent there" bars={names.map((x, i) => ({ x, h: row[i], h2: path.filter((v) => v === i).length / path.length }))} />
        </div>
      </div>
      <Readout>
        Step {n}: the walk is at {names[at]}. Bars: the probabilities of the states after {n} steps from {names[s0]}, {row.map((v) => v.toFixed(3)).join(", ")}. Dots: the share of its time that this one walk has spent in each state. A dot on an arrow marks the end it points to.
      </Readout>
    </Viz>
  );
}
