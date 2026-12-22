"use client";

import { useState } from "react";
import { Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Q = "2" | "3" | "4";
const SEQS: { label: string; at: (n: number) => string }[] = [
  { label: "(−1)ⁿ", at: (n) => (n % 2 ? "−1" : "1") },
  { label: "remainder of n modulo 3", at: (n) => String(n % 3) },
  { label: "sin(πn/2)", at: (n) => ["0", "1", "0", "−1"][n % 4] },
  { label: "remainder of n modulo 5", at: (n) => String(n % 5) },
  { label: "1/n", at: () => "0" },
];
/** Decide for a point of βN \ N which sets are large, and read off generalised limits. */
export function UltraLimit() {
  const [r, setR] = useState<Record<Q, string>>({ "2": "?", "3": "?", "4": "?" });
  const clash = r["2"] !== "?" && r["4"] !== "?" && Number(r["4"]) % 2 !== Number(r["2"]);
  const ok = (n: number) => (["2", "3", "4"] as Q[]).every((m) => r[m] === "?" || n % Number(m) === Number(r[m]));
  const nums = Array.from({ length: 60 }, (_, i) => i + 1);
  const left = nums.filter(ok);
  const vals = SEQS.map((q) => (q.label === "1/n" ? ["0"] : [...new Set(left.map(q.at))].sort()));
  return (
    <Viz label="limits along a point of βN">
      <Controls>
        {(["2", "3", "4"] as Q[]).map((m) => (
          <Choice key={m} label={`remainder modulo ${m}`} options={["?", ...Array.from({ length: Number(m) }, (_, i) => String(i))].map((v) => ({ value: v, label: v === "?" ? `mod ${m}: open` : v }))} value={r[m]} onChange={(v) => setR({ ...r, [m]: v })} />
        ))}
      </Controls>
      <Stage xmin={0} xmax={20} ymin={-3.6} ymax={0.3} width={620} label="The numbers from 1 to 60; the large set is highlighted">
        {(s) => nums.map((n) => {
          const p = { x: 0.5 + ((n - 1) % 20), y: -0.4 - 1.15 * Math.floor((n - 1) / 20) };
          const o = ok(n);
          return (
            <g key={n} className={o ? "tone-a" : ""}>
              <circle cx={s.x(p.x)} cy={s.y(p.y)} r={12} fill="currentColor" fillOpacity={o ? 0.3 : 0.03} />
              <text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={11} fill="currentColor" opacity={o ? 1 : 0.4}>{n}</text>
            </g>
          );
        })}
      </Stage>
      <Readout>{clash
        ? "Contradiction: these sets have no common element, so they cannot both be large."
        : `For exactly one remainder the set of numbers with this remainder belongs to p. You have decided some of these questions; blue is the set that is large. Limits along p: ${SEQS.map((q, i) => `${q.label}: ${vals[i].length === 1 ? vals[i][0] : `one of ${vals[i].join(", ")}`}`).join("; ")}.`}</Readout>
    </Viz>
  );
}
