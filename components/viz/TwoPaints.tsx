"use client";

import { useState } from "react";
import { Dot, type Pt, sampled, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Piece = { name: string; pts: Pt[] };
type Meet = { p: Pt; a: number; b: number };
const line = (a: Pt, b: Pt): Pt[] => [a, b];
const SPACES: Record<string, { label: string; pieces: Piece[]; meets: Meet[]; note: string }> = {
  interval: {
    label: "an interval, cut at three points",
    pieces: [0, 1, 2, 3].map((i) => ({ name: `part ${i + 1}`, pts: line({ x: -3 + 1.5 * i, y: 0 }, { x: -1.5 + 1.5 * i, y: 0 }) })),
    meets: [1, 2, 3].map((i) => ({ p: { x: -3 + 1.5 * i, y: 0 }, a: i - 1, b: i })),
    note: "However you cut it, there is a last point of one colour or a first point of the other.",
  },
  two: {
    label: "[0, 1) ∪ (1, 2]",
    pieces: [{ name: "left interval", pts: line({ x: -2.6, y: 0 }, { x: -0.08, y: 0 }) }, { name: "right interval", pts: line({ x: 0.08, y: 0 }, { x: 2.6, y: 0 }) }],
    meets: [],
    note: "The point 1, where the colours would meet, does not belong to the space.",
  },
  hyperbola: {
    label: "the axis and a branch of a hyperbola",
    pieces: [
      { name: "axis", pts: line({ x: -3, y: -1 }, { x: 3, y: -1 }) },
      { name: "hyperbola", pts: sampled((x) => -1 + 0.5 / (x + 3), -2.86, 3, 120) },
    ],
    meets: [],
    note: "They come arbitrarily near to each other, but no point of the space lies in the closure of both.",
  },
  sine: {
    label: "the closed topologist's sine curve",
    pieces: [
      { name: "vertical segment", pts: line({ x: -2, y: -1.2 }, { x: -2, y: 1.2 }) },
      { name: "sine curve", pts: sampled((x) => 1.2 * Math.sin(3 / (x + 2)), -1.965, 3, 1400) },
    ],
    meets: [-1, -0.5, 0, 0.5, 1].map((y) => ({ p: { x: -2, y: 1.2 * y }, a: 0, b: 1 })),
    note: "Every point of the vertical segment is a limit of points of the curve.",
  },
  circles: {
    label: "two circles that touch",
    pieces: [-1, 1].map((k) => ({ name: k < 0 ? "left circle" : "right circle", pts: Array.from({ length: 73 }, (_, i) => ({ x: k * 1.2 + 1.2 * Math.cos((i * Math.PI) / 36), y: 1.2 * Math.sin((i * Math.PI) / 36) })) })),
    meets: [{ p: { x: 0, y: 0 }, a: 0, b: 1 }],
    note: "The common point belongs to one of the two colours, and the other colour comes arbitrarily near to it.",
  },
};
/** Colour the parts of a space with two colours; a point near both colours spoils the separation. */
export function TwoPaints() {
  const [name, setName] = useState("interval");
  const [blue, setBlue] = useState<number[]>([0, 1]);
  const sp = SPACES[name];
  const col = (i: number) => blue.includes(i);
  const bad = sp.meets.filter((m) => col(m.a) !== col(m.b));
  const count = sp.pieces.filter((_, i) => col(i)).length;
  const both = count > 0 && count < sp.pieces.length;
  const flip = (i: number) => setBlue(col(i) ? blue.filter((j) => j !== i) : [...blue, i]);
  return (
    <Viz label="painting a space with two colours">
      <Controls>
        <Choice label="space" options={Object.keys(SPACES).map((v) => ({ value: v, label: SPACES[v].label }))} value={name} onChange={(v) => { setName(v); setBlue([0]); }} />
      </Controls>
      <Stage xmin={-3.3} xmax={3.3} ymin={-1.7} ymax={1.7} width={560} label="A space made of parts that can be coloured">
        {(s) => (
          <>
            {sp.pieces.map((p, i) => (
              <g key={i} role="button" tabIndex={0} aria-label={`Change the colour of ${p.name}`} style={{ cursor: "pointer" }} onClick={() => flip(i)} onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); flip(i); } }}>
                <polyline points={p.pts.map((q) => `${s.x(q.x)},${s.y(q.y)}`).join(" ")} fill="none" stroke="transparent" strokeWidth={22} />
                <polyline className={col(i) ? "tone-a" : "tone-c"} points={p.pts.map((q) => `${s.x(q.x)},${s.y(q.y)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={name === "sine" ? 1.8 : 4} strokeLinejoin="round" />
              </g>
            ))}
            {bad.map((m, i) => (
              <g key={i}>
                <circle cx={s.x(m.p.x)} cy={s.y(m.p.y)} r={12} fill="none" stroke="var(--error)" strokeWidth={2} />
                <Dot p={m.p} s={s} />
              </g>
            ))}
          </>
        )}
      </Stage>
      <Readout>
        {!both
          ? "Only one colour is in use. Click on a part to change its colour."
          : bad.length === 0
            ? `A separation: both colours are used, and both coloured sets are open. ${sp.note}`
            : `${name === "sine" ? "All points of the segment are spoilt (five are marked)" : `${bad.length} spoilt point${bad.length > 1 ? "s" : ""}`}: every neighbourhood contains both colours, so this is no separation. ${sp.note}`}
      </Readout>
    </Viz>
  );
}
