"use client";

import { useState } from "react";
import { Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

const NAMES = ["a", "b", "c", "d"];
const setName = (m: number) => (m === 0 ? "∅" : `{${NAMES.filter((_, i) => m & (1 << i)).join(", ")}}`);
/** Say which subsets are large; the filter axioms do the rest. */
export function FilterBuilder() {
  const [gen, setGen] = useState<number[]>([7]);
  const core = gen.reduce((a, b) => a & b, 15);
  const all = Array.from({ length: 16 }, (_, i) => i);
  const bits = (m: number) => NAMES.filter((_, i) => m & (1 << i)).length;
  const large = (m: number) => core !== 0 && (m & core) === core;
  const rows = [4, 3, 2, 1, 0].map((k) => all.filter((m) => bits(m) === k));
  const flip = (m: number) => setGen(gen.includes(m) ? gen.filter((g) => g !== m) : [...gen, m]);
  return (
    <Viz label="building a filter">
      <Controls>
        <button type="button" className="choice-option" onClick={() => setGen([])}>begin again</button>
      </Controls>
      <Stage xmin={-3.3} xmax={3.3} ymin={-2.4} ymax={2.4} width={560} label="The sixteen subsets of a four-point set">
        {(s) => rows.flatMap((r, i) => r.map((m, j) => {
          const p = { x: (j - (r.length - 1) / 2) * 1.05, y: 1.9 - 0.95 * i };
          const g = gen.includes(m);
          const lg = large(m);
          const small = core !== 0 && !lg && (15 & ~m & core) === core;
          return (
            <g key={m} role="button" tabIndex={0} aria-pressed={g} aria-label={`${setName(m)} is large`} style={{ cursor: "pointer" }} onClick={() => flip(m)} onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); flip(m); } }}>
              <rect className={lg ? "tone-a" : small ? "tone-c" : ""} x={s.x(p.x) - 42} y={s.y(p.y) - 15} width={84} height={30} rx={7} fill="currentColor" fillOpacity={lg ? 0.3 : small ? 0.12 : 0.03} stroke="currentColor" strokeWidth={g ? 3 : 1} />
              <text x={s.x(p.x)} y={s.y(p.y) + 5} textAnchor="middle" fontSize={13} fill="currentColor">{setName(m)}</text>
            </g>
          );
        }))}
      </Stage>
      <Readout>{core === 0
        ? "Contradiction: the intersection of the sets you called large is empty, but the empty set is never large. Take one of them back."
        : `Blue: large. Red: small, since the complement is large. ${bits(core) === 1 ? `Every set is now decided: this is an ultrafilter, and it consists of all sets that contain ${NAMES[Math.log2(core)]}.` : `Generated filter: all sets that contain ${setName(core)}. White sets are undecided; call one of them, or its complement, large to go on.`}`}</Readout>
    </Viz>
  );
}
