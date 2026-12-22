"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, conjSub, cosets, cycleString, cyclesOf, group, meet, setName, subName, subgroups } from "./groups";
import { Elements, PickGroup, Row, r1, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "d8", "q8", "a4", "v4"];

/** Dummit and Foote 4.2, Theorem 3 and Cayley's theorem: g sends the coset xH to gxH. */
export function CosetAction() {
  const [key, setKey] = useState<GroupKey>("v4");
  const [h, setH] = useState(0);
  const [g, setG] = useState(1);
  const G = group(key);
  const S = subgroups(G);
  const H = S[h];
  const cs = cosets(G, H);
  const n = cs.length;
  const to = (x: number) => cs.map((c) => cs.findIndex((d) => d.includes(G.mul[x][c[0]])));
  const p = to(g);
  const cycles = cyclesOf(p);
  const core = G.names.reduce((K, _, x) => meet(K, conjSub(G, x, H)), H);
  const R = 112;
  const pos = (i: number) => [r1(160 + R * Math.sin((2 * Math.PI * i) / n)), r1(150 - R * Math.cos((2 * Math.PI * i) / n))];
  return (
    <Viz label="a group acting on its own cosets">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setH(0);
          setG(1);
        }} />
        <Choice label="Subgroup H" value={String(h)} onChange={(v) => setH(Number(v))} options={S.slice(0, -1).map((A, i) => ({ value: String(i), label: subName(G, A) }))} />
      </Controls>
      <Row label="Choose g; the elements that move nothing are tinted">
        <Elements G={G} label="g" pick={setG} on={(x) => x === g} colour={(x) => (core.includes(x) ? "color-mix(in oklab, var(--link) 22%, transparent)" : undefined)} />
      </Row>
      <svg viewBox="0 0 320 300" width={320} height={300} role="img" aria-label={`${G.names[g]} permutes the ${n} cosets as ${cycleString(p)}`}>
        <defs>
          <marker id="coset-head" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto">
            <path d="M 0 0 L 8 4 L 0 8 z" fill="currentColor" />
          </marker>
        </defs>
        {p.map((j, i) => {
          if (i === j) return null;
          const [a, b] = [pos(i), pos(j)];
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const [ux, uy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
          return <path key={i} d={`M ${r1(a[0] + ux * 20)} ${r1(a[1] + uy * 20)} Q ${r1((a[0] + b[0]) / 2 - uy * 18)} ${r1((a[1] + b[1]) / 2 + ux * 18)} ${r1(b[0] - ux * 21)} ${r1(b[1] - uy * 21)}`} fill="none" stroke="currentColor" strokeWidth={1.7} markerEnd="url(#coset-head)" />;
        })}
        {cs.map((c, i) => {
          const [x, y] = pos(i);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={19} fill="var(--canvas)" />
              <circle cx={x} cy={y} r={19} fill={tint(cycles.findIndex((z) => z.includes(i)), cycles.length, 0.5)} stroke="currentColor" strokeOpacity={0.6} />
              <text x={x} y={y + 5} textAnchor="middle" fontSize={14} fill="currentColor">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {H.length === 1 ? `With H = 1 the points are the elements themselves: ${cs.map((c, i) => `${i + 1} is ${G.names[c[0]]}`).join(", ")}. ` : `The points are the ${n} cosets of H = ${subName(G, H)}: ${cs.map((c, i) => `${i + 1} is ${setName(G, c)}`).join(", ")}. `}
        {G.names[g]} acts as {cycleString(p)}. The kernel is {setName(G, core)}, the largest normal subgroup inside H. {core.length === 1 ? `So ${G.label} sits inside S${"₀₁₂₃₄₅₆₇₈₉"[n] ?? (n === 12 ? "₁₂" : `(${n})`)}${H.length === 1 ? ": Cayley's theorem" : ""}.` : "The action is not faithful."}
      </Readout>
    </Viz>
  );
}
