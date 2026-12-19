"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, edgeKey, type Edge, type Pt } from "./graphParts";

const LABELS = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k"];
const POS: Pt[] = [[40, 40], [130, 40], [220, 40], [310, 40], [40, 130], [130, 130], [220, 130], [310, 130], [85, 215], [175, 215], [265, 215]];
const EDGES: Edge[] = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [4, 5], [5, 6], [2, 6], [6, 7], [3, 7], [4, 8], [5, 8], [8, 9], [6, 9], [9, 10], [7, 10]];
const nbrs = (v: number) => EDGES.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])).sort((x, y) => x - y);

type Frame = { tree: Edge[]; seen: number[]; frontier: number[]; note: string; current: number };

function dfs(root: number): Frame[] {
  const frames: Frame[] = [];
  const seen = [root];
  const tree: Edge[] = [];
  const stack = [root];
  frames.push({ tree: [], seen: [root], frontier: [root], note: `start at ${LABELS[root]}`, current: root });
  while (stack.length) {
    const u = stack[stack.length - 1];
    const w = nbrs(u).find((x) => !seen.includes(x));
    if (w === undefined) {
      stack.pop();
      if (stack.length) frames.push({ tree: [...tree], seen: [...seen], frontier: [...stack], note: `${LABELS[u]} has no unvisited neighbours: back up to ${LABELS[stack[stack.length - 1]]}`, current: stack[stack.length - 1] });
      continue;
    }
    seen.push(w);
    tree.push([u, w]);
    stack.push(w);
    frames.push({ tree: [...tree], seen: [...seen], frontier: [...stack], note: `go deeper, from ${LABELS[u]} to ${LABELS[w]}`, current: w });
  }
  frames.push({ tree: [...tree], seen: [...seen], frontier: [], note: "back at the root with nothing left: done", current: root });
  return frames;
}

function bfs(root: number): Frame[] {
  const frames: Frame[] = [];
  const seen = [root];
  const tree: Edge[] = [];
  const queue = [root];
  frames.push({ tree: [], seen: [root], frontier: [root], note: `start at ${LABELS[root]}`, current: root });
  while (queue.length) {
    const u = queue.shift() as number;
    const fresh = nbrs(u).filter((x) => !seen.includes(x));
    for (const w of fresh) {
      seen.push(w);
      tree.push([u, w]);
      queue.push(w);
    }
    frames.push({ tree: [...tree], seen: [...seen], frontier: [...queue], note: fresh.length ? `process ${LABELS[u]}: add its unvisited neighbours ${fresh.map((x) => LABELS[x]).join(", ")}` : `process ${LABELS[u]}: no unvisited neighbours`, current: u });
  }
  frames.push({ tree: [...tree], seen: [...seen], frontier: [], note: "queue empty: done", current: -1 });
  return frames;
}

function levels(tree: Edge[], root: number): number[] {
  const lv = new Array(LABELS.length).fill(-1);
  lv[root] = 0;
  for (let changed = true; changed; ) {
    changed = false;
    for (const [a, b] of tree) {
      if (lv[a] >= 0 && lv[b] < 0) {
        lv[b] = lv[a] + 1;
        changed = true;
      }
    }
  }
  return lv;
}

/** Rosen 11.4: spanning trees by depth-first and breadth-first search. */
export function SearchTrees() {
  const [kind, setKind] = useState("dfs");
  const [root, setRoot] = useState(0);
  const [k, setK] = useState(0);
  const frames = kind === "dfs" ? dfs(root) : bfs(root);
  const f = frames[Math.min(k, frames.length - 1)];
  const last = frames.length - 1;
  const lv = levels(f.tree, root);
  const done = k >= last;
  return (
    <Viz label="Depth-first and breadth-first search">
      <Controls>
        <Choice
          label="search"
          options={[
            { value: "dfs", label: "depth first" },
            { value: "bfs", label: "breadth first" },
          ]}
          value={kind}
          onChange={(v) => {
            setKind(v);
            setK(0);
          }}
        />
        <Choice
          label="root"
          options={LABELS.map((l, i) => ({ value: String(i), label: l }))}
          value={String(root)}
          onChange={(v) => {
            setRoot(Number(v));
            setK(0);
          }}
        />
        <Stepper label="step" value={Math.min(k, last)} min={0} max={last} onChange={setK} />
      </Controls>
      <GraphView
        pos={POS}
        labels={LABELS}
        edges={EDGES}
        width={350}
        height={250}
        hotEdges={new Set(f.tree.map(([a, b]) => edgeKey(a, b)))}
        dimEdges={done ? new Set(EDGES.map(([a, b]) => edgeKey(a, b)).filter((x) => !f.tree.some(([a, b]) => edgeKey(a, b) === x))) : undefined}
        markVertices={new Set(f.seen)}
        hotVertices={f.current >= 0 ? new Set([f.current]) : undefined}
        ariaLabel="graph with the search tree so far"
      />
      <Readout>
        {`Step ${Math.min(k, last)}: ${f.note}. ${kind === "dfs" ? "Path from the root (stack)" : "Queue"}: ${f.frontier.map((v) => LABELS[v]).join(", ") || "empty"}. Tree edges: ${f.tree.length}.${
          done ? ` The spanning tree has ${f.tree.length} = ${LABELS.length} − 1 edges and height ${Math.max(...lv)}.${kind === "bfs" ? " Each vertex's level is its distance from the root." : ""}` : ""
        }`}
      </Readout>
    </Viz>
  );
}
