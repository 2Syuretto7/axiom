"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const graph = (n: number, p: number, u: () => number) => {
  const edges: [number, number][] = [];
  const parent = Array.from({ length: n }, (_, i) => i);
  const root = (i: number): number => (parent[i] === i ? i : root(parent[i]));
  const deg = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      if (u() < p) {
        edges.push([i, j]);
        deg[i] += 1;
        deg[j] += 1;
        parent[root(i)] = root(j);
      }
  const roots = new Set(parent.map((_, i) => root(i)));
  return { edges, deg, parts: roots.size };
};

/** Ross and Peköz, example 4.17: isolated vertices and connectedness of a random graph with p = c ln(n)/n. */
export function GraphThreshold() {
  const [n20, setN] = useState(3);
  const [c10, setC] = useState(6);
  const [seed, setSeed] = useState(1);
  const n = n20 * 20;
  const p = Math.min(1, ((c10 / 10) * Math.log(n)) / n);
  const { edges, deg, parts } = graph(n, p, rng(seed * 17 + n));
  const lonely = deg.filter((d) => d === 0).length;
  const u = rng(5);
  let whole = 0;
  let noLonely = 0;
  for (let i = 0; i < 100; i++) {
    const g = graph(n, p, u);
    if (g.parts === 1) whole += 1;
    if (g.deg.every((d) => d > 0)) noLonely += 1;
  }
  const at = (i: number): [number, number] => [170 + 150 * Math.cos((2 * Math.PI * i) / n), 165 + 150 * Math.sin((2 * Math.PI * i) / n)];
  return (
    <Viz label="when does a network hang together?">
      <Controls>
        <Stepper label="people" value={n20} min={1} max={6} format={(v) => String(v * 20)} onChange={setN} />
        <Stepper label="c" value={c10} min={2} max={20} step={2} format={(v) => (v / 10).toFixed(1)} onChange={setC} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another graph
        </button>
      </Controls>
      <svg viewBox="0 0 340 330" role="img" aria-label="A random graph; isolated vertices are red" style={{ width: "100%", maxWidth: 360, display: "block", margin: "0 auto" }}>
        {edges.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={at(i)[0]} y1={at(i)[1]} x2={at(j)[0]} y2={at(j)[1]} stroke="var(--link)" strokeWidth={0.8} opacity={0.35} />
        ))}
        {deg.map((d, i) => (
          <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={d === 0 ? 5 : 3} fill={d === 0 ? "var(--error)" : "currentColor"} />
        ))}
      </svg>
      <Readout>
        p = c·ln(n)/n = {p.toFixed(3)}. This graph: {lonely} isolated {lonely === 1 ? "vertex" : "vertices"}, {parts} {parts === 1 ? "connected piece" : "pieces"}. Of 100 such graphs, {whole} were connected, and {noLonely} had no isolated vertex. The two numbers hardly differ: it is the lonely vertices that decide.
      </Readout>
    </Viz>
  );
}
