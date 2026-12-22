"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Act, r1 } from "./gparts";

/** An isometry in lattice coordinates: (x, y) ↦ (ax + by + e, cx + dy + f). */
type Op = [number, number, number, number, number, number];
type Shape = "oblique" | "rect" | "square" | "hex";
const h = 0.5;
const HALF: Op = [-1, 0, 0, -1, 0, 0];
const MX: Op = [-1, 0, 0, 1, 0, 0];
const MY: Op = [1, 0, 0, -1, 0, 0];
const QUARTER: Op = [0, -1, 1, 0, 0, 0];
const THIRD: Op = [0, -1, 1, -1, 0, 0];
const SIXTH: Op = [1, -1, 1, 0, 0, 0];
const CENTRED: Op = [1, 0, 0, 1, h, h];
const KINDS: Record<string, { at: Shape; gens: Op[]; point: string; pos: [number, number] }> = {
  p1: { at: "oblique", gens: [], point: "C₁", pos: [0.4, 0.4] },
  p2: { at: "oblique", gens: [HALF], point: "C₂", pos: [0.25, 0.3] },
  pm: { at: "rect", gens: [MX], point: "D₁", pos: [0.22, 0.4] },
  pg: { at: "rect", gens: [[-1, 0, 0, 1, 0, h]], point: "D₁", pos: [0.22, 0.25] },
  cm: { at: "rect", gens: [MX, CENTRED], point: "D₁", pos: [0.22, 0.25] },
  pmm: { at: "rect", gens: [MX, MY], point: "D₂", pos: [0.22, 0.25] },
  pmg: { at: "rect", gens: [HALF, [-1, 0, 0, 1, h, 0]], point: "D₂", pos: [0.08, 0.25] },
  pgg: { at: "rect", gens: [HALF, [-1, 0, 0, 1, h, h]], point: "D₂", pos: [0.2, 0.22] },
  cmm: { at: "rect", gens: [MX, MY, CENTRED], point: "D₂", pos: [0.16, 0.2] },
  p4: { at: "square", gens: [QUARTER], point: "C₄", pos: [0.27, 0.18] },
  p4m: { at: "square", gens: [QUARTER, MX], point: "D₄", pos: [0.34, 0.14] },
  p4g: { at: "square", gens: [QUARTER, [-1, 0, 0, 1, h, h]], point: "D₄", pos: [0.2, 0.12] },
  p3: { at: "hex", gens: [THIRD], point: "C₃", pos: [0.32, 0.1] },
  p3m1: { at: "hex", gens: [THIRD, [0, -1, -1, 0, 0, 0]], point: "D₃", pos: [0.36, 0.17] },
  p31m: { at: "hex", gens: [THIRD, [0, 1, 1, 0, 0, 0]], point: "D₃", pos: [0.42, 0.12] },
  p6: { at: "hex", gens: [SIXTH], point: "C₆", pos: [0.36, 0.13] },
  p6m: { at: "hex", gens: [SIXTH, [0, 1, 1, 0, 0, 0]], point: "D₆", pos: [0.42, 0.13] },
};
const BASIS: Record<Shape, [number, number, number, number]> = { oblique: [92, 0, 26, 78], rect: [104, 0, 0, 84], square: [104, 0, 0, 104], hex: [116, 0, -58, 58 * Math.sqrt(3)] };
const part = (x: number) => ((x % 1) + 1) % 1;
const after = (p: Op, q: Op): Op => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3], p[0] * q[4] + p[1] * q[5] + p[4], p[2] * q[4] + p[3] * q[5] + p[5]];
const reduce = (p: Op): Op => [p[0], p[1], p[2], p[3], Math.round(part(p[4]) * 2) % 2 ? h : 0, Math.round(part(p[5]) * 2) % 2 ? h : 0];
function closure(gens: Op[]): Op[] {
  const out: Op[] = [[1, 0, 0, 1, 0, 0]];
  for (let i = 0; i < out.length; i++)
    for (const g of gens) {
      const m = reduce(after(g, out[i]));
      if (!out.some((x) => x.join() === m.join())) out.push(m);
    }
  return out;
}
function describe(p: Op): string {
  const [det, trace] = [p[0] * p[3] - p[1] * p[2], p[0] + p[3]];
  if (det === 1) return trace === 2 ? (p[4] || p[5] ? "a translation" : "the identity") : `a rotation through ${{ 1: 60, 0: 90, "-1": 120, "-2": 180 }[String(trace)]}°`;
  const twice = after(p, p);
  return Math.abs(twice[4]) + Math.abs(twice[5]) < 1e-9 ? "a reflection" : "a glide reflection";
}
const LEAF = "M 0 -11 C 8 -8 9 2 1 11 C 2 4 -1 0 -5 -2 C -3 -4 -1 -7 0 -11 Z";

/** Artin, figure 6.6.2: the seventeen plane crystallographic groups, each acting on one leaf. */
export function WallpaperMaker() {
  const [name, setName] = useState("pgg");
  const [k, setK] = useState(1);
  const { at, gens, point, pos } = KINDS[name];
  const ops = useMemo(() => closure(gens), [gens]);
  const [ax, ay, bx, by] = BASIS[at];
  const place = (u: number, v: number): [number, number] => [r1(180 + (u - 0.5) * ax + (v - 0.5) * bx), r1(160 - (u - 0.5) * ay - (v - 0.5) * by)];
  const now = ops[k % ops.length];
  const D = ax * by - bx * ay;
  // The linear part in ordinary coordinates, B M B⁻¹, with y pointing down on the screen.
  const matrix = (p: Op) => {
    const [m0, m1, m2, m3] = [ax * p[0] + bx * p[2], ax * p[1] + bx * p[3], ay * p[0] + by * p[2], ay * p[1] + by * p[3]];
    const [a, b, c, d] = [(m0 * by - m1 * ay) / D, (-m0 * bx + m1 * ax) / D, (m2 * by - m3 * ay) / D, (-m2 * bx + m3 * ax) / D];
    return [a, -c, -b, d].map((x) => Math.round(x * 1000) / 1000).join(" ");
  };
  const leaf = (p: Op, i: number, j: number, key: string, fill: string, opacity: number) => {
    const [x, y] = place(p[0] * pos[0] + p[1] * pos[1] + p[4] + i, p[2] * pos[0] + p[3] * pos[1] + p[5] + j);
    return x < -14 || x > 374 || y < -14 || y > 334 ? null : <path key={key} d={LEAF} transform={`matrix(${matrix(p)} ${x} ${y})`} fill={fill} fillOpacity={opacity} />;
  };
  const kinds = [...new Set(ops.slice(1).map(describe))];
  const corners = [place(0, 0), place(1, 0), place(1, 1), place(0, 1)];
  const lookAlike = kinds.includes("a glide reflection") && !kinds.includes("a reflection");
  return (
    <Viz label="the seventeen wallpaper groups">
      <Controls>
        <Choice label="Group" value={name} onChange={(v) => {
          setName(v);
          setK(1);
        }} options={Object.keys(KINDS).map((value) => ({ value, label: value }))} />
        <Act onClick={() => setK((x) => (x % ops.length) + 1)} disabled={ops.length === 1}>
          Next copy of the leaf
        </Act>
      </Controls>
      <svg viewBox="0 0 360 320" width={360} height={320} role="img" aria-label={`A pattern with wallpaper group ${name}`}>
        <polygon points={corners.map((c) => c.join()).join(" ")} fill="var(--link)" fillOpacity={0.08} stroke="currentColor" strokeOpacity={0.5} strokeDasharray="4 4" />
        {ops.flatMap((p, o) => Array.from({ length: 81 }, (_, q) => leaf(p, (q % 9) - 4, Math.floor(q / 9) - 4, `${o}-${q}`, "currentColor", 0.5)))}
        {leaf(ops[0], 0, 0, "home", "var(--link)", 1)}
        {k % ops.length > 0 && leaf(now, 0, 0, "copy", "var(--error)", 1)}
      </svg>
      <Readout>
        {name} has point group {point} and {ops.length} {ops.length === 1 ? "leaf" : "leaves"} in each {at === "oblique" ? "oblique" : at === "rect" ? "rectangular" : at === "square" ? "square" : "rhombic"} cell (dashed). {k % ops.length ? `The bright leaf goes to the red one by ${describe(now)}. ` : ""}{kinds.length ? `Up to translations, the pattern has: ${kinds.map((x) => x.replace(/^an? /, "")).join(", ")}. ` : "Its only symmetries are translations. "}
        {lookAlike ? "The point group contains reflections, yet no reflection preserves the pattern: they come only from glides." : ""}
      </Readout>
    </Viz>
  );
}
