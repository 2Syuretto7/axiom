"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, edgeKey, type Edge, type Pt } from "./graphParts";

type G = { labels: string[]; pos: Pt[]; edges: Edge[]; w: number[]; unit: string };
const GRAPHS: Record<string, G> = {
  network: {
    labels: ["SF", "Den", "Chi", "NY", "Atl"],
    pos: [[30, 110], [130, 120], [220, 50], [330, 55], [270, 200]],
    edges: [[0, 2], [0, 1], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]],
    w: [1200, 900, 2000, 2200, 1300, 1600, 1400, 1000, 700, 800],
    unit: "$",
  },
  grid: {
    labels: ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"],
    pos: [[30, 30], [130, 30], [230, 30], [330, 30], [30, 120], [130, 120], [230, 120], [330, 120], [30, 210], [130, 210], [230, 210], [330, 210]],
    edges: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [10, 11], [0, 4], [1, 5], [2, 6], [3, 7], [4, 8], [5, 9], [6, 10], [7, 11]],
    w: [3, 2, 1, 4, 2, 3, 3, 1, 5, 4, 2, 3, 5, 3, 3, 4, 2],
    unit: "",
  },
};

type Step = { take: number | null; skip: number | null; tree: number[] };

function kruskal(g: G): Step[] {
  const order = g.w.map((_, i) => i).sort((a, b) => g.w[a] - g.w[b] || a - b);
  const comp = g.labels.map((_, i) => i);
  const find = (x: number): number => (comp[x] === x ? x : (comp[x] = find(comp[x])));
  const tree: number[] = [];
  const steps: Step[] = [{ take: null, skip: null, tree: [] }];
  for (const i of order) {
    if (tree.length === g.labels.length - 1) break;
    const [a, b] = g.edges[i];
    if (find(a) === find(b)) {
      steps.push({ take: null, skip: i, tree: [...tree] });
      continue;
    }
    comp[find(a)] = find(b);
    tree.push(i);
    steps.push({ take: i, skip: null, tree: [...tree] });
  }
  return steps;
}

function prim(g: G): Step[] {
  const first = g.w.map((_, i) => i).sort((a, b) => g.w[a] - g.w[b] || a - b)[0];
  const inTree = new Set(g.edges[first]);
  const tree = [first];
  const steps: Step[] = [{ take: null, skip: null, tree: [] }, { take: first, skip: null, tree: [first] }];
  while (tree.length < g.labels.length - 1) {
    let best = -1;
    g.edges.forEach(([a, b], i) => {
      if (inTree.has(a) !== inTree.has(b) && (best < 0 || g.w[i] < g.w[best])) best = i;
    });
    g.edges[best].forEach((v) => inTree.add(v));
    tree.push(best);
    steps.push({ take: best, skip: null, tree: [...tree] });
  }
  return steps;
}

/** Rosen 11.5 and Lovász 9.1: Prim's and Kruskal's greedy algorithms for a minimum spanning tree. */
export function MstGreedy() {
  const [key, setKey] = useState("network");
  const [alg, setAlg] = useState("kruskal");
  const [k, setK] = useState(0);
  const g = GRAPHS[key];
  const steps = alg === "kruskal" ? kruskal(g) : prim(g);
  const last = steps.length - 1;
  const st = steps[Math.min(k, last)];
  const total = st.tree.reduce((s, i) => s + g.w[i], 0);
  const name = (i: number) => `${g.labels[g.edges[i][0]]}–${g.labels[g.edges[i][1]]} (${g.unit}${g.w[i]})`;
  const treeKeys = new Set(st.tree.map((i) => edgeKey(g.edges[i][0], g.edges[i][1])));
  return (
    <Viz label="Minimum spanning trees by greed">
      <Controls>
        <Choice
          label="graph"
          options={[
            { value: "network", label: "five computer centres" },
            { value: "grid", label: "a grid of twelve towns" },
          ]}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Choice
          label="algorithm"
          options={[
            { value: "kruskal", label: "Kruskal" },
            { value: "prim", label: "Prim" },
          ]}
          value={alg}
          onChange={(v) => {
            setAlg(v);
            setK(0);
          }}
        />
        <Stepper label="step" value={Math.min(k, last)} min={0} max={last} onChange={setK} />
      </Controls>
      <GraphView
        pos={g.pos}
        labels={g.labels}
        edges={g.edges}
        width={360}
        height={240}
        radius={key === "network" ? 17 : 12}
        edgeLabels={g.w}
        hotEdges={treeKeys}
        dimEdges={st.skip !== null ? new Set([edgeKey(g.edges[st.skip][0], g.edges[st.skip][1])]) : undefined}
        ariaLabel="weighted graph with the tree chosen so far"
      />
      <Readout>
        {`${
          st.take !== null
            ? `Add ${name(st.take)}: ${alg === "kruskal" ? "the cheapest edge left that makes no circuit" : st.tree.length === 1 ? "a cheapest edge of all" : "the cheapest edge joining the tree to a new vertex"}.`
            : st.skip !== null
              ? `Skip ${name(st.skip)} (faded): it would close a circuit.`
              : alg === "kruskal"
                ? "Kruskal: take edges in order of cost, skipping any that would close a circuit."
                : "Prim: grow one tree from a cheapest edge, always adding the cheapest edge to a new vertex."
        } Tree so far: ${st.tree.length} edges, total ${g.unit}${total}.${k >= last ? ` Finished: a minimum spanning tree with ${g.labels.length - 1} edges.` : ""}`}
      </Readout>
    </Viz>
  );
}
