"use client";

import { useId, useState } from "react";
import { Readout, Viz } from "./parts";

// Set expressions in A, B, C with ∩ ∪ \ △ and brackets. A region of the diagram is a triple of
// memberships (in A?, in B?, in C?), and an expression is read as a test on that triple.
type Op = "∩" | "∪" | "\\" | "△";
type E = { k: "set"; n: 0 | 1 | 2 | 3 } | { k: "bin"; op: Op; a: E; b: E };
const OPS: Record<string, Op> = { "∩": "∩", "&": "∩", "∪": "∪", "|": "∪", "\\": "\\", "-": "\\", "−": "\\", "△": "△", "^": "△", "+": "△" };

function parse(src: string): { ok: true; e: E } | { ok: false; error: string } {
  const t = [...src].filter((c) => !/\s/.test(c)).map((c) => (c === "[" ? "(" : c === "]" ? ")" : c));
  if (!t.length) return { ok: false, error: "nothing written yet" };
  let i = 0;
  const fail = (m: string): never => {
    throw new Error(m);
  };
  const unary = (): E => {
    const c = t[i];
    if (c === undefined) return fail("it ends where a set is needed");
    if (c === "(") {
      i++;
      const e = expr();
      if (t[i] !== ")") fail("a bracket is never closed");
      i++;
      return e;
    }
    if (c === "A" || c === "B" || c === "C" || c === "U") {
      i++;
      return { k: "set", n: c === "A" ? 0 : c === "B" ? 1 : c === "C" ? 2 : 3 };
    }
    return fail(c in OPS ? `${OPS[c]} must stand between two sets` : `"${c}" is not A, B, C, U or an operation`);
  };
  const expr = (): E => {
    let e = unary();
    let op: Op | null = null;
    while (i < t.length && t[i] in OPS) {
      const o = OPS[t[i]];
      if (op && o !== op) fail(`${op} and ${o} are mixed without brackets`);
      if (op === "\\") fail("a chain of \\ needs brackets");
      op = o;
      i++;
      e = { k: "bin", op: o, a: e, b: unary() };
    }
    return e;
  };
  try {
    const e = expr();
    if (i < t.length) fail("something is left over at the end");
    return { ok: true, e };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

function has(e: E, r: number[]): boolean {
  if (e.k === "set") return e.n === 3 || r[e.n] === 1;
  const a = has(e.a, r);
  const b = has(e.b, r);
  return e.op === "∩" ? a && b : e.op === "∪" ? a || b : e.op === "\\" ? a && !b : a !== b;
}

const REGIONS = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => [(m >> 2) & 1, (m >> 1) & 1, m & 1]);
const CIRCLES = [
  { cx: 96, cy: 82, name: "A" },
  { cx: 164, cy: 82, name: "B" },
  { cx: 130, cy: 140, name: "C" },
];
const R = 56;

function Diagram({ e, label }: { e: E | null; label: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 260 210" role="img" aria-label={label} className="venn">
      <defs>
        {CIRCLES.map((c, j) => (
          <g key={j}>
            <clipPath id={`${id}-in${j}`}>
              <circle cx={c.cx} cy={c.cy} r={R} />
            </clipPath>
            <mask id={`${id}-out${j}`}>
              <rect x={0} y={0} width={260} height={210} fill="white" />
              <circle cx={c.cx} cy={c.cy} r={R} fill="black" />
            </mask>
          </g>
        ))}
      </defs>
      {e
        ? REGIONS.filter((r) => has(e, r)).map((r) => {
            let node = <rect x={4} y={4} width={252} height={202} fill="var(--link)" opacity={0.45} />;
            r.forEach((inside, j) => {
              node = inside ? <g clipPath={`url(#${id}-in${j})`}>{node}</g> : <g mask={`url(#${id}-out${j})`}>{node}</g>;
            });
            return <g key={r.join("")}>{node}</g>;
          })
        : null}
      <rect x={4} y={4} width={252} height={202} fill="none" stroke="currentColor" opacity={0.4} />
      <text x={12} y={22} fontSize={13} fill="currentColor" opacity={0.6}>
        U
      </text>
      {CIRCLES.map((c) => (
        <g key={c.name}>
          <circle cx={c.cx} cy={c.cy} r={R} fill="none" stroke="currentColor" strokeWidth={1.5} />
          <text x={c.name === "A" ? c.cx - 44 : c.name === "B" ? c.cx + 36 : c.cx} y={c.name === "C" ? c.cy + 46 : c.cy - 38} fontSize={15} textAnchor="middle" fill="currentColor">
            {c.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

const KEYS = ["A", "B", "C", "U", "∩", "∪", "\\", "△", "(", ")"];

/** Two set expressions in A, B, C, shaded on Venn diagrams: equal, contained, disjoint? */
export function Venn({ left = "A ∩ (B ∪ C)", right = "(A ∩ B) ∪ (A ∩ C)" }: { left?: string; right?: string }) {
  const [srcs, setSrcs] = useState([left, right]);
  const [focus, setFocus] = useState(0);
  const ps = srcs.map(parse);
  const es = ps.map((p) => (p.ok ? p.e : null));
  let verdict: string;
  const bad = ps.findIndex((p) => !p.ok);
  if (bad >= 0) verdict = `The ${bad ? "right" : "left"} expression is not well formed: ${(ps[bad] as { error: string }).error}.`;
  else {
    const L = REGIONS.filter((r) => has(es[0]!, r)).map((r) => r.join(""));
    const Rr = REGIONS.filter((r) => has(es[1]!, r)).map((r) => r.join(""));
    const lInR = L.every((x) => Rr.includes(x));
    const rInL = Rr.every((x) => L.includes(x));
    const meet = L.some((x) => Rr.includes(x));
    verdict =
      lInR && rInL
        ? "The same regions are shaded: these sets are equal, whatever A, B and C are."
        : lInR
          ? "Every region shaded on the left is shaded on the right: the left set is always a subset of the right one, but they can differ."
          : rInL
            ? "Every region shaded on the right is shaded on the left: the right set is always a subset of the left one, but they can differ."
            : !meet
              ? "No region is shaded in both: these sets are always disjoint."
              : "Neither diagram's shading contains the other's: in general neither set is a subset of the other.";
  }
  const add = (k: string) => setSrcs(srcs.map((s, j) => (j === focus ? s + (/[∩∪\\△]/.test(k) ? ` ${k} ` : k) : s)));
  return (
    <Viz>
      <div className="venn-pair">
        {[0, 1].map((j) => (
          <div key={j} className="venn-side">
            <input
              className="formula-field venn-field"
              value={srcs[j]}
              spellCheck={false}
              aria-label={j ? "Right expression" : "Left expression"}
              onFocus={() => setFocus(j)}
              onChange={(ev) => setSrcs(srcs.map((s, i) => (i === j ? ev.target.value : s)))}
              data-active={focus === j}
            />
            <Diagram e={es[j]} label={`Venn diagram of ${srcs[j]}`} />
          </div>
        ))}
      </div>
      <div className="formula-keys" role="group" aria-label={`Symbols for the ${focus ? "right" : "left"} expression`}>
        {KEYS.map((k) => (
          <button key={k} type="button" className="viz-button formula-key" aria-label={`Add ${k}`} onClick={() => add(k)}>
            {k}
          </button>
        ))}
        <button type="button" className="viz-button formula-key" aria-label="Delete the last symbol" onClick={() => setSrcs(srcs.map((s, j) => (j === focus ? s.trimEnd().slice(0, -1).trimEnd() : s)))}>
          ⌫
        </button>
        <button type="button" className="viz-button" onClick={() => setSrcs(srcs.map((s, j) => (j === focus ? "" : s)))}>
          Clear
        </button>
      </div>
      <p className="viz-hint">The keys write into the box you last touched ({focus ? "the second" : "the first"}). U is the universal set, so U \ A is the complement of A. On a keyboard, &amp; | - ^ also work.</p>
      <Readout>{verdict}</Readout>
    </Viz>
  );
}
