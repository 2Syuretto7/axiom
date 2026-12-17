"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Fn = {
  label: string;
  f: (x: number) => number;
  /** Is x in the domain A? */
  inA: (x: number) => boolean;
  /** Is y in the codomain B? */
  inB: (y: number) => boolean;
  /** Every x in A with f(x) = y. */
  solve: (y: number) => number[];
  A: string;
  B: string;
  /** Where to draw the graph. */
  lo: number;
  hi: number;
  note: string;
};

const ALL = () => true;

const FNS: Record<string, Fn> = {
  lin: {
    label: "(2x + 5)/3",
    f: (x) => (2 * x + 5) / 3,
    inA: ALL,
    inB: ALL,
    solve: (y) => [(3 * y - 5) / 2],
    A: "ℝ",
    B: "ℝ",
    lo: -6,
    hi: 6,
    note: "One-to-one and onto, so the mirror image is the graph of a function: f⁻¹(y) = (3y − 5)/2.",
  },
  cube: {
    label: "x³",
    f: (x) => x * x * x,
    inA: ALL,
    inB: ALL,
    solve: (y) => [Math.cbrt(y)],
    A: "ℝ",
    B: "ℝ",
    lo: -6,
    hi: 6,
    note: "One-to-one and onto, so f⁻¹(y) = ∛y. Its graph is the mirror image of the cube curve.",
  },
  sq: {
    label: "x² on ℝ",
    f: (x) => x * x,
    inA: ALL,
    inB: ALL,
    solve: (y) => (y < 0 ? [] : y === 0 ? [0] : [-Math.sqrt(y), Math.sqrt(y)]),
    A: "ℝ",
    B: "ℝ",
    lo: -6,
    hi: 6,
    note: "Neither one-to-one nor onto. The mirror image is a sideways parabola: some inputs get two outputs, negative ones get none.",
  },
  sqpos: {
    label: "x² on [0, ∞)",
    f: (x) => x * x,
    inA: (x) => x >= 0,
    inB: (y) => y >= 0,
    solve: (y) => (y < 0 ? [] : [Math.sqrt(y)]),
    A: "[0, ∞)",
    B: "[0, ∞)",
    lo: 0,
    hi: 6,
    note: "Cut the domain down to [0, ∞) and the codomain to [0, ∞), and the square becomes a bijection with inverse √y.",
  },
  hump: {
    label: "4x − x² on [2, ∞)",
    f: (x) => 4 * x - x * x,
    inA: (x) => x >= 2,
    inB: (y) => y <= 4,
    solve: (y) => (y > 4 ? [] : [2 + Math.sqrt(4 - y)]),
    A: "[2, ∞)",
    B: "(−∞, 4]",
    lo: 2,
    hi: 8,
    note: "Exercise 16: only the right half of the hump is kept, and the inverse is y ↦ 2 + √(4 − y).",
  },
  exp: {
    label: "2ˣ",
    f: (x) => 2 ** x,
    inA: ALL,
    inB: ALL,
    solve: (y) => (y > 0 ? [Math.log2(y)] : []),
    A: "ℝ",
    B: "ℝ",
    lo: -8,
    hi: 4,
    note: "One-to-one but not onto ℝ: heights 0 and below are never reached. With codomain (0, ∞) instead it would be a bijection, inverse log₂ y.",
  },
};

/** The graph of f, its mirror image in the line y = x, and a horizontal line that counts the solutions of f(x) = y. */
export function InverseGraph({ fn = "lin" }: { fn?: string }) {
  const [key, setKey] = useState(fn in FNS ? fn : "lin");
  const [y, setY] = useState(1);
  const e = FNS[key];
  const inB = e.inB(y);
  const sols = inB ? e.solve(y).filter(e.inA) : [];
  const g = (x: number) => (e.inA(x) ? e.f(x) : NaN);
  const list = sols.map((x) => `x = ${fmt(x)}`).join(" and ");
  const verdict = !inB
    ? `${fmt(y)} is not in the codomain ${e.B}, so nothing is asked of it.`
    : sols.length === 0
      ? `No x in ${e.A} has f(x) = ${fmt(y)}: the line misses the graph, so f is not onto, and the mirror image gives ${fmt(y)} no partner.`
      : sols.length === 1
        ? `Exactly one x has f(x) = ${fmt(y)}, namely ${list}. So f⁻¹ sends ${fmt(y)} to ${fmt(sols[0])}.`
        : `Two inputs have f(x) = ${fmt(y)}: ${list}. So f is not one-to-one, and the mirror image gives ${fmt(y)} two partners.`;
  // Points of the mirror image: (f(x), x) for x in A.
  const pts: string[] = [];
  const N = 600;
  let pen = false;
  for (let i = 0; i <= N; i++) {
    const t = e.lo + ((e.hi - e.lo) * i) / N;
    const v = g(t);
    if (!Number.isFinite(v) || Math.abs(v) > 40) {
      pen = false;
      continue;
    }
    pts.push(`${pen ? "L" : "M"}${v} ${t}`);
    pen = true;
  }
  return (
    <Viz>
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(v) => setKey(v)}
          options={Object.entries(FNS).map(([v, q]) => ({ value: v, label: q.label }))}
        />
        <Stepper label="y" value={y} min={-4} max={4} step={0.25} onChange={setY} format={(n) => fmt(n)} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-5} ymax={5} width={400} height={400} label={`The graph of f(x) = ${e.label}, its reflection in the line y = x, and a horizontal line at height y`}>
        {(s) => {
          const mirror = pts
            .map((p) => {
              const [cmd, rest] = [p[0], p.slice(1)];
              const [a, b] = rest.split(" ").map(Number);
              return `${cmd}${s.x(a).toFixed(2)} ${s.y(b).toFixed(2)}`;
            })
            .join(" ");
          return (
            <>
              <line x1={s.x(-5)} y1={s.y(-5)} x2={s.x(5)} y2={s.y(5)} stroke="currentColor" opacity={0.3} strokeDasharray="2 4" />
              <path d={mirror} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="7 5" />
              <path d={curve(g, e.lo, e.hi, s, 600, 40)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
              <line x1={s.x(-5)} x2={s.x(5)} y1={s.y(y)} y2={s.y(y)} stroke="var(--ink-faint)" strokeDasharray="6 4" strokeWidth={1.5} opacity={inB ? 1 : 0.35} />
              {sols
                .filter((x) => Math.abs(x) <= 5)
                .map((x) => (
                  <g key={x}>
                    <circle cx={s.x(x)} cy={s.y(y)} r={6} fill="var(--canvas)" stroke="var(--link)" strokeWidth={3} />
                    <circle cx={s.x(y)} cy={s.y(x)} r={5} fill="var(--canvas)" stroke="var(--success)" strokeWidth={2.5} />
                  </g>
                ))}
            </>
          );
        }}
      </Plot>
      <p style={{ textAlign: "left", fontSize: 14, margin: "8px 0" }}>
        Solid: the graph of f, from A = {e.A} to B = {e.B}. Dashed: its mirror image in the line y = x, which is the relation f⁻¹.
      </p>
      <Readout>
        {verdict}
        {sols.some((x) => Math.abs(x) > 5) ? " (Part of this lies off the picture.)" : ""} {e.note}
      </Readout>
    </Viz>
  );
}
