"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { layoutTree, type TNode } from "./treeLayout";

const LISTS: Record<string, string[]> = {
  rosen: ["mathematics", "physics", "geography", "zoology", "meteorology", "geology", "psychology", "chemistry"],
  fruit: ["banana", "peach", "apple", "pear", "coconut", "mango", "papaya"],
  sorted: ["apple", "banana", "coconut", "mango", "papaya", "peach", "pear"],
};
const PROBES = ["oceanography", "kumquat", "orange", "astronomy", "pear", "zoology"];

/** Build the tree by Rosen's Algorithm 1; a node's kids are [left, right], -1 when absent. */
function build(words: string[]): TNode[] {
  const nodes: TNode[] = [];
  for (const w of words) {
    if (!nodes.length) {
      nodes.push({ label: w, kids: [-1, -1] });
      continue;
    }
    let v = 0;
    for (;;) {
      if (w === nodes[v].label) break;
      const side = w < nodes[v].label ? 0 : 1;
      if (nodes[v].kids[side] < 0) {
        nodes[v].kids[side] = nodes.length;
        nodes.push({ label: w, kids: [-1, -1] });
        break;
      }
      v = nodes[v].kids[side];
    }
  }
  return nodes;
}

/** The vertices visited when locating or inserting x. */
function probe(nodes: TNode[], x: string): { path: number[]; found: boolean } {
  const path: number[] = [];
  let v = 0;
  while (v >= 0) {
    path.push(v);
    if (nodes[v].label === x) return { path, found: true };
    v = nodes[v].kids[x < nodes[v].label ? 0 : 1];
  }
  return { path, found: false };
}

/** Rosen 11.2: binary search trees, built by repeated insertion, and the comparisons a search makes. */
export function BstInsert() {
  const [key, setKey] = useState("rosen");
  const [count, setCount] = useState(LISTS.rosen.length);
  const [x, setX] = useState("oceanography");
  const words = LISTS[key].slice(0, count);
  const nodes = build(words);
  const { pos, depth } = layoutTree(nodes, 0, 400);
  const { path, found } = probe(nodes, x);
  const onPath = new Set(path);
  const height = 40 + depth * 46;
  return (
    <Viz label="A binary search tree">
      <Controls>
        <Choice
          label="words"
          options={[
            { value: "rosen", label: "Rosen's subjects" },
            { value: "fruit", label: "fruit" },
            { value: "sorted", label: "fruit, in alphabetical order" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setCount(LISTS[v].length);
          }}
        />
        <button className="viz-button" onClick={() => setCount(Math.max(1, count - 1))}>
          one word fewer
        </button>
        <button className="viz-button" onClick={() => setCount(Math.min(LISTS[key].length, count + 1))}>
          insert next word
        </button>
        <Choice label="look for" options={PROBES.map((p) => ({ value: p, label: p }))} value={x} onChange={setX} />
      </Controls>
      <svg viewBox={`0 0 400 ${height}`} style={{ width: "100%", maxWidth: 620, display: "block", margin: "0 auto" }} role="img" aria-label="binary search tree">
        {nodes.map((n, u) =>
          n.kids.map((k, side) =>
            k >= 0 ? (
              <line key={`${u}-${side}`} x1={pos[u][0]} y1={pos[u][1]} x2={pos[k][0]} y2={pos[k][1]} stroke={onPath.has(u) && onPath.has(k) ? "var(--link)" : "currentColor"} strokeWidth={onPath.has(u) && onPath.has(k) ? 3 : 1.2} opacity={0.7} />
            ) : null,
          ),
        )}
        {nodes.map((n, u) => (
          <g key={u}>
            <rect x={pos[u][0] - 38} y={pos[u][1] - 10} width={76} height={20} rx={6} fill={onPath.has(u) ? "var(--link)" : "var(--canvas)"} stroke="currentColor" />
            <text x={pos[u][0]} y={pos[u][1] + 4} fontSize={10} textAnchor="middle" fill={onPath.has(u) ? "var(--canvas)" : "currentColor"}>
              {n.label}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {`Inserted: ${words.join(", ")}. Height ${depth}, so a search never needs more than ${depth + 1} comparisons here; a balanced tree on ${nodes.length} words would need at most ${Math.ceil(Math.log2(nodes.length + 1))}. Looking for ${x}: ${path.length} comparisons (${path
          .map((v) => nodes[v].label)
          .join(", ")}), ${found ? "found." : `not present, so it would be inserted as the ${x < nodes[path[path.length - 1]].label ? "left" : "right"} child of ${nodes[path[path.length - 1]].label}.`}`}
      </Readout>
    </Viz>
  );
}
