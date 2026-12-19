"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { layoutTree, type TNode } from "./treeLayout";

const SETS: Record<string, [string, number][]> = {
  rosen: [["A", 0.08], ["B", 0.1], ["C", 0.12], ["D", 0.15], ["E", 0.2], ["F", 0.35]],
  five: [["a", 0.2], ["b", 0.1], ["c", 0.15], ["d", 0.25], ["e", 0.3]],
  skewed: [["A", 0.8], ["B", 0.19], ["C", 0.01]],
};

type Tree = { w: number; node: number };

/** Run Huffman's algorithm, keeping the forest after each merge. Larger weight goes left (edge 0), as in Rosen. */
function run(sym: [string, number][]) {
  const nodes: TNode[] = sym.map(([s, w]) => ({ label: s, kids: [], sub: w.toFixed(2) }));
  let forest: Tree[] = sym.map(([, w], i) => ({ w, node: i }));
  const stages: { forest: Tree[]; nodes: TNode[] }[] = [{ forest: [...forest], nodes: nodes.map((n) => ({ ...n })) }];
  while (forest.length > 1) {
    const sorted = [...forest].sort((a, b) => a.w - b.w);
    const [small, big] = [sorted[0], sorted[1]];
    const w = small.w + big.w;
    nodes.push({ label: "", kids: [big.node, small.node], sub: w.toFixed(2) });
    forest = [...forest.filter((t) => t !== small && t !== big), { w, node: nodes.length - 1 }];
    stages.push({ forest: [...forest], nodes: nodes.map((n) => ({ ...n })) });
  }
  return stages;
}

function codes(nodes: TNode[], root: number): Record<string, string> {
  const out: Record<string, string> = {};
  const go = (u: number, c: string): void => {
    if (!nodes[u].kids.length) out[nodes[u].label] = c || "0";
    nodes[u].kids.forEach((k, i) => go(k, c + i));
  };
  go(root, "");
  return out;
}

/** Rosen 11.2: Huffman coding, one merge at a time. */
export function HuffmanBuild() {
  const [key, setKey] = useState("rosen");
  const [k, setK] = useState(0);
  const sym = SETS[key];
  const stages = run(sym);
  const st = stages[Math.min(k, stages.length - 1)];
  const width = 420;
  const roots = [...st.forest].sort((a, b) => b.w - a.w);
  const pieces = roots.map((t) => layoutTree(st.nodes, t.node, 1000));
  const leavesOf = (u: number): number => (st.nodes[u].kids.length ? st.nodes[u].kids.reduce((s, c) => s + leavesOf(c), 0) : 1);
  const total = roots.reduce((s, t) => s + leavesOf(t.node), 0);
  let offset = 0;
  const placed = roots.map((t, i) => {
    const share = (leavesOf(t.node) / total) * width;
    const left = offset;
    offset += share;
    const raw = pieces[i].pos;
    const xs = Object.entries(raw).filter(([idx]) => reach(st.nodes, t.node).has(Number(idx)));
    const minX = Math.min(...xs.map(([, p]) => p[0]));
    const maxX = Math.max(...xs.map(([, p]) => p[0]));
    const scale = maxX > minX ? (share - 40) / (maxX - minX) : 0;
    return new Map(xs.map(([idx, p]) => [Number(idx), [left + 20 + (maxX > minX ? (p[0] - minX) * scale : (share - 40) / 2), p[1]] as [number, number]]));
  });
  const pos = new Map<number, [number, number]>();
  placed.forEach((m) => m.forEach((v, kk) => pos.set(kk, v)));
  const depth = Math.max(...pieces.map((p) => p.depth));
  const done = st.forest.length === 1;
  const code = done ? codes(st.nodes, st.forest[0].node) : null;
  const avg = code ? sym.reduce((s, [c, w]) => s + w * code[c].length, 0) : 0;
  return (
    <Viz label="Huffman coding">
      <Controls>
        <Choice
          label="frequencies"
          options={[
            { value: "rosen", label: "Rosen's example" },
            { value: "five", label: "five letters" },
            { value: "skewed", label: "three, very unequal" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Stepper label="merges" value={Math.min(k, stages.length - 1)} min={0} max={stages.length - 1} onChange={setK} />
      </Controls>
      <svg viewBox={`0 0 ${width} ${60 + depth * 46}`} style={{ width: "100%", maxWidth: 620, display: "block", margin: "0 auto" }} role="img" aria-label="the forest of Huffman's algorithm">
        {[...pos.entries()].map(([u, p]) =>
          st.nodes[u].kids.map((c, i) => {
            const q = pos.get(c);
            if (!q) return null;
            return (
              <g key={`${u}-${c}`}>
                <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="currentColor" opacity={0.6} />
                <text x={(p[0] + q[0]) / 2 + (i ? 6 : -6)} y={(p[1] + q[1]) / 2} fontSize={10} textAnchor="middle" fill="var(--link)">
                  {i}
                </text>
              </g>
            );
          }),
        )}
        {[...pos.entries()].map(([u, p]) => (
          <g key={u}>
            <circle cx={p[0]} cy={p[1]} r={15} fill={st.nodes[u].kids.length ? "var(--canvas)" : "var(--link)"} stroke="currentColor" />
            <text x={p[0]} y={p[1] - 1} fontSize={10} textAnchor="middle" fill={st.nodes[u].kids.length ? "currentColor" : "var(--canvas)"}>
              {st.nodes[u].label}
            </text>
            <text x={p[0]} y={p[1] + 9} fontSize={8} textAnchor="middle" fill={st.nodes[u].kids.length ? "currentColor" : "var(--canvas)"}>
              {st.nodes[u].sub}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {done && code
          ? `Finished: ${sym.map(([c]) => `${c} = ${code[c]}`).join(", ")}. Average length ${sym.map(([c, w]) => `${code[c].length} × ${w}`).join(" + ")} = ${avg.toFixed(2)} bits per symbol.`
          : `${st.forest.length} trees, with weights ${roots.map((t) => t.w.toFixed(2)).join(", ")}. Next, the two lightest are joined under a new root, the heavier on the left (edge 0).`}
      </Readout>
    </Viz>
  );
}

/** The vertices of the subtree at u. */
function reach(nodes: TNode[], u: number): Set<number> {
  const out = new Set<number>([u]);
  for (const c of nodes[u].kids) reach(nodes, c).forEach((v) => out.add(v));
  return out;
}
