"use client";

import { useState } from "react";
import { Stage, Trace } from "./geo";
import { arcs, KNOTS } from "./knots";
import { Choice, Controls, Readout, Viz } from "./parts";

const TONE = ["tone-a", "tone-b", "tone-c"];
const SHAPES = ["trefoil", "eight", "five", "square", "granny", "stevedore"];
const PERM = ["(1 2)", "(2 3)", "(1 3)"];
/** Colour the arcs of a diagram: at each crossing all equal or all different. */
export function KnotColours() {
  const [kind, setKind] = useState("trefoil");
  const [col, setCol] = useState<number[]>(Array.from({ length: 9 }, () => 0));
  const { lines, meets } = arcs(KNOTS[kind].pts, 0.16);
  const right = (m: { from: number; to: number; over: number }) => (2 * col[m.over] - col[m.from] - col[m.to]) % 3 === 0;
  const bad = meets.filter((m) => !right(m)).length;
  const many = new Set(lines.map((_, i) => col[i])).size;
  const next = (i: number) => setCol(col.map((c, k) => (k === i ? (c + 1) % 3 : c)));
  return (
    <Viz label="three colours">
      <Controls>
        <Choice label="knot" options={SHAPES.map((v) => ({ value: v, label: KNOTS[v].label }))} value={kind} onChange={(v) => { setKind(v); setCol(col.map(() => 0)); }} />
        <button type="button" className="viz-button" onClick={() => setCol(col.map(() => 0))}>One colour</button>
      </Controls>
      <Stage xmin={-3.7} xmax={3.7} ymin={-3.5} ymax={3.5} width={480} label="A knot diagram; click an arc to change its colour">
        {(s) => (
          <>
            {lines.map((l, i) => (
              <g key={i} role="button" tabIndex={0} aria-label={`arc ${i + 1}, colour ${col[i] + 1}`} style={{ cursor: "pointer" }} onClick={() => next(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); next(i); } }}>
                <polyline points={l.map((p) => `${s.x(p.x)},${s.y(p.y)}`).join(" ")} fill="none" stroke="transparent" strokeWidth={24} pointerEvents="stroke" />
                <Trace pts={l} s={s} cls={TONE[col[i]]} width={7} />
              </g>
            ))}
            {meets.map((m, i) => <circle key={i} cx={s.x(m.p.x)} cy={s.y(m.p.y)} r={17} fill="none" stroke="currentColor" strokeWidth={right(m) ? 0.8 : 3.5} strokeDasharray={right(m) ? "3 4" : undefined} pointerEvents="none" />)}
          </>
        )}
      </Stage>
      <Readout>{`${lines.length} arcs. ${bad ? `${bad} ${bad === 1 ? "crossing is" : "crossings are"} wrong (heavy ring): two arcs of one colour and one of another.` : many === 1 ? "All crossings are right, but only one colour is used: this shows nothing. Click on the arcs." : `All crossings are right with ${many} colours. The colours stand for ${PERM.join(", ")}: the knot group is mapped onto S₃. This knot is not trivial.`}`}</Readout>
    </Viz>
  );
}
