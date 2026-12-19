"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** A full binary tree: a single vertex (null), or a root with a left and a right subtree. */
type T = null | [T, T];

/** All full binary trees with exactly k internal vertices, built by the recursive step. */
function trees(k: number): T[] {
  if (k === 0) return [null];
  const out: T[] = [];
  for (let a = 0; a < k; a++) for (const l of trees(a)) for (const r of trees(k - 1 - a)) out.push([l, r]);
  return out;
}

const n = (t: T): number => (t === null ? 1 : 1 + n(t[0]) + n(t[1]));
const h = (t: T): number => (t === null ? 0 : 1 + Math.max(h(t[0]), h(t[1])));
const leaves = (t: T): number => (t === null ? 1 : leaves(t[0]) + leaves(t[1]));
const show = (t: T): string => (t === null ? "•" : `(${show(t[0])} · ${show(t[1])})`);

type Placed = { x: number; y: number; kids: Placed[]; leaf: boolean };
function place(t: T, depth: number, counter: { i: number }): Placed {
  if (t === null) return { x: counter.i++, y: depth, kids: [], leaf: true };
  const l = place(t[0], depth + 1, counter);
  const r = place(t[1], depth + 1, counter);
  return { x: (l.x + r.x) / 2, y: depth, kids: [l, r], leaf: false };
}

function draw(p: Placed, sx: (x: number) => number, sy: (y: number) => number, key: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  p.kids.forEach((c, i) => {
    out.push(<line key={`${key}e${i}`} x1={sx(p.x)} y1={sy(p.y)} x2={sx(c.x)} y2={sy(c.y)} stroke="currentColor" opacity={0.6} />);
    out.push(...draw(c, sx, sy, `${key}${i}`));
  });
  out.push(
    <circle key={`${key}v`} cx={sx(p.x)} cy={sy(p.y)} r={7} fill={p.leaf ? "var(--canvas)" : "var(--link)"} fillOpacity={p.leaf ? 1 : 0.7} stroke="currentColor" />,
  );
  return out;
}

export function FullBinaryTrees() {
  const [k, setK] = useState(3);
  const [idx, setIdx] = useState(0);
  const all = trees(k);
  const t = all[idx % all.length];
  const p = place(t, 0, { i: 0 });
  const W = 420;
  const H = 230;
  const sx = (x: number) => 30 + (k === 0 ? (W - 60) / 2 : (x / k) * (W - 60));
  const sy = (y: number) => 24 + y * Math.min(48, (H - 48) / Math.max(1, h(t)));
  const nv = n(t);
  const hv = h(t);
  return (
    <Viz label="full binary trees, built recursively">
      <Controls>
        <Stepper
          label="internal vertices"
          value={k}
          min={0}
          max={6}
          onChange={(v) => {
            setK(v);
            setIdx(0);
          }}
        />
        <button type="button" className="viz-button" disabled={all.length < 2} onClick={() => setIdx((idx + 1) % all.length)}>
          Next tree
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`a full binary tree with ${nv} vertices and height ${hv}`} style={{ width: "100%", maxWidth: W }}>
        {draw(p, sx, sy, "r")}
      </svg>
      <p className="mono-line">{show(t)}</p>
      <Readout>
        {`Tree ${(idx % all.length) + 1} of ${all.length} with ${k} internal vertices (filled). n(T) = ${nv}, h(T) = ${hv}, and n(T) ≤ 2^(h(T)+1) − 1 = ${2 ** (hv + 1) - 1}. It has ${leaves(t)} leaves and ${k} internal vertices: always one more leaf.`}
      </Readout>
    </Viz>
  );
}
