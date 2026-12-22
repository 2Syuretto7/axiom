"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { group } from "./groups";
import { Act, r1 } from "./gparts";

/** Dummit and Foote 1.5: walk about Q₈ by multiplying on the right by i, j and k. */
export function QuaternionWalk() {
  const G = group("q8");
  const [word, setWord] = useState<number[]>([]);
  const values = word.reduce<number[]>((v, g) => [...v, G.mul[v[v.length - 1]][g]], [0]);
  const here = values[values.length - 1];
  const from = values[values.length - 2];
  // An outer square 1, i, −1, −i and an inner square j, k, −j, −k.
  const spot: Record<number, [number, number]> = {};
  [0, 2, 1, 3].forEach((g, q) => (spot[g] = [r1(160 + 130 * Math.sin((q * Math.PI) / 2)), r1(160 - 130 * Math.cos((q * Math.PI) / 2))]));
  [4, 6, 5, 7].forEach((g, q) => (spot[g] = [r1(160 + 82 * Math.sin(((q + 0.5) * Math.PI) / 2)), r1(160 - 82 * Math.cos(((q + 0.5) * Math.PI) / 2))]));
  const press = (g: number) => setWord((w) => [...w, g].slice(-12));
  return (
    <Viz label="a walk in the quaternion group">
      <Controls>
        {[2, 4, 6].map((g) => (
          <Act key={g} onClick={() => press(g)}>
            times {G.names[g]}
          </Act>
        ))}
        <Act onClick={() => setWord((w) => w.slice(0, -1))} disabled={!word.length}>
          Undo
        </Act>
        <Act onClick={() => setWord([])}>Back to 1</Act>
      </Controls>
      <svg viewBox="0 0 320 320" width={320} height={320} role="img" aria-label={`The eight elements of Q8, standing at ${G.names[here]}`}>
        {G.names.flatMap((_, g) =>
          [2, 4, 6].map((h) => {
            const [a, b] = [spot[g], spot[G.mul[g][h]]];
            return <line key={`${g}-${h}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeOpacity={0.13} />;
          }),
        )}
        {from !== undefined && <line x1={spot[from][0]} y1={spot[from][1]} x2={spot[here][0]} y2={spot[here][1]} stroke="var(--link)" strokeWidth={3} />}
        {G.names.map((name, g) => (
          <g key={g}>
            <circle cx={spot[g][0]} cy={spot[g][1]} r={18} fill={g === here ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeOpacity={g === from ? 1 : 0.5} />
            <text x={spot[g][0]} y={spot[g][1] + 5} textAnchor="middle" fontSize={15} fill={g === here ? "var(--canvas)" : "currentColor"}>
              {name}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {word.length ? `${G.names[values[values.length - word.length - 1]]} · ${word.map((g) => G.names[g]).join(" · ")} = ${G.names[here]}. ` : "You are at 1. "}
        {word.length > 1 && word[word.length - 1] === word[word.length - 2] ? "The same letter twice always takes you to the opposite element: i² = j² = k² = −1. " : ""}
        Try i then j, start again, and try j then i: you reach k and −k. Can you get from 1 to −1 using each of i, j and k exactly once?
      </Readout>
    </Viz>
  );
}
