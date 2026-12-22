"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

const N = 5;
const PRE: [string, string[]][] = [
  ["two classes and a way in", ["12", "21", "23", "34", "45", "53", "44"]],
  ["a cycle", ["12", "23", "34", "45", "51"]],
  ["a chain with period 2", ["12", "21", "23", "32", "34", "43", "45", "54"]],
  ["an absorbing state", ["12", "23", "34", "45", "55", "31"]],
];
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Blitzstein and Hwang, section 11.2: draw arrows, and read off classes, recurrence and periods. */
export function StateClasses() {
  const [arrows, setArrows] = useState<string[]>(PRE[0][1]);
  const has = (i: number, j: number) => arrows.includes(`${i + 1}${j + 1}`);
  const toggle = (i: number, j: number) => {
    const k = `${i + 1}${j + 1}`;
    setArrows(arrows.includes(k) ? arrows.filter((a) => a !== k) : [...arrows, k]);
  };
  const ids = Array.from({ length: N }, (_, i) => i);
  const out = ids.map((i) => ids.filter((j) => has(i, j)));
  const next = out.map((l, i) => (l.length ? l : [i]));
  const reach = ids.map((i) => {
    const seen = new Set([i]);
    const todo = [i];
    while (todo.length) for (const j of next[todo.pop()!]) if (!seen.has(j)) { seen.add(j); todo.push(j); }
    return seen;
  });
  const cls = ids.map((i) => ids.filter((j) => reach[i].has(j) && reach[j].has(i)));
  const recurrent = ids.map((i) => [...reach[i]].every((j) => reach[j].has(i)));
  const period = ids.map((i) => {
    let g = 0;
    let now = new Set([i]);
    for (let n = 1; n <= 60; n++) {
      now = new Set([...now].flatMap((v) => next[v]));
      if (now.has(i)) g = gcd(g, n);
    }
    return g;
  });
  const classes = cls.filter((c, i) => c[0] === i);
  const colour = ["var(--link)", "var(--success)", "var(--error)", "var(--muted, gray)", "currentColor"];
  const pos = ids.map((i) => [130 + 90 * Math.cos((2 * Math.PI * i) / N - Math.PI / 2), 125 + 90 * Math.sin((2 * Math.PI * i) / N - Math.PI / 2)]);
  return (
    <Viz label="classes of states">
      <Controls>
        {PRE.map(([name, a]) => (
          <button key={name} type="button" className="viz-button" onClick={() => setArrows(a)}>
            {name}
          </button>
        ))}
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "center" }}>
        <svg viewBox="0 0 260 250" role="img" aria-label="The states and the possible steps" style={{ flex: "1 1 240px", maxWidth: 300 }}>
          {ids.flatMap((i) =>
            next[i].map((j) => {
              const [a, b] = [pos[i], pos[j]];
              if (i === j) return <circle key={`${i}${j}`} cx={130 + (a[0] - 130) * 1.24} cy={125 + (a[1] - 125) * 1.24} r={11} fill="none" stroke="currentColor" opacity={0.6} strokeDasharray={out[i].length ? undefined : "3 3"} />;
              const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
              const nx = -(b[1] - a[1]) / d;
              const ny = (b[0] - a[0]) / d;
              const q = [(a[0] + b[0]) / 2 + 12 * nx, (a[1] + b[1]) / 2 + 12 * ny];
              const e = [b[0] + ((q[0] - b[0]) * 20) / Math.hypot(q[0] - b[0], q[1] - b[1]), b[1] + ((q[1] - b[1]) * 20) / Math.hypot(q[0] - b[0], q[1] - b[1])];
              const t = Math.atan2(e[1] - q[1], e[0] - q[0]);
              return (
                <g key={`${i}${j}`} stroke="currentColor" fill="none" opacity={0.75}>
                  <path d={`M ${a[0]} ${a[1]} Q ${q[0]} ${q[1]} ${e[0]} ${e[1]}`} />
                  <path d={`M ${e[0] - 8 * Math.cos(t - 0.4)} ${e[1] - 8 * Math.sin(t - 0.4)} L ${e[0]} ${e[1]} L ${e[0] - 8 * Math.cos(t + 0.4)} ${e[1] - 8 * Math.sin(t + 0.4)}`} strokeWidth={1.5} />
                </g>
              );
            }),
          )}
          {ids.map((i) => (
            <g key={i}>
              <circle cx={pos[i][0]} cy={pos[i][1]} r={17} fill="var(--canvas)" stroke={colour[classes.findIndex((c) => c.includes(i))]} strokeWidth={recurrent[i] ? 4 : 1.8} strokeDasharray={recurrent[i] ? undefined : "4 3"} />
              <text x={pos[i][0]} y={pos[i][1] + 5} fontSize={14} textAnchor="middle" fill="currentColor">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
        <table style={{ borderCollapse: "collapse", fontSize: 13 }}>
          <tbody>
            <tr>
              <td />
              {ids.map((j) => (
                <th key={j} style={{ padding: 4 }}>to {j + 1}</th>
              ))}
            </tr>
            {ids.map((i) => (
              <tr key={i}>
                <th style={{ padding: 4 }}>from {i + 1}</th>
                {ids.map((j) => (
                  <td key={j} style={{ padding: 2 }}>
                    <button type="button" className="viz-button" style={{ minWidth: 30, padding: "4px 8px" }} aria-pressed={has(i, j)} aria-label={`step from ${i + 1} to ${j + 1}`} onClick={() => toggle(i, j)}>
                      {has(i, j) ? "•" : " "}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {classes.length === 1 ? "One class: the chain is irreducible. " : `${classes.length} classes. `}
        {classes.map((c) => `{${c.map((v) => v + 1).join(", ")}}: ${recurrent[c[0]] ? "recurrent" : "transient"}${period[c[0]] ? `, period ${period[c[0]]}` : ", never revisited"}`).join("; ")}. A state without an arrow out is taken to stay where it is.
      </Readout>
    </Viz>
  );
}
