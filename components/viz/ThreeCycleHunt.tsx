"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type Perm, compose, cycleString, cyclesOf, inverse } from "./groups";
import { Act } from "./gparts";

const N = 7;
const perm = (...cs: number[][]): Perm => {
  const p = Array.from({ length: N }, (_, i) => i);
  cs.forEach((c) => c.forEach((x, i) => (p[x - 1] = c[(i + 1) % c.length] - 1)));
  return p;
};
const START: Record<string, Perm> = {
  "(1 2 3 4 5 6 7)": perm([1, 2, 3, 4, 5, 6, 7]),
  "(1 2 3 4 5)": perm([1, 2, 3, 4, 5]),
  "(1 2 3)(4 5 6)": perm([1, 2, 3], [4, 5, 6]),
  "(1 2 3 4)(5 6)": perm([1, 2, 3, 4], [5, 6]),
  "(1 2)(3 4)": perm([1, 2], [3, 4]),
};
const moved = (p: Perm) => p.filter((x, i) => x !== i).length;

/** Dummit and Foote 4.6, Artin 7.5.4: commutators with a 3-cycle shrink any element of a normal subgroup down to a 3-cycle. */
export function ThreeCycleHunt() {
  const [key, setKey] = useState("(1 2 3 4 5 6 7)");
  const [line, setLine] = useState<{ s: Perm; t: Perm }[]>([]);
  const [t, setT] = useState<number[]>([1, 2, 4]);
  const now = line.length ? line[line.length - 1].s : START[key];
  const tau = t.length === 3 ? perm(t) : null;
  const next = tau && compose(compose(tau, now), compose(inverse(tau), inverse(now)));
  const won = moved(now) === 3 && cyclesOf(now).filter((c) => c.length > 1).length === 1;
  return (
    <Viz label="hunt the 3-cycle">
      <Controls>
        <Choice label="σ in the normal subgroup N of A₇" value={key} onChange={(k) => {
          setKey(k);
          setLine([]);
        }} options={Object.keys(START).map((value) => ({ value, label: value }))} />
      </Controls>
      <div className="gp-row">
        <p className="gp-label">Choose τ = ({t.join(" ")}): tap three numbers in order</p>
        <div className="gp-chips">
          {Array.from({ length: N }, (_, i) => i + 1).map((i) => (
            <button key={i} type="button" className="gp-chip" aria-pressed={t.includes(i)} onClick={() => setT((x) => (x.length === 3 ? [i] : x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))}>
              {i}
            </button>
          ))}
        </div>
      </div>
      <p className="mono-line">
        σ = {cycleString(now)}
        <br />
        {next ? (
          <>
            τστ⁻¹σ⁻¹ = <span className="hot">{cycleString(next)}</span>
          </>
        ) : (
          "τ needs three numbers"
        )}
      </p>
      <Controls>
        <Act onClick={() => next && setLine((l) => [...l, { s: next, t: tau! }])} disabled={!next || moved(next) === 0 || won}>
          Take this as the new σ
        </Act>
        <Act onClick={() => setLine((l) => l.slice(0, -1))} disabled={!line.length}>
          Undo
        </Act>
      </Controls>
      <Readout>
        {won
          ? `A 3-cycle, after ${line.length} ${line.length === 1 ? "commutator" : "commutators"}. It lies in N; all 3-cycles are conjugate in A₇, so N contains them all, and they generate A₇. So N = A₇.`
          : `σ moves ${moved(now)} points. ${next ? (moved(next) === 0 ? "This τ commutes with σ, so the commutator is 1 and says nothing. Choose another." : `The commutator lies in N too, being (τστ⁻¹)σ⁻¹, and it moves ${moved(next)}: it is the product of the two 3-cycles τ and στ⁻¹σ⁻¹.`) : ""} Aim for a 3-cycle.`}
      </Readout>
    </Viz>
  );
}
