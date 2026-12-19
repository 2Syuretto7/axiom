"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";
import type { Scale } from "./plot";

function Vec({ s, to, color, label }: { s: Scale; to: [number, number]; color: string; label: string }) {
  return (
    <>
      <Arrow s={s} x0={0} y0={0} x1={to[0]} y1={to[1]} color={color} />
      {to[0] !== 0 || to[1] !== 0 ? (
        <text x={s.x(to[0]) + 6} y={s.y(to[1]) - 6} fontSize={13} fill={color}>
          {label}
        </text>
      ) : null}
    </>
  );
}

type V = [number, number];
const SETS = {
  line: { label: "line y = 2x", has: (p: V) => p[1] === 2 * p[0], u: [1, 2] as V, v: [-2, -4] as V },
  shifted: { label: "line y = 2x + 1", has: (p: V) => p[1] === 2 * p[0] + 1, u: [0, 1] as V, v: [1, 3] as V },
  quadrant: { label: "first quadrant", has: (p: V) => p[0] >= 0 && p[1] >= 0, u: [1, 1] as V, v: [2, 0] as V },
  cross: { label: "the two axes", has: (p: V) => p[0] === 0 || p[1] === 0, u: [2, 0] as V, v: [0, 1] as V },
  zero: { label: "origin only", has: (p: V) => p[0] === 0 && p[1] === 0, u: [0, 0] as V, v: [0, 0] as V },
  plane: { label: "whole plane", has: () => true, u: [1, 2] as V, v: [-2, 1] as V },
} as const;
type Key = keyof typeof SETS;

const R = 7;
const m = (n: number) => (n < 0 ? `−${-n}` : String(n));
const vs = (p: number[]) => `(${p.map(m).join(", ")})`;

/** Strang 2.1 and Lay 4.1: a subset is a subspace when sums and multiples never leave it. */
export function SubspaceTest() {
  const [key, setKey] = useState<Key>("line");
  const [u, setU] = useState<V>(SETS.line.u);
  const [v, setV] = useState<V>(SETS.line.v);
  const [c, setC] = useState(-1);
  const S = SETS[key];
  const sum: V = [u[0] + v[0], u[1] + v[1]];
  const mult: V = [c * u[0], c * u[1]];
  const uIn = S.has(u);
  const vIn = S.has(v);
  const sumIn = S.has(sum);
  const multIn = S.has(mult);
  const pick = (k: Key) => {
    setKey(k);
    setU(SETS[k].u);
    setV(SETS[k].v);
  };
  let text: string;
  if (!uIn || !vIn) text = `Choose u and v inside the set (the shaded region or the thick lines). At the moment ${!uIn ? "u" : "v"} is outside it.`;
  else if (!sumIn && !multIn) text = "Both tests fail here: u + v and cu have left the set. It is not a subspace.";
  else if (!sumIn) text = "u and v are in the set, but u + v is not. The set is not closed under addition, so it is not a subspace.";
  else if (!multIn) text = `u is in the set, but ${m(c)}u is not. The set is not closed under multiplication by scalars, so it is not a subspace.`;
  else
    text =
      key === "line" || key === "zero" || key === "plane"
        ? "u + v and cu stay in the set, and they always will, whatever u, v and c you choose: this set is a subspace."
        : "These particular choices stay inside. Try others: one failure is enough to show the set is not a subspace.";
  const fill = "var(--link)";
  return (
    <Viz label="Is it a subspace?">
      <Controls>
        <Choice label="set" value={key} onChange={pick} options={(Object.keys(SETS) as Key[]).map((k) => ({ value: k, label: SETS[k].label }))} />
      </Controls>
      <Controls>
        <Stepper label="u₁" value={u[0]} min={-3} max={3} onChange={(n) => setU([n, u[1]])} />
        <Stepper label="u₂" value={u[1]} min={-3} max={3} onChange={(n) => setU([u[0], n])} />
        <Stepper label="v₁" value={v[0]} min={-3} max={3} onChange={(n) => setV([n, v[1]])} />
        <Stepper label="v₂" value={v[1]} min={-3} max={3} onChange={(n) => setV([v[0], n])} />
      </Controls>
      <Controls>
        <Stepper label="c" value={c} min={-2} max={2} onChange={setC} />
      </Controls>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={420} height={420} label={`The set ${S.label}, with u, v, u + v and cu.`}>
        {(s) => (
          <>
            {key === "line" ? <line x1={s.x(-R)} y1={s.y(-2 * R)} x2={s.x(R)} y2={s.y(2 * R)} stroke={fill} strokeWidth={5} strokeOpacity={0.35} /> : null}
            {key === "shifted" ? <line x1={s.x(-R)} y1={s.y(-2 * R + 1)} x2={s.x(R)} y2={s.y(2 * R + 1)} stroke={fill} strokeWidth={5} strokeOpacity={0.35} /> : null}
            {key === "quadrant" ? <rect x={s.x(0)} y={s.y(R)} width={s.x(R) - s.x(0)} height={s.y(0) - s.y(R)} fill={fill} fillOpacity={0.15} /> : null}
            {key === "cross" ? (
              <>
                <line x1={s.x(-R)} y1={s.y(0)} x2={s.x(R)} y2={s.y(0)} stroke={fill} strokeWidth={5} strokeOpacity={0.35} />
                <line x1={s.x(0)} y1={s.y(-R)} x2={s.x(0)} y2={s.y(R)} stroke={fill} strokeWidth={5} strokeOpacity={0.35} />
              </>
            ) : null}
            {key === "zero" ? <circle cx={s.x(0)} cy={s.y(0)} r={7} fill={fill} fillOpacity={0.35} /> : null}
            {key === "plane" ? <rect x={s.x(-R)} y={s.y(R)} width={s.x(R) - s.x(-R)} height={s.y(-R) - s.y(R)} fill={fill} fillOpacity={0.1} /> : null}
            <Vec s={s} to={u} color="currentColor" label="u" />
            <Vec s={s} to={v} color="currentColor" label="v" />
            <Vec s={s} to={sum} color={sumIn ? "var(--success)" : "var(--error)"} label="u + v" />
            <Vec s={s} to={mult} color={multIn ? "var(--success)" : "var(--error)"} label={`${m(c)}u`} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        u = {vs(u)} {uIn ? "in" : "not in"} · v = {vs(v)} {vIn ? "in" : "not in"} · u + v = {vs(sum)} {sumIn ? "in" : "not in"} · {m(c)}u = {vs(mult)} {multIn ? "in" : "not in"}
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
