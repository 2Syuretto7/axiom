"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Node = { v: number; kids?: [Node, Node] };

const smallestFactor = (n: number) => {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
};

/** Split n as a·b, using the given first split, then always the smallest factor. */
function build(n: number, first?: number): Node {
  const a = first ?? smallestFactor(n);
  if (a === n) return { v: n };
  return { v: n, kids: [build(a), build(n / a)] };
}

function leaves(t: Node): number[] {
  return t.kids ? [...leaves(t.kids[0]), ...leaves(t.kids[1])] : [t.v];
}

/** Strong induction at work: a factor tree splits n into smaller factors, which may be far below n − 1. */
export function FactorTree() {
  const [n, setN] = useState(360);
  const [first, setFirst] = useState<number | null>(null);
  const splits: number[] = [];
  for (let a = 2; a * a <= n; a++) if (n % a === 0) splits.push(a);
  const chosen = first !== null && splits.includes(first) ? first : (splits[0] ?? null);
  const tree = chosen === null ? { v: n } : build(n, chosen);
  const ls = leaves(tree);
  // Layout: leaves spaced evenly; parents centred over children.
  const pos = new Map<Node, { x: number; y: number }>();
  let next = 0;
  let depth = 0;
  const place = (t: Node, d: number): number => {
    depth = Math.max(depth, d);
    let x: number;
    if (!t.kids) x = next++;
    else x = (place(t.kids[0], d + 1) + place(t.kids[1], d + 1)) / 2;
    pos.set(t, { x, y: d });
    return x;
  };
  place(tree, 0);
  const W = 340;
  const gapX = Math.min(48, (W - 30) / Math.max(1, next - 1));
  const offX = (W - gapX * (next - 1)) / 2;
  const gapY = 46;
  const H = gapY * depth + 40;
  const P = (t: Node) => ({ x: offX + pos.get(t)!.x * gapX, y: 20 + pos.get(t)!.y * gapY });
  const edges: [Node, Node][] = [];
  const walk = (t: Node) => t.kids?.forEach((k) => (edges.push([t, k]), walk(k)));
  walk(tree);
  const nodes = [...pos.keys()];
  const sorted = [...ls].sort((a, b) => a - b);
  return (
    <Viz>
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={2}
          max={512}
          onChange={(v) => {
            setN(v);
            setFirst(null);
          }}
        />
      </Controls>
      {splits.length ? (
        <div className="choice" role="group" aria-label="First split" style={{ flexWrap: "wrap", justifyContent: "center" }}>
          {splits.map((a) => (
            <button key={a} type="button" className="choice-option" aria-pressed={a === chosen} onClick={() => setFirst(a)}>
              {a} × {n / a}
            </button>
          ))}
        </div>
      ) : null}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A factor tree for ${n}`} style={{ width: "100%", maxWidth: W, display: "block", margin: "8px auto" }}>
        {edges.map(([p, c], i) => (
          <line key={i} x1={P(p).x} y1={P(p).y} x2={P(c).x} y2={P(c).y} stroke="currentColor" opacity={0.45} />
        ))}
        {nodes.map((t, i) => {
          const { x, y } = P(t);
          const leaf = !t.kids;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={15} fill={leaf ? "var(--success-fill)" : "var(--canvas)"} stroke={leaf ? "var(--success)" : "currentColor"} strokeWidth={leaf ? 2 : 1.2} />
              <text x={x} y={y + 4} textAnchor="middle" className="geo-small" style={{ fontSize: t.v >= 100 ? 10 : 12 }}>
                {t.v}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {splits.length === 0
          ? `${n} is prime: it is its own factor tree.`
          : `${n} = ${sorted.join(" × ")}. The first split uses ${chosen} and ${n / chosen!}, both smaller than ${n}, and neither is ${n - 1}: that is why the proof of Theorem 2 needs strong induction. Try other first splits: the tree changes, but the sorted list of primes never does (exercise 18).`}
      </Readout>
    </Viz>
  );
}
