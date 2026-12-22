"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Node = { f: string; g: string; order: number; x: number; y: number; normal: boolean; up: number[] };
type Key = "biquadratic" | "cubic" | "quartic" | "seventh";

/** Nodes run from the whole field (trivial group) to the base field (whole group); `up` lists the fields just above. */
const T: Record<Key, { label: string; group: string; nodes: Node[]; note: string }> = {
  biquadratic: {
    label: "ℚ(√2, √3)",
    group: "Klein four-group: σ changes √2, τ changes √3",
    note: "The group is abelian, so every subgroup is normal and every field is Galois over ℚ.",
    nodes: [
      { f: "ℚ(√2, √3)", g: "1", order: 1, x: 0.5, y: 0, normal: true, up: [] },
      { f: "ℚ(√3)", g: "⟨σ⟩", order: 2, x: 0.17, y: 0.5, normal: true, up: [0] },
      { f: "ℚ(√6)", g: "⟨στ⟩", order: 2, x: 0.5, y: 0.5, normal: true, up: [0] },
      { f: "ℚ(√2)", g: "⟨τ⟩", order: 2, x: 0.83, y: 0.5, normal: true, up: [0] },
      { f: "ℚ", g: "G", order: 4, x: 0.5, y: 1, normal: true, up: [1, 2, 3] },
    ],
  },
  cubic: {
    label: "x³ − 2",
    group: "S₃: σ multiplies θ = ∛2 by ω, τ is complex conjugation",
    note: "The three cubic fields are conjugate, as their groups are.",
    nodes: [
      { f: "ℚ(θ, ω)", g: "1", order: 1, x: 0.5, y: 0, normal: true, up: [] },
      { f: "ℚ(θ)", g: "⟨τ⟩", order: 2, x: 0.14, y: 0.38, normal: false, up: [0] },
      { f: "ℚ(ω²θ)", g: "⟨στ⟩", order: 2, x: 0.38, y: 0.38, normal: false, up: [0] },
      { f: "ℚ(ωθ)", g: "⟨σ²τ⟩", order: 2, x: 0.62, y: 0.38, normal: false, up: [0] },
      { f: "ℚ(ω)", g: "⟨σ⟩", order: 3, x: 0.87, y: 0.64, normal: true, up: [0] },
      { f: "ℚ", g: "G", order: 6, x: 0.5, y: 1, normal: true, up: [1, 2, 3, 4] },
    ],
  },
  quartic: {
    label: "x⁴ − 2",
    group: "D₈: ρ multiplies α = ∜2 by i, τ is complex conjugation",
    note: "Four fields of degree 4 are not Galois over ℚ. They form two conjugate pairs.",
    nodes: [
      { f: "ℚ(α, i)", g: "1", order: 1, x: 0.5, y: 0, normal: true, up: [] },
      { f: "ℚ(α)", g: "⟨τ⟩", order: 2, x: 0.08, y: 0.34, normal: false, up: [0] },
      { f: "ℚ(iα)", g: "⟨ρ²τ⟩", order: 2, x: 0.28, y: 0.34, normal: false, up: [0] },
      { f: "ℚ(√2, i)", g: "⟨ρ²⟩", order: 2, x: 0.5, y: 0.34, normal: true, up: [0] },
      { f: "(1+i)α", g: "⟨ρτ⟩", order: 2, x: 0.72, y: 0.34, normal: false, up: [0] },
      { f: "(1−i)α", g: "⟨ρ³τ⟩", order: 2, x: 0.92, y: 0.34, normal: false, up: [0] },
      { f: "ℚ(√2)", g: "⟨ρ², τ⟩", order: 4, x: 0.2, y: 0.68, normal: true, up: [1, 2, 3] },
      { f: "ℚ(i)", g: "⟨ρ⟩", order: 4, x: 0.5, y: 0.68, normal: true, up: [3] },
      { f: "ℚ(√−2)", g: "⟨ρ², ρτ⟩", order: 4, x: 0.8, y: 0.68, normal: true, up: [3, 4, 5] },
      { f: "ℚ", g: "G", order: 8, x: 0.5, y: 1, normal: true, up: [6, 7, 8] },
    ],
  },
  seventh: {
    label: "ℚ(ζ₇)",
    group: "C₆: σ sends ζ to ζ³",
    note: "A cyclic group has one subgroup for each divisor of its order.",
    nodes: [
      { f: "ℚ(ζ)", g: "1", order: 1, x: 0.5, y: 0, normal: true, up: [] },
      { f: "ℚ(ζ + ζ⁻¹)", g: "⟨σ³⟩", order: 2, x: 0.22, y: 0.36, normal: true, up: [0] },
      { f: "ℚ(√−7)", g: "⟨σ²⟩", order: 3, x: 0.78, y: 0.62, normal: true, up: [0] },
      { f: "ℚ", g: "G", order: 6, x: 0.5, y: 1, normal: true, up: [1, 2] },
    ],
  },
};

const W = 360;
const H = 330;

/** Dummit and Foote, Theorem 14.14: fields and subgroups correspond, one diagram being the other upside down. */
export function GaloisLattice({ start = "cubic" }: Record<string, string>) {
  const [k, setK] = useState<Key>((start in T ? start : "cubic") as Key);
  const [sel, setSel] = useState(1);
  const t = T[k];
  const n = t.nodes;
  const G = n[n.length - 1].order;
  const s = n[Math.min(sel, n.length - 1)];
  const at = (v: Node) => [Math.round(34 + v.x * (W - 68)), Math.round(26 + v.y * (H - 52))];
  const above = (i: number): Set<number> => {
    const out = new Set<number>([i]);
    for (const j of n[i].up) above(j).forEach((v) => out.add(v));
    return out;
  };
  const lit = above(n.indexOf(s));
  const side = (kind: "f" | "g") => (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, height: "auto" }} role="group" aria-label={kind === "f" ? "the fields" : "the subgroups, with the trivial group on top"}>
      {n.flatMap((v, i) =>
        v.up.map((j) => {
          const [x1, y1] = at(v);
          const [x2, y2] = at(n[j]);
          const on = lit.has(i);
          const [mx, my] = [Math.round(x1 + 0.45 * (x2 - x1)), Math.round(y1 + 0.45 * (y2 - y1))];
          return (
            <g key={`${i}-${j}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? "var(--link)" : "currentColor"} strokeOpacity={on ? 1 : 0.35} strokeWidth={on ? 2 : 1.2} />
              <circle cx={mx} cy={my} r={8} fill="var(--canvas)" />
              <text x={mx} y={my + 4} fontSize={11} textAnchor="middle" fill="currentColor">
                {v.order / n[j].order}
              </text>
            </g>
          );
        }),
      )}
      {n.map((v, i) => {
        const [x, y] = at(v);
        const w = Math.max(30, v[kind].length * 7.2 + 8);
        const on = v === s;
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-label={`Select ${v[kind]}`}
            aria-pressed={on}
            style={{ cursor: "pointer" }}
            onClick={() => setSel(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setSel(i);
              }
            }}
          >
            <rect x={x - w / 2} y={y - 13} width={w} height={26} rx={5} fill="var(--canvas)" stroke={on ? "var(--link)" : v.normal ? "var(--success)" : "var(--error)"} strokeWidth={on ? 3 : 1.4} />
            <text x={x} y={y + 5} fontSize={13} textAnchor="middle" fill="currentColor">
              {v[kind]}
            </text>
          </g>
        );
      })}
    </svg>
  );
  return (
    <Viz label="fields and groups, side by side">
      <Controls>
        <Choice<Key>
          label="Extension"
          value={k}
          onChange={(v) => {
            setK(v);
            setSel(1);
          }}
          options={(Object.keys(T) as Key[]).map((value) => ({ value, label: T[value].label }))}
        />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
        <div style={{ flex: "1 1 300px", maxWidth: W }}>{side("f")}</div>
        <div style={{ flex: "1 1 300px", maxWidth: W }}>{side("g")}</div>
      </div>
      <Readout>
        {t.group}. Selected: the field {s.f.startsWith("(") ? `ℚ(${s.f})` : s.f} and the group {s.g}. The group has order {s.order} and index {G / s.order}, so the field has degree {G / s.order} over ℚ and the whole field has degree {s.order} over it.{" "}
        {s.normal ? "The group is normal: this field is Galois over ℚ." : "The group is not normal: this field is not Galois over ℚ."} {t.note} Green frames are normal, red ones are not.
      </Readout>
    </Viz>
  );
}
