"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

export const N = [1, 2, 3, 4];
export type M = boolean[][];
const make = (p: (x: number, y: number) => boolean): M => N.map((x) => N.map((y) => p(x, y)));

const PRESETS: { name: string; m: M }[] = [
  { name: "x = y", m: make((x, y) => x === y) },
  { name: "x ≤ y", m: make((x, y) => x <= y) },
  { name: "x < y", m: make((x, y) => x < y) },
  { name: "x divides y", m: make((x, y) => y % x === 0) },
  { name: "|x − y| ≤ 1", m: make((x, y) => Math.abs(x - y) <= 1) },
  { name: "empty", m: make(() => false) },
];

type Verdict = { name: string; ok: boolean; why: string };

export function judgeRelation(m: M, antisym = false): Verdict[] {
  const R = (x: number, y: number) => m[x - 1][y - 1];
  const out: Verdict[] = [];
  const noLoop = N.find((x) => !R(x, x));
  out.push({ name: "Reflexive", ok: noLoop === undefined, why: noLoop === undefined ? "every x has x R x: a loop at every dot" : `no loop at ${noLoop}: (${noLoop}, ${noLoop}) is missing` });
  let asym: [number, number] | undefined;
  for (const x of N) for (const y of N) if (!asym && R(x, y) && !R(y, x)) asym = [x, y];
  out.push({ name: "Symmetric", ok: !asym, why: asym ? `(${asym[0]}, ${asym[1]}) is in but (${asym[1]}, ${asym[0]}) is not` : "every arrow has its reverse" });
  if (antisym) {
    let two: [number, number] | undefined;
    for (const x of N) for (const y of N) if (!two && x !== y && R(x, y) && R(y, x)) two = [x, y];
    out.push({ name: "Antisymmetric", ok: !two, why: two ? `(${two[0]}, ${two[1]}) and (${two[1]}, ${two[0]}) are both in, with ${two[0]} ≠ ${two[1]}` : "no two different dots have arrows both ways" });
  }
  let gap: [number, number, number] | undefined;
  for (const x of N) for (const y of N) for (const z of N) if (!gap && R(x, y) && R(y, z) && !R(x, z)) gap = [x, y, z];
  out.push({ name: "Transitive", ok: !gap, why: gap ? `(${gap[0]}, ${gap[1]}) and (${gap[1]}, ${gap[2]}) are in but (${gap[0]}, ${gap[2]}) is not` : "every two-step path has a one-step shortcut" });
  return out;
}

export function Digraph({ m, added, size = 260 }: { m: M; added?: M; size?: number }) {
  const c = size / 2;
  const rad = size * 0.32;
  const pos = N.map((_, i) => {
    const t = -Math.PI / 2 + (i * Math.PI) / 2 + Math.PI / 4;
    return { x: c + rad * Math.cos(t), y: c + rad * Math.sin(t) };
  });
  const r = 15;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Directed graph of the relation" style={{ width: "100%", maxWidth: size }}>
      <defs>
        <marker id="rp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
        </marker>
        <marker id="rp-head-new" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--success)" />
        </marker>
      </defs>
      {N.map((x, i) =>
        N.map((y, j) => {
          const extra = !m[i][j] && !!added?.[i][j];
          if (!m[i][j] && !extra) return null;
          const col = extra ? "var(--success)" : "var(--link)";
          const dash = extra ? "5 4" : undefined;
          const a = pos[i];
          const b = pos[j];
          if (i === j) {
            const ox = (a.x - c) / rad;
            const oy = (a.y - c) / rad;
            const lx = a.x + ox * 24;
            const ly = a.y + oy * 24;
            return <circle key={`${x}${y}`} cx={lx} cy={ly} r={11} fill="none" stroke={col} strokeDasharray={dash} strokeWidth={1.8} />;
          }
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const ux = dx / d;
          const uy = dy / d;
          // Bend each arrow slightly to its left, so that x → y and y → x do not overlap.
          const nx = -uy * 10;
          const ny = ux * 10;
          const sx = a.x + ux * r + nx * 0.6;
          const sy = a.y + uy * r + ny * 0.6;
          const ex = b.x - ux * (r + 2) + nx * 0.6;
          const ey = b.y - uy * (r + 2) + ny * 0.6;
          const mx = (a.x + b.x) / 2 + nx * 1.6;
          const my = (a.y + b.y) / 2 + ny * 1.6;
          return <path key={`${x}${y}`} d={`M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`} fill="none" stroke={col} strokeDasharray={dash} strokeWidth={1.8} markerEnd={extra ? "url(#rp-head-new)" : "url(#rp-head)"} />;
        }),
      )}
      {N.map((x, i) => (
        <g key={x}>
          <circle cx={pos[i].x} cy={pos[i].y} r={r} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
          <text x={pos[i].x} y={pos[i].y + 5} textAnchor="middle" className="geo-small">
            {x}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function RelGrid({ m, onToggle }: { m: M; onToggle: (i: number, j: number) => void }) {
  return (
    <table className="q-grid">
      <caption>x R y: row x, column y. Tap to change.</caption>
      <thead>
        <tr>
          <th scope="col" className="q-corner">
            x \ y
          </th>
          {N.map((y) => (
            <th key={y} scope="col">
              {y}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {N.map((x, i) => (
          <tr key={x}>
            <th scope="row">{x}</th>
            {N.map((y, j) => (
              <td key={y}>
                <button type="button" className="q-cell cmp-cell" aria-pressed={m[i][j]} aria-label={`(${x}, ${y}) ${m[i][j] ? "in" : "not in"} R`} onClick={() => onToggle(i, j)}>
                  {m[i][j] ? "in" : ""}
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A relation on {1, 2, 3, 4}: its table, its directed graph, and which of the basic properties it has. */
export function RelProps({ anti = "" }: { anti?: string }) {
  const [m, setM] = useState<M>(PRESETS[1].m);
  const flip = (i: number, j: number) => setM(m.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))));
  const verdicts = judgeRelation(m, anti === "yes");
  return (
    <Viz>
      <div className="choice" role="group" aria-label="Start from">
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className="choice-option" onClick={() => setM(p.m)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="cmp-grids">
        <RelGrid m={m} onToggle={flip} />
        <Digraph m={m} />
      </div>
      <ul className="q-list rp-list">
        {verdicts.map((v) => (
          <li key={v.name}>
            <span className="q-formula">{v.name}</span>
            <span className={`q-value${v.ok ? "" : " q-false"}`}>{v.ok ? "yes" : "no"}</span>
            <span className="q-why">{v.why}</span>
          </li>
        ))}
      </ul>
      <Readout>The relation has {m.flat().filter(Boolean).length} of the 16 pairs in A × A. Every &ldquo;no&rdquo; comes with a counterexample, and every &ldquo;yes&rdquo; is a check of all the cases.</Readout>
    </Viz>
  );
}
