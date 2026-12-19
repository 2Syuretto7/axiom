"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Rule = "all" | "no11" | "no00";

/** All bit strings of length n allowed by the rule, grown one bit at a time as a tree. */
function grow(n: number, rule: Rule): string[][] {
  const levels: string[][] = [[""]];
  for (let d = 0; d < n; d++) {
    const next: string[] = [];
    for (const s of levels[d])
      for (const b of ["0", "1"]) {
        const t = s + b;
        if (rule === "no11" && t.endsWith("11")) continue;
        if (rule === "no00" && t.endsWith("00")) continue;
        next.push(t);
      }
    levels.push(next);
  }
  return levels;
}

export function TreeDiagram() {
  const [n, setN] = useState(4);
  const [rule, setRule] = useState<Rule>("no11");
  const levels = grow(n, rule);
  const leaves = levels[n];
  const W = 560;
  const H = 60 + n * 52;
  const pos = new Map<string, { x: number; y: number }>();
  leaves.forEach((s, i) => pos.set(s, { x: leaves.length > 1 ? 16 + (i * (W - 32)) / (leaves.length - 1) : W / 2, y: 20 + n * 52 }));
  for (let d = n - 1; d >= 0; d--) {
    for (const s of levels[d]) {
      const kids = levels[d + 1].filter((t) => t.slice(0, -1) === s).map((t) => pos.get(t)!);
      const x = kids.length ? kids.reduce((a, k) => a + k.x, 0) / kids.length : W / 2;
      pos.set(s, { x, y: 20 + d * 52 });
    }
  }
  const edges: React.ReactNode[] = [];
  const nodes: React.ReactNode[] = [];
  for (let d = 1; d <= n; d++)
    for (const t of levels[d]) {
      const a = pos.get(t.slice(0, -1))!;
      const b = pos.get(t)!;
      edges.push(<line key={`e${t}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" opacity={0.45} />);
      edges.push(
        <text key={`l${t}`} x={(a.x + b.x) / 2 + (t.endsWith("1") ? 6 : -6)} y={(a.y + b.y) / 2} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>
          {t.slice(-1)}
        </text>,
      );
    }
  for (const [s, p] of pos) nodes.push(<circle key={`n${s}`} cx={p.x} cy={p.y} r={4} fill={s.length === n ? "var(--link)" : "currentColor"} />);
  const perLevel = levels.map((l) => l.length);
  return (
    <Viz label="a tree diagram for bit strings">
      <Controls>
        <Stepper label="length n" value={n} min={1} max={6} onChange={setN} />
        <Choice
          label="rule"
          value={rule}
          onChange={setRule}
          options={[
            { value: "all", label: "all strings" },
            { value: "no11", label: "no two consecutive 1s" },
            { value: "no00", label: "no two consecutive 0s" },
          ]}
        />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`tree with ${leaves.length} leaves`} style={{ width: "100%", maxWidth: W }}>
        {edges}
        {nodes}
      </svg>
      {n <= 5 ? <p className="mono-line">{leaves.join("  ")}</p> : null}
      <Readout>
        {`${leaves.length} strings. Level by level the tree has ${perLevel.slice(1).join(", ")} vertices. ` +
          (rule === "all"
            ? "Every vertex has two children, so the product rule gives 2ⁿ."
            : "The number of choices at a step depends on the previous bit, so the product rule does not apply directly; the counts are Fibonacci numbers.")}
      </Readout>
    </Viz>
  );
}
