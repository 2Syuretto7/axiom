"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { type M3, type V3, apply, index, look, near, rotation, rotationGroup } from "./spin";
import { Act, r1, tap } from "./gparts";

const Q = Math.PI / 2;
const CUBE: M3[] = rotationGroup([rotation([0, 0, 1], Q), rotation([1, 0, 0], Q)]);
const S = [-1, 1];
const FACES: V3[] = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
const VERTS: V3[] = S.flatMap((x) => S.flatMap((y) => S.map((z): V3 => [x, y, z])));
const EDGES: V3[] = [...S.flatMap((x) => S.map((y): V3 => [x, y, 0])), ...S.flatMap((x) => S.map((z): V3 => [x, 0, z])), ...S.flatMap((y) => S.map((z): V3 => [0, y, z]))];
const DIAGS: V3[] = [[1, 1, 1], [-1, 1, 1], [-1, -1, 1], [1, -1, 1]];
type Kind = "faces" | "corners" | "edges" | "diagonals";
const SETS: Record<Kind, { pts: V3[]; one: string }> = { faces: { pts: FACES, one: "face" }, corners: { pts: VERTS, one: "corner" }, edges: { pts: EDGES, one: "edge" }, diagonals: { pts: DIAGS, one: "long diagonal" } };
const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];

/** Dummit and Foote 4.1, Artin 6.9: the 24 rotations of a cube, counted four ways by orbit and stabiliser. */
export function CubeOrbits() {
  const [kind, setKind] = useState<Kind>("faces");
  const [sel, setSel] = useState(0);
  const [step, setStep] = useState(0);
  const [view, setView] = useState(1);
  const { pts, one } = SETS[kind];
  const act = (m: M3, i: number) => {
    const v = apply(m, pts[i]);
    const j = index(pts, v);
    return j >= 0 ? j : index(pts, neg(v));
  };
  const stab = CUBE.filter((m) => act(m, sel) === sel);
  const m = stab[step % stab.length];
  const [turn, tilt] = [-0.42 + (view * Math.PI) / 6, 0.42];
  const P = (v: V3) => look(v, turn, tilt);
  const xy = (v: V3, k = 74): [number, number] => {
    const p = P(v);
    return [r1(160 + k * p[0]), r1(150 - k * p[1])];
  };
  const front = (v: V3) => P(v)[2] > 0;
  const edges = VERTS.flatMap((a, i) => VERTS.slice(i + 1).filter((b) => a.filter((x, k) => x !== b[k]).length === 1).map((b): [V3, V3] => [a, b]));
  const hidden = VERTS.reduce((a, b) => (P(a)[2] < P(b)[2] ? a : b));
  const angle = Math.round((Math.acos(Math.min(1, Math.max(-1, (m[0][0] + m[1][1] + m[2][2] - 1) / 2))) * 180) / Math.PI);
  const selFace = kind === "faces" ? VERTS.filter((v) => v.reduce((s, x, i) => s + x * pts[sel][i], 0) > 0.5).map((v) => xy(v)) : [];
  const hull = selFace.length ? [selFace[0], selFace[1], selFace[3], selFace[2]] : [];
  const moved = pts.map((_, i) => act(m, i)).filter((j, i) => j !== i).length;
  return (
    <Viz label="orbit times stabiliser on a cube">
      <Controls>
        <Choice<Kind> label="The rotations act on the" value={kind} onChange={(k) => {
          setKind(k);
          setSel(0);
          setStep(0);
        }} options={(Object.keys(SETS) as Kind[]).map((value) => ({ value, label: value }))} />
        <Stepper label="view" value={view} min={-6} max={6} onChange={setView} format={(v) => `${v * 30}°`} />
        <Act onClick={() => setStep((x) => x + 1)}>Next rotation fixing it</Act>
      </Controls>
      <svg viewBox="0 0 320 300" width={320} height={300} role="group" aria-label={`A cube with its ${pts.length} ${kind}`}>
        {hull.length > 0 && <polygon points={hull.map((p) => p.join()).join(" ")} fill="var(--link)" fillOpacity={0.25} />}
        {edges.map(([a, b], i) => {
          const [p, q] = [xy(a), xy(b)];
          const back = near(a, hidden) || near(b, hidden);
          return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="currentColor" strokeWidth={1.5} strokeOpacity={back ? 0.4 : 0.9} strokeDasharray={back ? "4 4" : undefined} />;
        })}
        {kind === "diagonals" &&
          pts.map((v, i) => {
            const [p, q] = [xy(v), xy(neg(v))];
            return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={i === sel ? "var(--link)" : "currentColor"} strokeWidth={i === sel ? 3 : 1.5} strokeOpacity={i === sel ? 1 : 0.5} />;
          })}
        {pts.map((v, i) => {
          const [x, y] = xy(v, kind === "diagonals" ? 86 : 74);
          const on = i === sel;
          return (
            <g key={i} {...tap(`${one} ${i + 1}, sent to ${act(m, i) + 1}`, () => {
              setSel(i);
              setStep(0);
            }, on)} opacity={front(v) || kind === "diagonals" ? 1 : 0.55}>
              <circle cx={x} cy={y} r={11} fill={on ? "var(--link)" : "var(--canvas)"} stroke="currentColor" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fill={on ? "var(--canvas)" : "currentColor"}>
                {act(m, i) + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        Any {one} can be turned to any other: the orbit has {pts.length}. The rotations that keep {one} {sel + 1} in place number {stab.length}. So |G| = {pts.length} · {stab.length} = {pts.length * stab.length}, whichever set you use. Showing rotation {(step % stab.length) + 1} of those {stab.length}: {angle === 0 ? "the identity, each label at home" : `a turn through ${angle}°; each place shows the number of the ${one} it is carried to, and ${moved} ${moved === 1 ? "moves" : "move"}`}.
      </Readout>
    </Viz>
  );
}
