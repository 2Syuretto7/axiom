"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

/** A subset of the line: the points 0, …, 5 and the seven intervals between them, each empty, full, or only rationals or irrationals. */
type Part = "0" | "1" | "q" | "i";
type Subset = { p: boolean[]; v: Part[] };
const STARTS: Record<string, { label: string; s: Subset }> = {
  all: { label: "the famous set", s: { p: [false, false, false, true, false, false], v: ["0", "1", "1", "0", "0", "q", "0"] } },
  gap: { label: "(0, 1) ∪ (1, 2)", s: { p: [false, false, false, false, false, false], v: ["0", "1", "1", "0", "0", "0", "0"] } },
  half: { label: "[0, 1)", s: { p: [true, false, false, false, false, false], v: ["0", "1", "0", "0", "0", "0", "0"] } },
  dust: { label: "rationals in (0, 5)", s: { p: [false, true, true, true, true, false], v: ["0", "q", "q", "q", "q", "q", "0"] } },
};
const closure = (s: Subset): Subset => ({ v: s.v.map((x) => (x === "0" ? "0" : "1")), p: s.p.map((x, i) => x || s.v[i] !== "0" || s.v[i + 1] !== "0") });
const complement = (s: Subset): Subset => ({ p: s.p.map((x) => !x), v: s.v.map((x) => ({ "0": "1", "1": "0", q: "i", i: "q" })[x] as Part) });
const keyOf = (s: Subset) => s.p.map(Number).join("") + s.v.join("");
/** Closure and complement in turn: the list of different sets stops growing at fourteen. */
export function KuratowskiFourteen() {
  const [start, setStart] = useState("all");
  const [list, setList] = useState<{ s: Subset; word: string }[]>([{ s: STARTS.all.s, word: "E" }]);
  const [at, setAt] = useState(0);
  const now = list[Math.min(at, list.length - 1)];
  const apply = (f: (s: Subset) => Subset, letter: string) => {
    const next = f(now.s);
    const old = list.findIndex((q) => keyOf(q.s) === keyOf(next));
    if (old >= 0) setAt(old);
    else {
      setList([...list, { s: next, word: letter + now.word }]);
      setAt(list.length);
    }
  };
  const X = (t: number) => 34 + (t + 1) * 58;
  const row = (s: Subset, y: number, bold: boolean) => (
    <g>
      <line x1={X(-1)} x2={X(6)} y1={y} y2={y} stroke="currentColor" opacity={0.2} />
      {s.v.map((x, i) => (x === "0" ? null : <line key={i} x1={X(i - 1) + (i ? 4 : 0)} x2={X(i) - (i < 6 ? 4 : 0)} y1={y} y2={y} stroke={bold ? "var(--link)" : "currentColor"} strokeWidth={bold ? 7 : 4} strokeDasharray={x === "1" ? undefined : x === "q" ? "2 3" : "4 2"} opacity={x === "1" ? 1 : 0.65} />))}
      {s.p.map((x, i) => <circle key={i} cx={X(i)} cy={y} r={bold ? 5 : 3.4} fill={x ? (bold ? "var(--link)" : "currentColor") : "var(--canvas)"} stroke={bold ? "var(--link)" : "currentColor"} strokeWidth={1.4} />)}
    </g>
  );
  return (
    <Viz label="how many sets from one?">
      <Controls>
        <Choice label="start" options={Object.keys(STARTS).map((v) => ({ value: v, label: STARTS[v].label }))} value={start} onChange={(v) => { setStart(v); setList([{ s: STARTS[v].s, word: "E" }]); setAt(0); }} />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" onClick={() => apply(closure, "k")}>closure (k)</button>
        <button type="button" className="choice-option" onClick={() => apply(complement, "c")}>complement (c)</button>
      </Controls>
      <svg viewBox={`0 0 500 ${70 + list.length * 18}`} role="img" aria-label="The current set on the number line and the list of all sets found so far" style={{ width: "100%", maxWidth: 560 }}>
        {row(now.s, 20, true)}
        {[0, 1, 2, 3, 4, 5].map((n) => <text key={n} x={X(n)} y={42} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>{n}</text>)}
        {list.map((q, i) => (
          <g key={q.word}>
            {row(q.s, 64 + i * 18, false)}
            <text x={446} y={68 + i * 18} fontSize={11} fill={i === at ? "var(--link)" : "currentColor"} fontWeight={i === at ? 700 : 400}>{q.word}</text>
          </g>
        ))}
      </svg>
      <Readout>Different sets so far: {list.length}. The word {now.word} is read from right to left. {list.length === 14 ? "Fourteen: from now on every closure and every complement leads back to a set of the list." : "Dotted pieces contain only rational or only irrational numbers."}</Readout>
    </Viz>
  );
}
