"use client";

import { useState } from "react";
import { Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const KIN = ["compact", "sequentially compact", "countably compact", "pseudocompact", "Lindelöf", "realcompact", "H-closed"] as const;
const SPOT: [number, number][] = [[0, 2], [-2.95, 0.7], [-0.85, 0.7], [-0.85, -0.8], [1.15, 0.7], [1.15, -0.8], [3.15, 0.7]];
const ARROWS: [number, number][] = [[0, 2], [1, 2], [2, 3], [0, 4], [4, 5], [0, 6]];
const FAMILY: Record<string, { label: string; has: number[]; note: string }> = {
  unit: { label: "[0, 1]", has: [0, 1, 2, 3, 4, 5, 6], note: "A compact metric space has everything." },
  reals: { label: "the line", has: [4, 5], note: "Separable metric spaces are Lindelöf, so realcompact. The identity is unbounded." },
  omega: { label: "S_Ω", has: [1, 2, 3], note: "Every sequence is bounded in it, so it has a convergent subsequence. The cover by all sections has no countable subcover." },
  cube: { label: "{0, 1} to the power [0, 1)", has: [0, 2, 3, 4, 5, 6], note: "Compact by Tychonoff's theorem, but the digit functions have no convergent subsequence." },
  plank: { label: "Tychonoff plank without its corner", has: [3], note: "Every continuous function extends to the compact plank, so it is bounded. But the right edge is an infinite closed discrete set." },
  hc: { label: "Example 1 of this lesson", has: [3, 4, 6], note: "Countable, so Lindelöf. Not regular, so not realcompact. It is pseudocompact, as continuous images of H-closed spaces in the line are H-closed and regular, so compact." },
  naturals: { label: "the natural numbers", has: [4, 5], note: "Countable and discrete. n itself is an unbounded function." },
};
/** Which relatives of compactness does a space have? */
export function CompactRelatives() {
  const [name, setName] = useState("omega");
  const sp = FAMILY[name];
  return (
    <Viz label="the relatives of compactness">
      <Controls>
        <Choice label="space" options={Object.keys(FAMILY).map((v) => ({ value: v, label: FAMILY[v].label }))} value={name} onChange={setName} />
      </Controls>
      <Stage xmin={-3.95} xmax={4.15} ymin={-1.4} ymax={2.5} width={680} label="Diagram of properties with arrows">
        {(s) => (
          <>
            <defs><marker id="kin-tip" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto"><path d="M0 0L8 4L0 8z" fill="currentColor" /></marker></defs>
            {ARROWS.map(([a, b]) => {
              const [p, q] = [SPOT[a], SPOT[b]];
              const same = Math.abs(p[1] - q[1]) < 0.1;
              const A = same ? { x: s.x(p[0]) + 78 * Math.sign(q[0] - p[0]), y: s.y(p[1]) } : { x: s.x(p[0]) + (q[0] - p[0]) * 12, y: s.y(p[1]) + 18 };
              const B = same ? { x: s.x(q[0]) - 78 * Math.sign(q[0] - p[0]), y: s.y(q[1]) } : { x: s.x(q[0]), y: s.y(q[1]) - 20 };
              return <line key={`${a}${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="currentColor" strokeWidth={1.4} markerEnd="url(#kin-tip)" opacity={sp.has.includes(a) ? 1 : 0.35} />;
            })}
            {KIN.map((k, i) => {
              const on = sp.has.includes(i);
              return (
                <g key={k} className={on ? "tone-a" : ""}>
                  <rect x={s.x(SPOT[i][0]) - 76} y={s.y(SPOT[i][1]) - 17} width={152} height={34} rx={8} fill="currentColor" fillOpacity={on ? 0.25 : 0.03} stroke="currentColor" strokeWidth={on ? 2 : 0.8} />
                  <text x={s.x(SPOT[i][0])} y={s.y(SPOT[i][1]) + 5} textAnchor="middle" fontSize={13} fill="currentColor" opacity={on ? 1 : 0.55}>{k}</text>
                </g>
              );
            })}
          </>
        )}
      </Stage>
      <Readout>{`${sp.label}: ${sp.has.map((i) => KIN[i]).join(", ")}. ${sp.note} (The arrow from compact to realcompact and H-closed holds for Hausdorff spaces, that from Lindelöf to realcompact for T₃ spaces.)`}</Readout>
    </Viz>
  );
}
