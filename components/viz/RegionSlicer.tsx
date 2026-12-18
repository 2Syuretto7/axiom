"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type Key = "cube" | "parab" | "sideways" | "log";
type Dir = "I" | "II";
/** One piece of a region: the outer variable runs over [s0, s1] and the inner one from lo(s) to hi(s). */
type Piece = { s0: number; s1: number; lo: (s: number) => number; hi: (s: number) => number; text: string };

const REGIONS: Record<Key, { name: string; box: [number, number, number, number]; I: Piece[]; II: Piece[] }> = {
  cube: {
    name: "between y = x³ and y = √x",
    box: [-0.2, 1.3, -0.2, 1.3],
    I: [{ s0: 0, s1: 1, lo: (x) => x ** 3, hi: (x) => Math.sqrt(x), text: "∫₀¹ ∫ from x³ to √x of f dy dx" }],
    II: [{ s0: 0, s1: 1, lo: (y) => y * y, hi: (y) => Math.cbrt(y), text: "∫₀¹ ∫ from y² to ∛y of f dx dy" }],
  },
  parab: {
    name: "between y = x² and y = 2x",
    box: [-0.5, 2.5, -0.5, 4.5],
    I: [{ s0: 0, s1: 2, lo: (x) => x * x, hi: (x) => 2 * x, text: "∫₀² ∫ from x² to 2x of f dy dx" }],
    II: [{ s0: 0, s1: 4, lo: (y) => y / 2, hi: (y) => Math.sqrt(y), text: "∫₀⁴ ∫ from y/2 to √y of f dx dy" }],
  },
  sideways: {
    name: "between x = y² − 3 and x = y + 3",
    box: [-3.8, 6.8, -3, 4],
    I: [
      { s0: -3, s1: 1, lo: (x) => -Math.sqrt(x + 3), hi: (x) => Math.sqrt(x + 3), text: "∫ from −3 to 1 ∫ from −√(x+3) to √(x+3) of f dy dx" },
      { s0: 1, s1: 6, lo: (x) => x - 3, hi: (x) => Math.sqrt(x + 3), text: "∫ from 1 to 6 ∫ from x − 3 to √(x+3) of f dy dx" },
    ],
    II: [{ s0: -2, s1: 3, lo: (y) => y * y - 3, hi: (y) => y + 3, text: "∫ from −2 to 3 ∫ from y² − 3 to y + 3 of f dx dy" }],
  },
  log: {
    name: "bounded by y = 0, y = 1, y = x and y = ln x",
    box: [-0.3, 3, -0.3, 1.5],
    I: [
      { s0: 0, s1: 1, lo: () => 0, hi: (x) => x, text: "∫₀¹ ∫ from 0 to x of f dy dx" },
      { s0: 1, s1: Math.E, lo: (x) => Math.log(x), hi: () => 1, text: "∫ from 1 to e ∫ from ln x to 1 of f dy dx" },
    ],
    II: [{ s0: 0, s1: 1, lo: (y) => y, hi: (y) => Math.exp(y), text: "∫₀¹ ∫ from y to e^y of f dx dy" }],
  },
};

const COLOURS = ["var(--link)", "var(--success)"];

function area(pieces: Piece[], upTo: number): number {
  let A = 0;
  for (const p of pieces) {
    const top = Math.min(upTo, p.s1);
    if (top <= p.s0) continue;
    const N = 400;
    const h = (top - p.s0) / N;
    for (let k = 0; k < N; k++) {
      const s = p.s0 + (k + 0.5) * h;
      A += (p.hi(s) - p.lo(s)) * h;
    }
  }
  return A;
}

/** A polygon for the part of a piece with outer variable in [a, b]; in Type II the roles of x and y swap. */
function piecePath(p: Piece, a: number, b: number, dir: Dir, s: Scale): string {
  const N = 80;
  const pts: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const t = a + ((b - a) * k) / N;
    pts.push([t, p.lo(t)]);
  }
  for (let k = N; k >= 0; k--) {
    const t = a + ((b - a) * k) / N;
    pts.push([t, p.hi(t)]);
  }
  return "M" + pts.map(([u, v]) => (dir === "I" ? `${s.x(u)},${s.y(v)}` : `${s.x(v)},${s.y(u)}`)).join("L") + "Z";
}

/** Type I and Type II descriptions of a plane region, swept out slice by slice. */
export function RegionSlicer() {
  const [key, setKey] = useState<Key>("cube");
  const [dir, setDir] = useState<Dir>("I");
  const [k, setK] = useState(20);
  const R = REGIONS[key];
  const pieces = R[dir];
  const s0 = pieces[0].s0;
  const s1 = pieces[pieces.length - 1].s1;
  const pos = s0 + ((s1 - s0) * k) / 40;
  const cur = pieces.find((p) => pos >= p.s0 && pos <= p.s1) ?? pieces[pieces.length - 1];
  const lo = cur.lo(pos);
  const hi = cur.hi(pos);
  const [x0, x1, y0, y1] = R.box;
  const total = area(pieces, s1);
  const swept = area(pieces, pos);
  const outer = dir === "I" ? "x" : "y";
  const inner = dir === "I" ? "y" : "x";
  return (
    <Viz label="Describing a region as Type I or Type II">
      <Controls>
        <Choice label="region" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(REGIONS) as Key[]).map((q) => ({ value: q, label: REGIONS[q].name }))} />
        <Choice label="slices" value={dir} onChange={(v) => setDir(v as Dir)} options={[{ value: "I", label: "vertical (Type I, dy dx)" }, { value: "II", label: "horizontal (Type II, dx dy)" }]} />
        <Stepper label={outer} value={k} min={0} max={40} step={1} onChange={setK} format={(j) => fmt(s0 + ((s1 - s0) * j) / 40, 3)} />
      </Controls>
      <p className="mono-line">
        at {outer} = {fmt(pos)}, {inner} runs from {fmt(lo)} to {fmt(hi)}; area swept = {fmt(swept, 4)} of <span className="hot">{fmt(total, 4)}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={360} height={360} label={`The region ${R.name}, sliced ${dir === "I" ? "vertically" : "horizontally"}.`}>
        {(s) => (
          <>
            {pieces.map((p, i) => (
              <path key={`a${i}`} d={piecePath(p, p.s0, p.s1, dir, s)} fill={COLOURS[i]} fillOpacity={0.08} stroke={COLOURS[i]} strokeWidth={1.5} />
            ))}
            {pieces.map((p, i) =>
              pos > p.s0 ? <path key={`b${i}`} d={piecePath(p, p.s0, Math.min(pos, p.s1), dir, s)} fill={COLOURS[i]} fillOpacity={0.3} stroke="none" /> : null,
            )}
            {dir === "I" ? (
              <line x1={s.x(pos)} x2={s.x(pos)} y1={s.y(lo)} y2={s.y(hi)} stroke="var(--error)" strokeWidth={3.5} />
            ) : (
              <line x1={s.x(lo)} x2={s.x(hi)} y1={s.y(pos)} y2={s.y(pos)} stroke="var(--error)" strokeWidth={3.5} />
            )}
          </>
        )}
      </Plot>
      <div className="mono-line">
        {pieces.map((p, i) => (
          <div key={i}>{(pieces.length > 1 ? `piece ${i + 1}: ` : "") + p.text}</div>
        ))}
      </div>
      <Readout>{`The red segment is one slice: the outer variable is fixed, and the inner variable runs between the two boundary curves, which become the limits of the inner integral. Sliding the outer variable sweeps the slice across the region, shading what has been covered; its range gives the limits of the outer integral. Some regions need one description in one direction but must be cut into pieces (shown in two colours) in the other, because the curve at the top or bottom of the slice changes partway across. The total area is the same either way.`}</Readout>
    </Viz>
  );
}
