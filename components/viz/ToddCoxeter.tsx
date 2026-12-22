"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { cycleString } from "./groups";
import { enumerate, invert, trace } from "./cosetenum";
import { Act } from "./gparts";

const SETS: Record<string, { label: string; gens: string; rel: string[]; sub: string[]; end: string }> = {
  s3: { label: "x³, y², z², xyz; H = ⟨z⟩", gens: "xyz", rel: ["xxx", "yy", "zz", "xyz"], sub: ["z"], end: "z moves a coset, so |H| = 2 and |G| = 6: this is S₃." },
  a4: { label: "x³, y³, (xy)²; H = ⟨x⟩", gens: "xy", rel: ["xxx", "yyy", "xyxy"], sub: ["x"], end: "x moves a coset, so |H| = 3 and |G| = 12: this is A₄." },
  collapse: { label: "x³, y³, yxyxy; H = ⟨y⟩", gens: "xy", rel: ["xxx", "yyy", "yxyxy"], sub: ["y"], end: "Everything collapsed: H = G, and G is cyclic." },
  s4: { label: "x³, y⁴, (xy)²; H = ⟨x⟩", gens: "xy", rel: ["xxx", "yyyy", "xyxy"], sub: ["x"], end: "x moves a coset, so |H| = 3 and |G| = 24: this is S₄." },
};

/** Artin 7.11: the Todd–Coxeter algorithm, one deduction at a time. */
export function ToddCoxeter() {
  const [key, setKey] = useState("s3");
  const [k, setK] = useState(0);
  const { gens, rel, sub, end } = SETS[key];
  const steps = useMemo(() => enumerate(gens, rel, sub), [gens, rel, sub]);
  const at = steps[Math.min(k, steps.length - 1)];
  const before = k ? steps[k - 1] : null;
  const fresh = (g: string, c: number) => before !== null && before.to[g][c] !== at.to[g][c];
  const row = (w: string, c: number) => {
    // Fill from the left as far as possible, then from the right.
    const cells: (number | undefined)[] = Array(w.length + 1).fill(undefined);
    cells[0] = c;
    for (let i = 1; i <= w.length; i++) {
      const [d, used] = trace(at.to, w.slice(0, i), c);
      if (used === i) cells[i] = d;
    }
    const back = invert(w);
    for (let i = 0; i <= w.length; i++) {
      const [d, used] = trace(at.to, back.slice(0, i), c);
      if (used === i) cells[w.length - i] ??= d;
    }
    return cells;
  };
  const name = at.kind === "done" ? new Map(at.live.map((c, i) => [c, i + 1])) : new Map(at.live.map((c) => [c, c + 1]));
  const perms = [...gens].map((g) => at.live.map((c) => at.live.indexOf(at.to[g][c]!)));
  return (
    <Viz label="Todd–Coxeter, one step at a time">
      <Controls>
        <Choice label="Relators and H" value={key} onChange={(v) => {
          setKey(v);
          setK(0);
        }} options={Object.entries(SETS).map(([value, s]) => ({ value, label: s.label }))} />
        <Act onClick={() => setK((v) => v - 1)} disabled={k === 0}>
          Back
        </Act>
        <Act onClick={() => setK((v) => v + 1)} disabled={k >= steps.length - 1}>
          Next step
        </Act>
        <Act onClick={() => setK(steps.length - 1)} disabled={k >= steps.length - 1}>
          To the end
        </Act>
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table">
          <caption className="gp-label">Where each generator sends each coset</caption>
          <thead>
            <tr>
              <th>coset</th>
              {[...gens].map((g) => (
                <th key={g}>{g}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {at.live.map((c) => (
              <tr key={c}>
                <th>{name.get(c)}</th>
                {[...gens].map((g) => (
                  <td key={g} className={fresh(g, c) && at.kind !== "done" ? "gp-hit" : undefined}>
                    {at.to[g][c] === undefined ? "·" : name.get(at.to[g][c]!)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
        {rel.map((w) => (
          <table key={w} className="gp-table">
            <thead>
              <tr>
                <th></th>
                {[...w].map((l, i) => (
                  <th key={i}>{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {at.live.map((c) => {
                const cells = row(w, c);
                const full = cells.every((x) => x !== undefined);
                return (
                  <tr key={c} style={{ opacity: full ? 0.6 : 1 }}>
                    {cells.map((x, i) => (i ? <td key={i}>{x === undefined ? "·" : name.get(x)}</td> : <th key={i}>{name.get(c)}</th>))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        ))}
      </div>
      <Readout>
        Step {k} of {steps.length - 1}. {at.note} {at.kind === "done" ? `Renumbered, ${[...gens].map((g, i) => `${g} = ${cycleString(perms[i])}`).join(", ")}. ${end}` : ""}
      </Readout>
    </Viz>
  );
}
