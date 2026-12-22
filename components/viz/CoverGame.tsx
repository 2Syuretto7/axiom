"use client";

import { useState } from "react";
import { Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const GAMES = [
  { label: "(0, 1], sets (1/n, 1]", kind: "half", ok: false, gap: "0", note: "The sets come nearer and nearer to 0, which does not belong to the space. Any finite number of them leaves out the points up to the smallest 1/n." },
  { label: "[0, 1], the same with one set round 0", kind: "closed", ok: true, gap: "0", note: "Now 0 has to be covered, by the set [0, 0.12). It covers all but finitely many of the difficulties." },
  { label: "the line, sets (−n, n)", kind: "line", ok: false, gap: "∞", note: "Finitely many of them are together the largest one, and it is bounded." },
] as const;
/** Pick finitely many sets of a cover: when can they cover everything? */
export function CoverGame() {
  const [g, setG] = useState("0");
  const [on, setOn] = useState<number[]>([2, 4]);
  const game = GAMES[Number(g)];
  const ids = [2, 3, 4, 5, 6, 8, 10, 12];
  const zero = on.includes(0);
  const max = Math.max(1, ...on);
  const lo = 1 / max;
  const flip = (n: number) => setOn(on.includes(n) ? on.filter((i) => i !== n) : [...on, n]);
  const picked = on.filter((n) => n > 0);
  const done = game.kind === "closed" && zero && picked.length > 0 && lo < 0.12;
  const X = (u: number) => (game.kind === "line" ? u / 13 : u);
  return (
    <Viz label="finding a finite subcover">
      <Controls>
        <Choice label="space and cover" options={GAMES.map((q, i) => ({ value: String(i), label: q.label }))} value={g} onChange={(v) => { setG(v); setOn([2, 4]); }} />
      </Controls>
      <Controls>
        {(game.kind === "closed" ? [0, ...ids] : ids).map((n) => (
          <button key={n} type="button" className="choice-option" aria-pressed={on.includes(n)} onClick={() => flip(n)}>{n === 0 ? "[0, 0.12)" : `n = ${n}`}</button>
        ))}
      </Controls>
      <Stage xmin={game.kind === "line" ? -1.1 : -0.08} xmax={1.08} ymin={-0.08} ymax={0.55} width={600} label="The chosen sets above the space">
        {(s) => (
          <>
            <Seg a={{ x: game.kind === "line" ? -1.08 : 0, y: 0 }} b={{ x: game.kind === "line" ? 1.08 : 1, y: 0 }} s={s} width={3} />
            {game.kind === "half" && <circle cx={s.x(0)} cy={s.y(0)} r={5} fill="var(--canvas)" stroke="currentColor" strokeWidth={2} />}
            {[...on].sort((a, b) => a - b).map((n, i) => {
              const a = n === 0 ? 0 : game.kind === "line" ? -X(n) : 1 / n;
              const b = n === 0 ? 0.12 : game.kind === "line" ? X(n) : 1;
              return <Seg key={n} a={{ x: a, y: 0.08 + 0.055 * i }} b={{ x: b, y: 0.08 + 0.055 * i }} s={s} cls="tone-a" width={5} />;
            })}
            {!done && game.kind !== "line" && <Seg a={{ x: zero ? 0.12 : 0, y: 0 }} b={{ x: Math.max(zero ? 0.12 : 0, lo), y: 0 }} s={s} cls="tone-c" width={6} />}
            {game.kind === "line" && [-1, 1].map((k) => <Seg key={k} a={{ x: k * (picked.length ? X(max) : 0), y: 0 }} b={{ x: k * 1.08, y: 0 }} s={s} cls="tone-c" width={6} />)}
          </>
        )}
      </Stage>
      <Readout>{done ? `Covered: [0, 0.12) and (1/${max}, 1] already suffice, since 1/${max} < 0.12. ${game.note}` : `The red part is not covered yet. ${game.note}`}</Readout>
    </Viz>
  );
}
