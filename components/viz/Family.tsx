"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Iv = { lo: number; hi: number; loOpen: boolean; hiOpen: boolean };
type Member = { kind: "iv"; parts: Iv[] } | { kind: "pts"; pts: number[] };

type Fam = {
  label: string;
  member: (n: number) => Member;
  name: (n: number) => string;
  min: number;
  max: number;
  ticks: number[];
  most: number;
  all: string;
};

const iv = (lo: number, hi: number, loOpen: boolean, hiOpen: boolean): Member => ({
  kind: "iv",
  parts: [{ lo, hi, loOpen, hiOpen }],
});
const frac = (n: number) => (n === 1 ? "1" : `1/${n}`);

const FAMS: Record<string, Fam> = {
  shift: {
    label: "{i, …, i + 3}",
    member: (i) => ({ kind: "pts", pts: [i, i + 1, i + 2, i + 3] }),
    name: (i) => `A${sub(i)} = {${i}, ${i + 1}, ${i + 2}, ${i + 3}}`,
    min: 0,
    max: 10,
    ticks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    most: 6,
    all: "With I = {1, 2, 3} this is the lesson's worked example: the union is {1, …, 6} and the intersection {3, 4}. Once i reaches 5, A₁ and A₅ share nothing, so the intersection is ∅.",
  },
  shrink: {
    label: "(−1/n, 1/n)",
    member: (n) => iv(-1 / n, 1 / n, true, true),
    name: (n) => `A${sub(n)} = (−${frac(n)}, ${frac(n)})`,
    min: -1.2,
    max: 1.2,
    ticks: [-1, -0.5, 0, 0.5, 1],
    most: 8,
    all: "Over all n = 1, 2, 3, …: the union is (−1, 1), and the intersection is {0}. Every x ≠ 0 drops out once 1/n < |x|, but 0 is in every one of them.",
  },
  empty: {
    label: "(0, 1/n)",
    member: (n) => iv(0, 1 / n, true, true),
    name: (n) => `A${sub(n)} = (0, ${frac(n)})`,
    min: -0.2,
    max: 1.2,
    ticks: [0, 0.5, 1],
    most: 8,
    all: "Every finite intersection is (0, 1/n) for the last n, never empty. Yet over all n the intersection is ∅: each x > 0 drops out once 1/n ≤ x, and 0 was never in.",
  },
  grow: {
    label: "[1/n, 1]",
    member: (n) => iv(1 / n, 1, false, false),
    name: (n) => `A${sub(n)} = [${frac(n)}, 1]`,
    min: -0.2,
    max: 1.2,
    ticks: [0, 0.5, 1],
    most: 8,
    all: "Over all n: the intersection is {1}, and the union is (0, 1]. Each x in (0, 1] gets in once 1/n ≤ x, but 0 never does, so the union is not closed at 0.",
  },
  wide: {
    label: "[−n, n]",
    member: (n) => iv(-n, n, false, false),
    name: (n) => `A${sub(n)} = [−${n}, ${n}]`,
    min: -8,
    max: 8,
    ticks: [-8, -4, 0, 4, 8],
    most: 7,
    all: "Over all n = 1, 2, 3, …: the intersection is [−1, 1], the first member, and the union is all of ℝ, since every real x lies in [−n, n] once n ≥ |x|.",
  },
};

function sub(n: number) {
  return String(n)
    .split("")
    .map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)])
    .join("");
}

// ---- set operations on members ----
function meet(a: Member, b: Member): Member {
  if (a.kind === "pts" && b.kind === "pts") return { kind: "pts", pts: a.pts.filter((x) => b.pts.includes(x)) };
  if (a.kind === "iv" && b.kind === "iv") {
    const out: Iv[] = [];
    for (const p of a.parts)
      for (const q of b.parts) {
        const lo = Math.max(p.lo, q.lo);
        const hi = Math.min(p.hi, q.hi);
        const loOpen = p.lo === q.lo ? p.loOpen || q.loOpen : p.lo > q.lo ? p.loOpen : q.loOpen;
        const hiOpen = p.hi === q.hi ? p.hiOpen || q.hiOpen : p.hi < q.hi ? p.hiOpen : q.hiOpen;
        if (lo < hi || (lo === hi && !loOpen && !hiOpen)) out.push({ lo, hi, loOpen, hiOpen });
      }
    return { kind: "iv", parts: out };
  }
  return a;
}

function join(a: Member, b: Member): Member {
  if (a.kind === "pts" && b.kind === "pts")
    return { kind: "pts", pts: [...new Set([...a.pts, ...b.pts])].sort((x, y) => x - y) };
  if (a.kind === "iv" && b.kind === "iv") {
    const all = [...a.parts, ...b.parts].sort((p, q) => p.lo - q.lo || Number(p.loOpen) - Number(q.loOpen));
    const out: Iv[] = [];
    for (const p of all) {
      const last = out[out.length - 1];
      if (last && (p.lo < last.hi || (p.lo === last.hi && !(p.loOpen && last.hiOpen)))) {
        if (p.hi > last.hi) {
          last.hi = p.hi;
          last.hiOpen = p.hiOpen;
        } else if (p.hi === last.hi && !p.hiOpen) last.hiOpen = false;
      } else out.push({ ...p });
    }
    return { kind: "iv", parts: out };
  }
  return a;
}

const num = (x: number) => {
  if (Number.isInteger(x)) return x < 0 ? `−${-x}` : String(x);
  for (let d = 2; d <= 12; d++) {
    const n = Math.round(x * d);
    if (Math.abs(x * d - n) < 1e-9) return `${n < 0 ? "−" : ""}${Math.abs(n)}/${d}`;
  }
  return String(Math.round(x * 1000) / 1000);
};

function showMember(m: Member): string {
  if (m.kind === "pts") return m.pts.length ? `{${m.pts.join(", ")}}` : "∅";
  if (!m.parts.length) return "∅";
  return m.parts
    .map((p) =>
      p.lo === p.hi ? `{${num(p.lo)}}` : `${p.loOpen ? "(" : "["}${num(p.lo)}, ${num(p.hi)}${p.hiOpen ? ")" : "]"}`,
    )
    .join(" ∪ ");
}

const W = 340;
const ROW = 18;

function Bar({ m, y, fam, cls }: { m: Member; y: number; fam: Fam; cls: string }) {
  const X = (v: number) => 20 + ((v - fam.min) / (fam.max - fam.min)) * (W - 40);
  if (m.kind === "pts")
    return (
      <g className={cls}>
        {m.pts.map((p) => (
          <circle key={p} cx={X(p)} cy={y} r={4.5} />
        ))}
      </g>
    );
  return (
    <g className={cls}>
      {m.parts.map((p, i) => (
        <g key={i}>
          <line x1={X(p.lo)} x2={X(p.hi)} y1={y} y2={y} strokeWidth={4} />
          <circle cx={X(p.lo)} cy={y} r={4} className={p.loOpen ? "fam-open" : undefined} />
          <circle cx={X(p.hi)} cy={y} r={4} className={p.hiOpen ? "fam-open" : undefined} />
        </g>
      ))}
    </g>
  );
}

/** An indexed family of sets on a number line, with the union and intersection of its first few members. */
export function Family({ start = "shrink" }: { start?: string }) {
  const [key, setKey] = useState(start in FAMS ? start : "shrink");
  const fam = FAMS[key];
  const [n, setN] = useState(3);
  const count = Math.min(n, fam.most);
  const members = Array.from({ length: count }, (_, i) => fam.member(i + 1));
  const U = members.reduce(join);
  const I = members.reduce(meet);
  const X = (v: number) => 20 + ((v - fam.min) / (fam.max - fam.min)) * (W - 40);
  const H = (count + 3) * ROW + 30;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Family"
          value={key}
          onChange={(k) => setKey(k)}
          options={Object.entries(FAMS).map(([k, f]) => ({ value: k, label: f.label }))}
        />
        <Stepper label="members" value={count} min={1} max={fam.most} onChange={setN} />
      </Controls>
      <svg className="fam" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The members of the family, then their union and intersection, on a number line">
        {members.map((m, i) => (
          <Bar key={i} m={m} y={14 + i * ROW} fam={fam} cls="fam-member" />
        ))}
        <Bar m={U} y={14 + (count + 0.5) * ROW} fam={fam} cls="fam-union" />
        <Bar m={I} y={14 + (count + 1.5) * ROW} fam={fam} cls="fam-inter" />
        <line x1={20} x2={W - 20} y1={H - 22} y2={H - 22} className="fam-axis" />
        {fam.ticks.map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={H - 26} y2={H - 18} className="fam-axis" />
            <text x={X(t)} y={H - 5} textAnchor="middle" className="fam-tick">
              {num(t)}
            </text>
          </g>
        ))}
      </svg>
      <ul className="fam-list">
        {members.map((_, i) => (
          <li key={i}>{fam.name(i + 1)}</li>
        ))}
        <li className="fam-union-t">Union so far: {showMember(U)}</li>
        <li className="fam-inter-t">Intersection so far: {showMember(I)}</li>
      </ul>
      <Readout>{fam.all}</Readout>
    </Viz>
  );
}
