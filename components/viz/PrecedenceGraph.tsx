"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, type Edge, type Pt } from "./graphParts";

const CODE = ["a := 0", "b := 1", "c := a + 1", "d := b + a", "e := d + 1", "e := c + d"];
const EDGES: Edge[] = [
  [0, 2],
  [0, 3],
  [1, 3],
  [2, 5],
  [3, 4],
  [3, 5],
  [4, 5],
];
const POS: Pt[] = [
  [70, 40],
  [230, 40],
  [40, 130],
  [180, 130],
  [260, 210],
  [120, 260],
];

/** Rosen 10.1, Example 8: a precedence graph, and how many rounds a program takes on p processors. */
export function PrecedenceGraph() {
  const [p, setP] = useState(2);
  const [round, setRound] = useState(1);
  const done = new Set<number>();
  const rounds: number[][] = [];
  while (done.size < CODE.length) {
    const ready = CODE.map((_, v) => v).filter((v) => !done.has(v) && EDGES.every(([a, b]) => b !== v || done.has(a)));
    const now = ready.slice(0, p);
    rounds.push(now);
    now.forEach((v) => done.add(v));
  }
  const r = Math.min(round, rounds.length);
  const finished = new Set(rounds.slice(0, r - 1).flat());
  const running = new Set(rounds[r - 1]);
  return (
    <Viz label="A precedence graph">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", alignItems: "center" }}>
        <pre className="mono-line" style={{ margin: 0 }}>
          {CODE.map((c, i) => `S${i + 1}: ${c}`).join("\n")}
        </pre>
        <div style={{ flex: "1 1 260px", maxWidth: 320 }}>
          <GraphView pos={POS} labels={CODE.map((_, i) => `S${i + 1}`)} edges={EDGES} directed width={300} height={290} hotVertices={running} markVertices={finished} radius={15} ariaLabel="precedence graph of six statements" />
        </div>
      </div>
      <Controls>
        <Stepper label="processors" value={p} min={1} max={3} onChange={(v) => { setP(v); setRound(1); }} />
        <Stepper label="round" value={r} min={1} max={rounds.length} onChange={setRound} />
      </Controls>
      <Readout>
        {`An arrow from Si to Sj means Sj cannot run before Si. With ${p} processor${p > 1 ? "s" : ""}, running every ready statement it can, the program takes ${rounds.length} rounds: ${rounds
          .map((g, i) => `round ${i + 1}: ${g.map((v) => `S${v + 1}`).join(", ")}`)
          .join("; ")}. Round ${r} runs the filled statements; the shaded ones are already done.`}
      </Readout>
    </Viz>
  );
}
