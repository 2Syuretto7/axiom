"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

/** An arrow along a vertical seam from (x, y1) to (x, y2). */
function Arrow({ x1, y1, x2, y2, colour }: { x1: number; y1: number; x2: number; y2: number; colour: string }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  return (
    <g stroke={colour} fill={colour} strokeWidth={2}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      <polygon points={`${mx + 8 * ux},${my + 8 * uy} ${mx - 5 * ux - 5 * uy},${my - 5 * uy + 5 * ux} ${mx - 5 * ux + 5 * uy},${my - 5 * uy - 5 * ux}`} />
    </g>
  );
}

/** Apostol, Volume 2, section 12.18: a cylinder or a Möbius band made of two rectangles glued along two seams. Stokes' theorem extends when the boundary directions of the pieces are opposite along every seam; for the Möbius band no choice of directions does this. */
export function GluedStrips() {
  const [surface, setSurface] = useState("cylinder");
  const [d1, setD1] = useState("ccw");
  const [d2, setD2] = useState("ccw");
  const mobius = surface === "mobius";
  const same = d1 === d2;
  // Middle seam: right side of piece 1 against left side of piece 2. Outer seam: left side of piece 1 against right side of piece 2, turned over for the Möbius band.
  const middle = same;
  const outer = mobius ? !same : same;
  const piece = (x: number, dir: string, colour: string) => {
    const [l, r, t, b] = [x + 6, x + 174, 46, 144];
    const c: [number, number][] = [
      [l, b],
      [r, b],
      [r, t],
      [l, t],
    ];
    const path = dir === "ccw" ? c : [...c].reverse();
    return path.map((p, i) => {
      const q = path[(i + 1) % 4];
      return <Arrow key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} colour={colour} />;
    });
  };
  const dirs = [
    { value: "ccw", label: "counterclockwise" },
    { value: "cw", label: "clockwise" },
  ];
  const say = (ok: boolean) => (ok ? "opposite directions, so the two line integrals cancel" : "the same direction, so the line integral is counted twice");
  return (
    <Viz label="Gluing two pieces">
      <Controls>
        <Choice
          label="surface"
          options={[
            { value: "cylinder", label: "cylinder" },
            { value: "mobius", label: "Möbius band" },
          ]}
          value={surface}
          onChange={setSurface}
        />
        <Choice label="direction round piece 1" options={dirs.map((o) => ({ ...o, label: `piece 1 ${o.label}` }))} value={d1} onChange={setD1} />
        <Choice label="direction round piece 2" options={dirs.map((o) => ({ ...o, label: `piece 2 ${o.label}` }))} value={d2} onChange={setD2} />
      </Controls>
      <svg viewBox="0 0 440 190" role="img" aria-label="Two rectangles side by side with arrows round their boundaries. The left and right ends are glued to each other." style={{ width: "100%", maxWidth: 440 }}>
        {piece(40, d1, "var(--link)")}
        {piece(220, d2, "var(--error)")}
        <text x={130} y={100} textAnchor="middle" fontSize={13} fill="currentColor">piece 1</text>
        <text x={310} y={100} textAnchor="middle" fontSize={13} fill="currentColor">piece 2</text>
        {[
          { x: 28, y: 52, t: "A" },
          { x: 28, y: 146, t: "B" },
          { x: 412, y: 52, t: mobius ? "B" : "A" },
          { x: 412, y: 146, t: mobius ? "A" : "B" },
        ].map((p, i) => (
          <text key={i} x={p.x} y={p.y} textAnchor="middle" fontSize={14} fill="currentColor">{p.t}</text>
        ))}
        <text x={220} y={176} textAnchor="middle" fontSize={12} fill="currentColor">{mobius ? "glue the ends A to A and B to B, with a half twist" : "glue the ends A to A and B to B"}</text>
      </svg>
      <Readout>
        {`Middle seam: ${say(middle)}. End seam AB: ${say(outer)}. ${
          middle && outer
            ? "Both seams cancel and Stokes’ theorem holds, with only the free edges as boundary."
            : mobius
              ? "One seam always fails. Reversing a piece mends that seam and spoils the other, so Stokes’ theorem does not extend to the Möbius band."
              : "Both seams fail. Reverse one of the pieces to make them cancel."
        }`}
      </Readout>
    </Viz>
  );
}
