"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Frame = { rows: number[]; note: string; solved: boolean };

/** Place queens column by column, trying rows from the top; back up when a column has no safe square. */
function search(n: number): Frame[] {
  const frames: Frame[] = [{ rows: [], note: "empty board", solved: false }];
  let solved = false;
  const safe = (rows: number[], r: number) => rows.every((q, c) => q !== r && Math.abs(q - r) !== rows.length - c);
  const go = (rows: number[]): void => {
    if (solved) return;
    if (rows.length === n) {
      solved = true;
      frames.push({ rows, note: `all ${n} queens placed`, solved: true });
      return;
    }
    let placed = false;
    for (let r = 0; r < n && !solved; r++) {
      if (!safe(rows, r)) continue;
      placed = true;
      frames.push({ rows: [...rows, r], note: `column ${rows.length + 1}: row ${r + 1} is safe`, solved: false });
      go([...rows, r]);
      if (!solved) frames.push({ rows, note: `dead end: remove the queen from column ${rows.length + 1}, row ${r + 1}`, solved: false });
    }
    if (!placed && !solved) frames.push({ rows, note: `column ${rows.length + 1} has no safe square: back up`, solved: false });
  };
  go([]);
  if (!solved) frames.push({ rows: [], note: `every possibility tried: there is no solution for n = ${n}`, solved: false });
  return frames;
}

/** Rosen 11.4: backtracking on the n-queens problem; the search is a depth-first search of a tree of partial placements. */
export function QueensBacktrack() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(0);
  const frames = useMemo(() => search(n), [n]);
  const last = frames.length - 1;
  const f = frames[Math.min(k, last)];
  const cell = 240 / n;
  return (
    <Viz label="The n-queens problem by backtracking">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={3}
          max={8}
          onChange={(v) => {
            setN(v);
            setK(0);
          }}
        />
        <Stepper label="step" value={Math.min(k, last)} min={0} max={last} onChange={setK} />
        <button className="viz-button" onClick={() => setK(last)}>
          to the end
        </button>
      </Controls>
      <svg viewBox="0 0 240 240" style={{ width: "100%", maxWidth: 300, display: "block", margin: "0 auto" }} role="img" aria-label={`${n} by ${n} board`}>
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n);
          const c = i % n;
          return <rect key={i} x={c * cell} y={r * cell} width={cell} height={cell} fill={(r + c) % 2 ? "currentColor" : "var(--canvas)"} fillOpacity={(r + c) % 2 ? 0.15 : 1} stroke="currentColor" strokeOpacity={0.3} />;
        })}
        {f.rows.map((r, c) => (
          <circle key={c} cx={c * cell + cell / 2} cy={r * cell + cell / 2} r={cell * 0.32} fill={f.solved ? "var(--link)" : "currentColor"} />
        ))}
      </svg>
      <Readout>{`Step ${Math.min(k, last)} of ${last}: ${f.note}. Queens by column, as rows: ${f.rows.map((r) => r + 1).join(", ") || "none"}.`}</Readout>
    </Viz>
  );
}
