"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Colour = 0 | 1; // 0 friends (solid), 1 enemies (dashed)

function edges(p: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < p; i++) for (let j = i + 1; j < p; j++) out.push([i, j]);
  return out;
}

/** Rosen 6.2, Example 13: among six people there are three mutual friends or three mutual enemies. */
export function RamseySix() {
  const [p, setP] = useState("6");
  const people = Number(p);
  const es = edges(people);
  // colours are stored for all 15 pairs of six people, indexed by 6i + j with i < j;
  // the start is the pentagon colouring (sides friends, diagonals enemies), with F a friend of all
  const start = () => {
    const c: Colour[] = new Array(36).fill(0);
    for (const [i, j] of edges(6)) {
      const d = (j - i) % 5;
      c[6 * i + j] = (j === 5 || d === 1 || d === 4 ? 0 : 1) as Colour;
    }
    return c;
  };
  const [col, setCol] = useState<Colour[]>(start);
  const colour = (i: number, j: number) => col[6 * Math.min(i, j) + Math.max(i, j)];
  const triangles: [number, number, number][] = [];
  for (let a = 0; a < people; a++)
    for (let b = a + 1; b < people; b++)
      for (let c = b + 1; c < people; c++) {
        const x = colour(a, b);
        if (x === colour(a, c) && x === colour(b, c)) triangles.push([a, b, c]);
      }
  const mono = triangles[0];
  const R = 110;
  const pos = (i: number) => {
    const t = -Math.PI / 2 + (2 * Math.PI * i) / people;
    return [150 + R * Math.cos(t), 135 + R * Math.sin(t)];
  };
  const inMono = (i: number, j: number) => mono !== undefined && mono.includes(i) && mono.includes(j);
  return (
    <Viz label="three mutual friends or three mutual enemies">
      <Controls>
        <Choice
          label="people"
          options={[
            { value: "5", label: "5 people" },
            { value: "6", label: "6 people" },
          ]}
          value={p}
          onChange={setP}
        />
        <button type="button" className="viz-button" onClick={() => setCol(start())}>
          reset
        </button>
      </Controls>
      <svg viewBox="0 0 300 270" width="100%" style={{ maxWidth: 360, display: "block", margin: "0 auto" }}>
        {es.map(([i, j], e) => {
          const [x1, y1] = pos(i);
          const [x2, y2] = pos(j);
          const hot = inMono(i, j);
          return (
            <g key={e} style={{ cursor: "pointer" }} onClick={() => setCol(col.map((c, k) => (k === 6 * i + j ? ((1 - c) as Colour) : c)))}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={12} />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={hot ? "var(--error)" : "var(--link)"}
                strokeWidth={hot ? 3 : 1.6}
                strokeDasharray={colour(i, j) === 1 ? "5 4" : undefined}
              />
            </g>
          );
        })}
        {Array.from({ length: people }, (_, i) => {
          const [x, y] = pos(i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={13} fill="var(--canvas)" stroke="var(--link)" strokeWidth={1.5} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fill="currentColor">
                {"ABCDEF"[i]}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {`Solid lines join friends and dashed lines join enemies; click a line to change it. ${
          mono
            ? `${mono.map((i) => "ABCDEF"[i]).join(", ")} are three mutual ${colour(mono[0], mono[1]) === 0 ? "friends" : "enemies"} (highlighted)${triangles.length > 1 ? `, one of ${triangles.length} such triples` : ""}.`
            : people === 5
              ? "No three people are mutual friends or mutual enemies: with five people it can be avoided."
              : "No such triple."
        }${people === 6 ? " With six people, try as you may, one always appears." : ""}`}
      </Readout>
    </Viz>
  );
}
