"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Pos = number[];
const norm = (p: Pos) => p.filter((x) => x > 0).sort((a, b) => b - a);
const key = (p: Pos) => norm(p).join(",");

/** Rosen's nim: take one or more stones from one pile, but never the last stone on the table. */
function moves(p: Pos): Pos[] {
  const out = new Map<string, Pos>();
  const q = norm(p);
  const total = q.reduce((s, x) => s + x, 0);
  q.forEach((x, i) => {
    for (let k = 1; k <= x; k++) {
      if (total - k < 1) continue;
      const r = norm(q.map((y, j) => (j === i ? y - k : y)));
      out.set(key(r), r);
    }
  });
  return [...out.values()];
}

const memo = new Map<string, number>();
/** Minmax value for the player about to move: +1 if they can force a win, -1 if not. */
function value(p: Pos): number {
  const k = key(p);
  const hit = memo.get(k);
  if (hit !== undefined) return hit;
  const ms = moves(p);
  const v = ms.length === 0 ? -1 : Math.max(...ms.map((m) => -value(m)));
  memo.set(k, v);
  return v;
}

const STARTS: Record<string, Pos> = { "2,2,1": [2, 2, 1], "3,2": [3, 2], "3,2,1": [3, 2, 1], "3,3": [3, 3], "5,4": [5, 4] };

/** Rosen 11.2: a game tree, valued by the minmax rule, explored one move at a time. */
export function NimGame() {
  const [start, setStart] = useState("2,2,1");
  const [hist, setHist] = useState<Pos[]>([STARTS["2,2,1"]]);
  const p = hist[hist.length - 1];
  const ms = moves(p);
  const mover = hist.length % 2 === 1 ? "First player" : "Second player";
  return (
    <Viz label="Nim and the minmax rule">
      <Controls>
        <Choice
          label="start"
          options={Object.keys(STARTS).map((s) => ({ value: s, label: `piles ${s}` }))}
          value={start}
          onChange={(v) => {
            setStart(v);
            setHist([STARTS[v]]);
          }}
        />
        <button className="viz-button" onClick={() => setHist(hist.length > 1 ? hist.slice(0, -1) : hist)} disabled={hist.length === 1}>
          take back
        </button>
      </Controls>
      <p className="mono-line">{`Play so far: ${hist.map((h) => `(${norm(h).join(", ")})`).join(" → ")}`}</p>
      <div>
        {ms.map((m) => (
          <button key={key(m)} className="viz-button" onClick={() => setHist([...hist, m])}>
            {`(${m.join(", ")}): ${value(m) < 0 ? "winning move" : "losing move"}`}
          </button>
        ))}
      </div>
      <Readout>
        {ms.length === 0
          ? `${mover} has no legal move and loses.`
          : `${mover} to move from (${norm(p).join(", ")}). Value of this position for the player to move: ${value(p) > 0 ? "+1, a forced win: make a winning move." : "-1: every move leads to a position from which the opponent can force a win."}`}
      </Readout>
    </Viz>
  );
}
