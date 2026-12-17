"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Tile = { cells: [number, number][]; depth: number };

/** Cover a size × size block at (x0, y0), minus the cell `hole`, by the proof's recursion. */
function tile(x0: number, y0: number, size: number, hole: [number, number], depth: number, out: Tile[]) {
  if (size === 1) return;
  const h = size / 2;
  const quads: [number, number][] = [
    [x0, y0],
    [x0 + h, y0],
    [x0, y0 + h],
    [x0 + h, y0 + h],
  ];
  // The cell of each quadrant that touches the centre.
  const centre: [number, number][] = [
    [x0 + h - 1, y0 + h - 1],
    [x0 + h, y0 + h - 1],
    [x0 + h - 1, y0 + h],
    [x0 + h, y0 + h],
  ];
  const holeQ = quads.findIndex(([qx, qy]) => hole[0] >= qx && hole[0] < qx + h && hole[1] >= qy && hole[1] < qy + h);
  out.push({ cells: centre.filter((_, i) => i !== holeQ), depth });
  quads.forEach(([qx, qy], i) => tile(qx, qy, h, i === holeQ ? hole : centre[i], depth + 1, out));
}

/** L-shaped tiles on a 2ⁿ × 2ⁿ grid with one square removed, placed level by level as in the induction proof. */
export function Tromino() {
  const [n, setN] = useState(3);
  const [hole, setHole] = useState<[number, number]>([5, 1]);
  const [shown, setShown] = useState(3);
  const size = 2 ** n;
  const h: [number, number] = [Math.min(hole[0], size - 1), Math.min(hole[1], size - 1)];
  const tiles: Tile[] = [];
  tile(0, 0, size, h, 0, tiles);
  const depthShown = Math.min(shown, n);
  const visible = tiles.filter((t) => t.depth < depthShown);
  const owner = new Map<string, number>();
  visible.forEach((t, i) => t.cells.forEach(([x, y]) => owner.set(`${x},${y}`, i)));
  const W = 320;
  const c = W / size;
  const hue = (i: number) => (i * 137.508) % 360;
  const changeN = (v: number) => {
    setN(v);
    setShown(v);
  };
  return (
    <Viz>
      <Controls>
        <Stepper label="n" value={n} min={1} max={4} onChange={changeN} />
        <Stepper label="Levels shown" value={depthShown} min={0} max={n} onChange={setShown} />
      </Controls>
      <svg viewBox={`-2 -2 ${W + 4} ${W + 4}`} role="img" aria-label={`A ${size} by ${size} grid with one square removed, tiled by L-shaped tiles`} style={{ width: "100%", maxWidth: W + 4, display: "block", margin: "0 auto" }}>
        {Array.from({ length: size }, (_, y) =>
          Array.from({ length: size }, (_, x) => {
            const isHole = x === h[0] && y === h[1];
            const t = owner.get(`${x},${y}`);
            return (
              <rect
                key={`${x},${y}`}
                x={x * c}
                y={y * c}
                width={c}
                height={c}
                fill={isHole ? "currentColor" : t === undefined ? "var(--canvas)" : `hsl(${hue(t)} 65% 55% / 0.55)`}
                stroke="currentColor"
                strokeOpacity={0.25}
                style={{ cursor: "pointer" }}
                onClick={() => setHole([x, y])}
              >
                <title>{isHole ? "The removed square" : "Tap to remove this square instead"}</title>
              </rect>
            );
          }),
        )}
        {[1, 2, 3].map((k) =>
          2 ** k < size
            ? Array.from({ length: size / 2 ** k - 1 }, (_, i) => (i + 1) * 2 ** k).map((p) => (
                <g key={`${k}-${p}`} stroke="currentColor" strokeOpacity={0.35 + 0.15 * k} strokeWidth={k}>
                  <line x1={p * c} x2={p * c} y1={0} y2={W} />
                  <line y1={p * c} y2={p * c} x1={0} x2={W} />
                </g>
              ))
            : null,
        )}
        <line x1={W / 2} x2={W / 2} y1={0} y2={W} stroke="currentColor" strokeWidth={size > 2 ? 2.5 : 1} />
        <line y1={W / 2} y2={W / 2} x1={0} x2={W} stroke="currentColor" strokeWidth={size > 2 ? 2.5 : 1} />
        <rect x={0} y={0} width={W} height={W} fill="none" stroke="currentColor" strokeWidth={2} />
      </svg>
      <p style={{ textAlign: "left", fontSize: 14, margin: "8px 0" }}>
        Tap any square to remove it instead. Level 1 is the one tile placed at the centre; each further level places one tile at the centre of every smaller subgrid, as the induction step does.
      </p>
      <Readout>
        {depthShown === 0
          ? `A ${size} × ${size} grid with one square removed: ${size * size - 1} squares to cover, which is divisible by 3. Increase the levels shown.`
          : `${visible.length} of the ${tiles.length} tiles placed, after ${depthShown} level${depthShown === 1 ? "" : "s"} of the recursion.${depthShown === n ? ` Done: ${tiles.length} tiles cover all ${size * size - 1} squares, and (4${"⁰¹²³⁴"[n]} − 1)/3 = ${tiles.length}.` : ""}`}
      </Readout>
    </Viz>
  );
}
