"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { gcd, pow } from "./groups";
import { Act, r1, tap } from "./gparts";

const KIND: Record<string, { n: number; m: number; a: number; name: string }> = {
  d10: { n: 5, m: 2, a: 4, name: "D₁₀" },
  f21: { n: 7, m: 3, a: 2, name: "the non-abelian group of order 21" },
  dic: { n: 3, m: 4, a: 2, name: "Z₃ ⋊ Z₄" },
  hol: { n: 5, m: 4, a: 2, name: "Hol(Z₅), all maps t ↦ ut + b" },
  pro: { n: 7, m: 3, a: 1, name: "Z₇ × Z₃" },
};
const mark = (h: number, k: number) => pow("x", h) + pow("y", k) || "1";

/** Dummit and Foote 5.5: Zₙ ⋊ Zₘ drawn as m rings, each stepped round at its own speed. */
export function TwistWalk() {
  const [key, setKey] = useState("f21");
  const { n, m, a, name } = KIND[key];
  const [at, setAt] = useState<[number, number][]>([[0, 0]]);
  const [h, k] = at[at.length - 1];
  const speed = (j: number) => a ** j % n;
  const spot = (u: number, j: number): [number, number] => {
    const R = 48 + (j * 100) / (m - 1);
    const t = (2 * Math.PI * u) / n - Math.PI / 2;
    return [r1(170 + R * Math.cos(t)), r1(165 + R * Math.sin(t))];
  };
  const go = (letter: "x" | "y") => setAt((p) => {
    const [u, j] = p[p.length - 1];
    return [...p, letter === "x" ? [(u + speed(j)) % n, j] : [u, (j + 1) % m]];
  });
  const line = (p: [number, number], q: [number, number], dx = 9) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    return { x1: r1(p[0] + dx * u[0]), y1: r1(p[1] + dx * u[1]), x2: r1(q[0] - dx * u[0]), y2: r1(q[1] - dx * u[1]) };
  };
  return (
    <Viz label="a semidirect product as rings">
      <Controls>
        <Choice label="Group" value={key} onChange={(v) => {
          setKey(v);
          setAt([[0, 0]]);
        }} options={Object.entries(KIND).map(([value, { n: p, m: q, a: r }]) => ({ value, label: `n = ${p}, m = ${q}, a = ${r}` }))} />
        <Act onClick={() => go("x")}>Multiply by x</Act>
        <Act onClick={() => go("y")}>Multiply by y</Act>
        <Act onClick={() => setAt([[0, 0]])}>Back to 1</Act>
      </Controls>
      <svg viewBox="0 0 340 330" width={340} height={330} role="group" aria-label={`The elements xʰyᵏ in ${m} rings of ${n}`}>
        <defs>
          <marker id="tw-x" viewBox="0 0 8 8" refX={7} refY={4} markerWidth={7} markerHeight={7} orient="auto">
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--link)" />
          </marker>
        </defs>
        {Array.from({ length: n * m }, (_, i) => {
          const [u, j] = [i % n, Math.floor(i / n)];
          return (
            <g key={i}>
              {j < m - 1 && <line {...line(spot(u, j), spot(u, j + 1), 0)} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="3 3" />}
              <line {...line(spot(u, j), spot((u + speed(j)) % n, j))} stroke="var(--link)" strokeOpacity={j === k ? 0.95 : 0.35} strokeWidth={j === k ? 2 : 1.2} markerEnd="url(#tw-x)" />
            </g>
          );
        })}
        {at.slice(-12).map((p, i, all) => i > 0 && <line key={`t${i}`} {...line(spot(...all[i - 1]), spot(...p), 0)} stroke="var(--error)" strokeWidth={4} strokeOpacity={0.15 + (0.6 * i) / all.length} strokeLinecap="round" />)}
        {Array.from({ length: n * m }, (_, i) => {
          const [u, j] = [i % n, Math.floor(i / n)];
          const [x, y] = spot(u, j);
          const here = u === h && j === k;
          return (
            <g key={i} {...tap(mark(u, j), () => setAt([[u, j]]), here)}>
              <circle cx={x} cy={y} r={here ? 9 : 6} fill={here ? "var(--error)" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.4} />
            </g>
          );
        })}
      </svg>
      <Readout>
        You are at {mark(h, k)}. Ring k holds the elements xʰyᵏ, k = 0 being the inside one, and y moves out one ring (dashed, and from the last ring back to the first). Since yx = x{a === 1 ? "" : a === 2 ? "²" : "⁴"}y, multiplying by x on ring k moves round by {a}ᵏ: here {speed(k)} at a time. {a === 1 ? "All rings turn alike, so x and y commute: this is the direct product." : `So y then x lands at ${mark(a % n, 1)}, while x then y lands at ${mark(1, 1)}.`} The group is {name}, of order {n * m}{gcd(a, n) === 1 && a > 1 ? `, and it needs ${a}${m > 1 ? ["", "", "²", "³", "⁴"][m] : ""} ≡ 1 mod ${n} so that the rings close up` : ""}.
      </Readout>
    </Viz>
  );
}
