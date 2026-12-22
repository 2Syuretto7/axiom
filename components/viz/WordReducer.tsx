"use client";

import { useState } from "react";
import { Dot, Label, Poly, Seg, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Term = { g: "x" | "y"; n: number };
const ORDER = { x: 2, y: 3 };
const show = (w: Term[]) => (w.length ? w.map((t) => (t.g === "y" && t.n === 2 ? "y²" : t.g)).join(" ") : "1 (the empty word)");
const PERM: Record<"x" | "y", number[]> = { x: [1, 0, 2], y: [1, 2, 0] };
/** The permutation of a word; the last letter acts first. */
const image = (w: Term[]) => [0, 1, 2].map((i) => [...w].reverse().reduce((j, t) => { let k = j; for (let m = 0; m < t.n; m++) k = PERM[t.g][k]; return k; }, i));
/** Write words in the free product of Z/2 and Z/3 and see them reduced. */
export function WordReducer() {
  const [w, setW] = useState<Term[]>([{ g: "x", n: 1 }, { g: "y", n: 1 }]);
  const [note, setNote] = useState("The word is reduced.");
  const press = (g: "x" | "y", n: number) => {
    const last = w[w.length - 1];
    if (last?.g === g) {
      const m = (last.n + n) % ORDER[g];
      setW(m ? [...w.slice(0, -1), { g, n: m }] : w.slice(0, -1));
      setNote(m ? "The last two letters come from the same group and were put together." : "The last two letters cancelled each other.");
    } else if (w.length < 13) {
      setW([...w, { g, n }]);
      setNote("The new letter comes from the other group. The word is longer by one.");
    }
  };
  const P = image(w);
  const same = P.every((v, i) => v === i);
  const step = 0.72;
  const x0 = (-(w.length - 1) * step) / 2;
  return (
    <Viz label="reduced words">
      <Controls>
        <button type="button" className="viz-button" onClick={() => press("x", 1)}>x</button>
        <button type="button" className="viz-button" onClick={() => press("y", 1)}>y</button>
        <button type="button" className="viz-button" onClick={() => press("y", 2)}>y²</button>
        <button type="button" className="viz-button" onClick={() => { setW([]); setNote("Start again."); }}>Clear</button>
      </Controls>
      <Stage xmin={-5} xmax={5} ymin={-2.4} ymax={1.3} width={600} label="The reduced word and its image in the symmetric group">
        {(s) => (
          <>
            {w.map((t, i) => { const c = { x: x0 + i * step, y: 0.6 }; return <g key={i}><Poly pts={[{ x: c.x - 0.31, y: 0.25 }, { x: c.x + 0.31, y: 0.25 }, { x: c.x + 0.31, y: 0.95 }, { x: c.x - 0.31, y: 0.95 }]} s={s} cls={t.g === "x" ? "tone-a" : "tone-c"} fill="currentColor" opacity={0.2} width={1.5} /><Label p={{ x: c.x, y: 0.55 }} s={s}>{t.g === "y" && t.n === 2 ? "y²" : t.g}</Label></g>; })}
            {w.length === 0 && <Label p={{ x: 0, y: 0.55 }} s={s}>1</Label>}
            {[0, 1, 2].map((i) => <g key={i}><Seg a={{ x: i - 1, y: -0.75 }} b={{ x: P[i] - 1, y: -1.85 }} s={s} width={2.4} /><Dot p={{ x: i - 1, y: -0.75 }} s={s} /><Dot p={{ x: i - 1, y: -1.85 }} s={s} /><Label p={{ x: i - 1, y: -0.55 }} s={s}>{i + 1}</Label><Label p={{ x: i - 1, y: -2.2 }} s={s}>{i + 1}</Label></g>)}
            <Label p={{ x: -3, y: -1.35 }} s={s}>image in S₃</Label>
          </>
        )}
      </Stage>
      <Readout>{`${show(w)}, length ${w.length}. ${note} ${w.length && same ? "In S₃ this word is 1, but in the free product it is not." : ""}`}</Readout>
    </Viz>
  );
}
