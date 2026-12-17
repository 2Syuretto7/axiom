"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

type Order = {
  name: string;
  els: number[];
  leq: (a: number, b: number) => boolean;
  rank: (a: number) => number;
  label: (a: number) => string;
  start: number[];
  rel: string;
};

const omega = (n: number) => {
  let k = 0;
  for (let p = 2; n > 1; p++) while (n % p === 0) {
    n /= p;
    k++;
  }
  return k;
};
const divides = (a: number, b: number) => b % a === 0;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const subsetLabel = (s: number) => {
  const xs = [1, 2, 3].filter((i) => s & (1 << (i - 1)));
  return xs.length ? `{${xs.join(",")}}` : "∅";
};
const popcount = (s: number) => [0, 1, 2].filter((i) => s & (1 << i)).length;

const ORDERS: Order[] = [
  { name: "1 to 12, divides", els: range(1, 12), leq: divides, rank: omega, label: String, start: [3, 4, 5, 6, 7, 8, 9], rel: "divides" },
  { name: "divisors of 36", els: [1, 2, 3, 4, 6, 9, 12, 18, 36], leq: divides, rank: omega, label: String, start: [4, 6], rel: "divides" },
  { name: "divisors of 30", els: [1, 2, 3, 5, 6, 10, 15, 30], leq: divides, rank: omega, label: String, start: [2, 3, 5], rel: "divides" },
  { name: "subsets of {1,2,3}", els: [0, 1, 2, 4, 3, 5, 6, 7], leq: (a, b) => (a & b) === a, rank: popcount, label: subsetLabel, start: [1, 2], rel: "⊆" },
  { name: "1 to 6, ≤", els: range(1, 6), leq: (a, b) => a <= b, rank: (a) => a - 1, label: String, start: [2, 4, 5], rel: "≤" },
];

const W = 340;
const ROW = 62;

/** A partial order drawn as a Hasse diagram. Tap elements to build B; the readout finds its special elements and bounds. */
export function Hasse() {
  const [k, setK] = useState(0);
  const o = ORDERS[k];
  const [B, setB] = useState<number[]>(o.start);
  const pick = (i: number) => {
    setK(i);
    setB(ORDERS[i].start);
  };
  const toggle = (x: number) => setB(B.includes(x) ? B.filter((y) => y !== x) : [...B, x]);

  const lt = (a: number, b: number) => a !== b && o.leq(a, b);
  const covers: [number, number][] = [];
  for (const a of o.els) for (const b of o.els) if (lt(a, b) && !o.els.some((c) => lt(a, c) && lt(c, b))) covers.push([a, b]);

  const levels = Math.max(...o.els.map(o.rank)) + 1;
  const H = levels * ROW + 10;
  const pos = new Map<number, { x: number; y: number }>();
  for (let r = 0; r < levels; r++) {
    const row = o.els.filter((e) => o.rank(e) === r);
    row.forEach((e, i) => pos.set(e, { x: (W * (i + 1)) / (row.length + 1), y: H - 30 - r * ROW }));
  }

  const Bs = o.els.filter((e) => B.includes(e));
  const minimal = Bs.filter((b) => !Bs.some((x) => lt(x, b)));
  const maximal = Bs.filter((b) => !Bs.some((x) => lt(b, x)));
  const smallest = Bs.filter((b) => Bs.every((x) => o.leq(b, x)));
  const largest = Bs.filter((b) => Bs.every((x) => o.leq(x, b)));
  const lower = o.els.filter((a) => Bs.every((x) => o.leq(a, x)));
  const upper = o.els.filter((a) => Bs.every((x) => o.leq(x, a)));
  const glb = lower.filter((a) => lower.every((x) => o.leq(x, a)));
  const lub = upper.filter((a) => upper.every((x) => o.leq(a, x)));
  const show = (xs: number[]) => (xs.length ? xs.map(o.label).join(", ") : "none");

  const rows: [string, string][] = [
    ["Minimal", show(minimal)],
    ["Maximal", show(maximal)],
    ["Smallest", show(smallest)],
    ["Largest", show(largest)],
    ["Lower bounds", show(lower)],
    ["Upper bounds", show(upper)],
    ["g.l.b.", show(glb)],
    ["l.u.b.", show(lub)],
  ];

  return (
    <Viz>
      <div className="choice" role="group" aria-label="Partial order">
        {ORDERS.map((p, i) => (
          <button key={p.name} type="button" className="choice-option" aria-pressed={i === k} onClick={() => pick(i)}>
            {p.name}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hasse diagram of ${o.name}`} style={{ width: "100%", maxWidth: W + 40 }}>
        {covers.map(([a, b]) => {
          const p = pos.get(a)!;
          const q = pos.get(b)!;
          return <line key={`${a}-${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="currentColor" strokeOpacity={0.45} strokeWidth={1.5} />;
        })}
        {o.els.map((e) => {
          const p = pos.get(e)!;
          const t = o.label(e);
          const w = Math.max(30, 8 * t.length + 14);
          const on = B.includes(e);
          return (
            <g key={e} role="button" tabIndex={0} aria-pressed={on} aria-label={`${t} ${on ? "in" : "not in"} B`} onClick={() => toggle(e)} onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " ") && toggle(e)} style={{ cursor: "pointer" }}>
              <rect x={p.x - w / 2} y={p.y - 15} width={w} height={30} rx={15} fill={on ? "var(--link)" : "var(--canvas)"} stroke={on ? "var(--link)" : "currentColor"} strokeWidth={1.5} />
              <text x={p.x} y={p.y + 5} textAnchor="middle" className="geo-small" style={{ fill: on ? "var(--canvas)" : "currentColor" }}>
                {t}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="viz-hint">A line going up from x to y means x {o.rel} y with nothing in between. Tap elements to put them in B or take them out.</p>
      <ul className="q-list hs-list">
        <li>
          <span className="q-formula">B</span>
          <span className="q-why">{Bs.length ? `{${Bs.map(o.label).join(", ")}}` : "∅"}</span>
        </li>
        {rows.map(([n, v]) => (
          <li key={n}>
            <span className="q-formula">{n}</span>
            <span className="q-why">{v}</span>
          </li>
        ))}
      </ul>
      <Readout>
        x R y holds exactly when you can climb from x to y along the lines. A minimal element has nothing of B below it; a smallest element is below everything in B. Bounds may lie outside B.
      </Readout>
    </Viz>
  );
}
