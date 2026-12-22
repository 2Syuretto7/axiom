"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Key = "add6" | "units8" | "mult6" | "sub5" | "right" | "max" | "minus3";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const SYS: Record<Key, { label: string; set: number[]; op: (a: number, b: number) => number; sign: string; what: string }> = {
  add6: { label: "ℤ/6, +", set: range(6), op: (a, b) => (a + b) % 6, sign: "+", what: "addition modulo 6" },
  units8: { label: "(ℤ/8)ˣ, ·", set: [1, 3, 5, 7], op: (a, b) => (a * b) % 8, sign: "·", what: "multiplication of the units modulo 8" },
  mult6: { label: "ℤ/6, ·", set: range(6), op: (a, b) => (a * b) % 6, sign: "·", what: "multiplication modulo 6" },
  sub5: { label: "ℤ/5, −", set: range(5), op: (a, b) => (a - b + 5) % 5, sign: "−", what: "subtraction modulo 5" },
  right: { label: "a ⋆ b = b", set: range(4), op: (_, b) => b, sign: "⋆", what: "the rule a ⋆ b = b" },
  max: { label: "max(a, b)", set: range(5), op: (a, b) => Math.max(a, b), sign: "⋆", what: "the larger of a and b" },
  minus3: { label: "{1, 2, 3}, +", set: [1, 2, 3], op: (a, b) => a + b, sign: "+", what: "ordinary addition on {1, 2, 3}" },
};
const AXIOMS = ["closed", "associative", "identity", "inverses"] as const;
type Axiom = (typeof AXIOMS)[number];

function test(key: Key): Record<Axiom, { ok: boolean; why: string; mark: [number, number][] }> {
  const { set, op, sign } = SYS[key];
  const out = {} as Record<Axiom, { ok: boolean; why: string; mark: [number, number][] }>;
  const leaves = set.flatMap((a) => set.filter((b) => !set.includes(op(a, b))).map((b): [number, number] => [a, b]));
  out.closed = leaves.length
    ? { ok: false, mark: leaves, why: `${leaves[0][0]} ${sign} ${leaves[0][1]} = ${op(...leaves[0])} is not in the set, so this is not a binary operation at all.` }
    : { ok: true, mark: [], why: "Every answer in the table is in the set." };
  const bad = set.flatMap((a) => set.flatMap((b) => set.map((c) => [a, b, c]))).find(([a, b, c]) => op(op(a, b), c) !== op(a, op(b, c)));
  out.associative = bad
    ? { ok: false, mark: [], why: `(${bad[0]} ${sign} ${bad[1]}) ${sign} ${bad[2]} = ${op(op(bad[0], bad[1]), bad[2])} but ${bad[0]} ${sign} (${bad[1]} ${sign} ${bad[2]}) = ${op(bad[0], op(bad[1], bad[2]))}.` }
    : { ok: true, mark: [], why: `All ${set.length ** 3} triples agree. A table does not show this at a glance: it has to be checked, or inherited from something known.` };
  const left = set.filter((e) => set.every((a) => op(e, a) === a));
  const right = set.filter((e) => set.every((a) => op(a, e) === a));
  const e = left.find((x) => right.includes(x));
  out.identity =
    e !== undefined
      ? { ok: true, mark: set.flatMap((a): [number, number][] => [[e, a], [a, e]]), why: `${e} is the identity: its row and its column copy the headings.` }
      : { ok: false, mark: [], why: left.length ? `${left.length === set.length ? "Every element" : left.join(", ")} works on the left, and none works on the right.` : right.length ? `${right.join(", ")} works on the right but not on the left.` : "No row copies the headings." };
  const lonely = e === undefined ? set : set.filter((a) => !set.some((b) => op(a, b) === e && op(b, a) === e));
  out.inverses =
    e === undefined
      ? { ok: false, mark: [], why: "Without an identity, the question of inverses cannot even be asked." }
      : { ok: !lonely.length, mark: set.flatMap((a) => set.filter((b) => op(a, b) === e).map((b): [number, number] => [a, b])), why: lonely.length ? `${lonely.join(", ")} ${lonely.length > 1 ? "have" : "has"} no inverse: ${e} is missing from the row.` : `${e} appears in every row, so every element has an inverse.` };
  return out;
}

/** Dummit and Foote 1.1, Definition 1: test the group axioms one at a time on a small table. */
export function AxiomChecker() {
  const [key, setKey] = useState<Key>("units8");
  const [ax, setAx] = useState<Axiom>("closed");
  const { set, op, sign, what } = SYS[key];
  const res = test(key);
  const hit = (a: number, b: number) => res[ax].mark.some(([x, y]) => x === a && y === b);
  const good = AXIOMS.every((x) => res[x].ok);
  return (
    <Viz label="is it a group?">
      <Controls>
        <Choice label="Set and operation" value={key} onChange={setKey} options={(Object.keys(SYS) as Key[]).map((value) => ({ value, label: SYS[value].label }))} />
      </Controls>
      <table className="gp-table" aria-label={`Table of ${what}`}>
        <tbody>
          <tr>
            <th>{sign}</th>
            {set.map((b) => (
              <th key={b}>{b}</th>
            ))}
          </tr>
          {set.map((a) => (
            <tr key={a}>
              <th>{a}</th>
              {set.map((b) => (
                <td key={b} className={hit(a, b) ? (ax === "closed" ? "gp-bad" : "gp-hit") : undefined}>
                  {op(a, b)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Choice<Axiom> label="Axiom" value={ax} onChange={setAx} options={AXIOMS.map((value) => ({ value, label: `${res[value].ok ? "✓" : "✗"} ${value}` }))} />
      <Readout>
        {res[ax].why} {good ? `All four hold: ${what} makes a group of order ${set.length}.` : `So ${what} does not make a group: it fails ${AXIOMS.filter((x) => !res[x].ok).join(" and ")}.`}
      </Readout>
    </Viz>
  );
}
