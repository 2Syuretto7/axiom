"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { mod } from "./gfp";

/** The permutation k ↦ ak + b of the roots numbered by ℤ/p, drawn on a circle. */
export function AffineGroup() {
  const [ps, setPs] = useState<"5" | "7" | "11">("5");
  const p = Number(ps);
  const [a0, setA] = useState(2);
  const [b0, setB] = useState(1);
  const a = Math.min(a0, p - 1);
  const b = Math.min(b0, p - 1);
  const f = (k: number) => mod(a * k + b, p);
  const pt = (k: number, r = 105) => [150 + r * Math.sin((2 * Math.PI * k) / p), 140 - r * Math.cos((2 * Math.PI * k) / p)];
  const cycles: number[][] = [];
  const seen = new Set<number>();
  for (let k = 0; k < p; k++) {
    if (seen.has(k)) continue;
    const c = [];
    for (let j = k; !seen.has(j); j = f(j)) {
      seen.add(j);
      c.push(j);
    }
    cycles.push(c);
  }
  const fixed = cycles.filter((c) => c.length === 1).length;
  const palette = ["var(--link)", "var(--error)", "var(--success)", "currentColor", "var(--link)"];
  return (
    <Viz label="affine permutations of the roots">
      <Controls>
        <Choice label="p" value={ps} options={(["5", "7", "11"] as const).map((v) => ({ value: v, label: `p = ${v}` }))} onChange={setPs} />
        <Stepper label="a" value={a} min={1} max={p - 1} onChange={setA} />
        <Stepper label="b" value={b} min={0} max={p - 1} onChange={setB} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <svg viewBox="0 0 300 280" role="img" aria-label="permutation of the numbered roots" style={{ width: "100%", maxWidth: 360 }}>
          <defs>
            <marker id="aff-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
            </marker>
          </defs>
          {cycles.flatMap((c, i) =>
            c
              .filter(() => c.length > 1)
              .map((k) => {
                const [x1, y1] = pt(k);
                const [x2, y2] = pt(f(k));
                const d = Math.hypot(x2 - x1, y2 - y1);
                const t = 16 / d;
                const nx = (-(y2 - y1) / d) * 9;
                const ny = ((x2 - x1) / d) * 9;
                const n = (v: number) => v.toFixed(2);
                return (
                  <path
                    key={k}
                    d={`M${n(x1 + (x2 - x1) * t)},${n(y1 + (y2 - y1) * t)} Q${n((x1 + x2) / 2 + nx)},${n((y1 + y2) / 2 + ny)} ${n(x2 - (x2 - x1) * t)},${n(y2 - (y2 - y1) * t)}`}
                    fill="none"
                    stroke={palette[i % palette.length]}
                    strokeWidth={1.6}
                    markerEnd="url(#aff-arrow)"
                  />
                );
              }),
          )}
          {Array.from({ length: p }, (_, k) => {
            const [x, y] = pt(k);
            return (
              <g key={k}>
                <circle cx={x.toFixed(2)} cy={y.toFixed(2)} r={12} fill={f(k) === k ? "var(--success)" : "var(--canvas)"} fillOpacity={f(k) === k ? 0.35 : 1} stroke="currentColor" />
                <text x={x.toFixed(2)} y={(y + 4).toFixed(2)} fontSize={12} textAnchor="middle" fill="currentColor">
                  {k}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Readout>
        k ↦ {a === 1 ? "" : a}k{b ? ` + ${b}` : ""} modulo {p}: {cycles.filter((c) => c.length > 1).map((c) => `(${c.join(" ")})`).join("") || "the identity"}.{" "}
        {fixed === p ? "Everything is fixed." : fixed === 1 ? `Exactly one root is fixed, and the others fall into ${cycles.length - 1} cycle${cycles.length === 2 ? "" : "s"} of length ${cycles.find((c) => c.length > 1)!.length}.` : "A translation: no root is fixed."} The group has {p * (p - 1)} elements.
      </Readout>
    </Viz>
  );
}
