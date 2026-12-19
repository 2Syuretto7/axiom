"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { layoutTree, type TNode } from "./treeLayout";

/** Build nodes from a nested list [label, child, child, ...]. */
type Nested = string | [string, ...Nested[]];
function flatten(t: Nested): TNode[] {
  const nodes: TNode[] = [];
  const go = (s: Nested): number => {
    const i = nodes.length;
    nodes.push({ label: typeof s === "string" ? s : s[0], kids: [] });
    if (typeof s !== "string") nodes[i].kids = s.slice(1).map((c) => go(c as Nested));
    return i;
  };
  go(t);
  return nodes;
}

const TREES: Record<string, { name: string; tree: Nested; expression: boolean }> = {
  expr: { name: "((x + y) ↑ 2) + ((x − 4) / 3)", tree: ["+", ["↑", ["+", "x", "y"], "2"], ["/", ["−", "x", "4"], "3"]], expression: true },
  letters: {
    name: "a tree with letters",
    tree: ["a", ["b", "e", ["f", "k", "l", "m"]], "c", ["d", ["g", "n", "o"], "h", "i", "j"]],
    expression: false,
  },
};

function order(nodes: TNode[], kind: string): number[] {
  const out: number[] = [];
  const go = (u: number): void => {
    const ks = nodes[u].kids;
    if (kind === "pre") out.push(u);
    if (kind === "in") {
      if (ks.length) go(ks[0]);
      out.push(u);
      ks.slice(1).forEach(go);
    } else ks.forEach(go);
    if (kind === "post") out.push(u);
  };
  go(0);
  return out;
}

/** Fully parenthesised infix form, for the expression tree. */
function infix(nodes: TNode[], u: number): string {
  const ks = nodes[u].kids;
  return ks.length === 2 ? `(${infix(nodes, ks[0])} ${nodes[u].label} ${infix(nodes, ks[1])})` : nodes[u].label;
}

/** Rosen 11.3: preorder, inorder and postorder traversal of an ordered rooted tree. */
export function TreeTraversal() {
  const [key, setKey] = useState("expr");
  const [kind, setKind] = useState("pre");
  const [k, setK] = useState(0);
  const t = TREES[key];
  const nodes = flatten(t.tree);
  const seq = order(nodes, kind);
  const { pos, depth } = layoutTree(nodes, 0, 360);
  const seen = new Set(seq.slice(0, k));
  const current = k > 0 ? seq[k - 1] : -1;
  const label = { pre: "preorder", in: "inorder", post: "postorder" }[kind] as string;
  const notation = { pre: "prefix", in: "infix", post: "postfix" }[kind] as string;
  return (
    <Viz label="Traversing an ordered rooted tree">
      <Controls>
        <Choice
          label="tree"
          options={Object.entries(TREES).map(([value, x]) => ({ value, label: x.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Choice
          label="order"
          options={[
            { value: "pre", label: "preorder" },
            { value: "in", label: "inorder" },
            { value: "post", label: "postorder" },
          ]}
          value={kind}
          onChange={(v) => {
            setKind(v);
            setK(0);
          }}
        />
        <Stepper label="vertices visited" value={k} min={0} max={seq.length} onChange={setK} />
      </Controls>
      <svg viewBox={`0 0 360 ${50 + depth * 46}`} style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto" }} role="img" aria-label="ordered rooted tree being traversed">
        {nodes.map((n, u) => n.kids.map((c) => <line key={`${u}-${c}`} x1={pos[u][0]} y1={pos[u][1]} x2={pos[c][0]} y2={pos[c][1]} stroke="currentColor" opacity={0.6} />))}
        {nodes.map((n, u) => (
          <g key={u}>
            <circle cx={pos[u][0]} cy={pos[u][1]} r={13} fill={u === current ? "var(--link)" : seen.has(u) ? "currentColor" : "var(--canvas)"} fillOpacity={u === current ? 1 : seen.has(u) ? 0.2 : 1} stroke="currentColor" />
            <text x={pos[u][0]} y={pos[u][1] + 4} fontSize={11} textAnchor="middle" fill={u === current ? "var(--canvas)" : "currentColor"}>
              {n.label}
            </text>
            {seen.has(u) ? (
              <text x={pos[u][0] + 15} y={pos[u][1] - 10} fontSize={9} fill="var(--link)">
                {seq.indexOf(u) + 1}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      <Readout>
        {`${label[0].toUpperCase() + label.slice(1)} so far: ${seq
          .slice(0, k)
          .map((u) => nodes[u].label)
          .join(" ") || "(nothing yet)"}.${
          k === seq.length && t.expression
            ? ` This is the ${notation} form of the expression${kind === "in" ? `; with brackets restored it is ${infix(nodes, 0)}` : ""}.`
            : ""
        }`}
      </Readout>
    </Viz>
  );
}
