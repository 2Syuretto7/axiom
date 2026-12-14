"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

/**
 * Hunting for a counterexample: check a conjecture "f(n) is prime for every n" one n at a time.
 * Each value is factored by trial division, so a composite value shows its factors.
 */

type Conj = { label: string; text: string; start: number; last: number; f: (n: number) => number; show: (n: number) => string };

const CONJ: Record<string, Conj> = {
  hammack: { label: "n² − n + 11", text: "For every n ∈ ℤ, n² − n + 11 is prime. (Checked here from n = −3 upward, as in the table.)", start: -3, last: 40, f: (n) => n * n - n + 11, show: (n) => `${n}² − ${n} + 11` },
  euler: { label: "n² + n + 41", text: "For every integer n ≥ 0, n² + n + 41 is prime.", start: 0, last: 60, f: (n) => n * n + n + 41, show: (n) => `${n}² + ${n} + 41` },
  fermat: { label: "2^(2^n) + 1", text: "For every integer n ≥ 0, 2^(2^n) + 1 is prime (Fermat believed this).", start: 0, last: 5, f: (n) => 2 ** (2 ** n) + 1, show: (n) => `2^${2 ** n} + 1` },
};

function factor(m: number): number[] {
  const out: number[] = [];
  let r = m;
  for (let d = 2; d * d <= r; d++) {
    while (r % d === 0) {
      out.push(d);
      r /= d;
    }
  }
  if (r > 1) out.push(r);
  return out;
}

export function CounterHunt() {
  const [which, setWhich] = useState("hammack");
  const [upTo, setUpTo] = useState(0);
  const c = CONJ[which];
  const rows: { n: number; v: number; fs: number[] }[] = [];
  for (let n = c.start; n <= upTo; n++) {
    const v = c.f(n);
    const fs = factor(v);
    rows.push({ n, v, fs });
    if (fs.length > 1) break;
  }
  const bad = rows.find((r) => r.fs.length > 1);
  const shown = rows.slice(-8);
  const fmt = (v: number) => v.toLocaleString("en-IN");
  return (
    <Viz label="Hunt for a counterexample">
      <Controls>
        <Choice
          label="Conjecture"
          options={Object.entries(CONJ).map(([k, v]) => ({ value: k, label: v.label }))}
          value={which}
          onChange={(v) => {
            setWhich(v);
            setUpTo(CONJ[v].start);
          }}
        />
      </Controls>
      <p style={{ textAlign: "center", margin: "0.5rem 0" }}>
        <em>Conjecture.</em> {c.text}
      </p>
      <div style={{ overflowX: "auto" }}>
        <table className="pr-table" style={{ margin: "0 auto" }}>
          <thead>
            <tr>
              <th>n</th>
              <th>value</th>
              <th>prime?</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.n}>
                <td>{r.n}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  {c.show(r.n)} = {fmt(r.v)}
                </td>
                <td className={r.fs.length > 1 ? "pr-hit" : undefined} style={{ whiteSpace: "nowrap" }}>
                  {r.fs.length > 1 ? `no: ${r.fs.map(fmt).join(" · ")}` : "yes"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Controls>
        <button type="button" className="viz-button" disabled={!!bad || upTo >= c.last} onClick={() => setUpTo(upTo + 1)}>
          Check the next n
        </button>
        <button type="button" className="viz-button" disabled={!!bad || upTo >= c.last} onClick={() => setUpTo(Math.min(c.last, upTo + 10))}>
          Check ten more
        </button>
        <button type="button" className="viz-button" onClick={() => setUpTo(c.start)}>
          Start again
        </button>
      </Controls>
      <Readout>
        {bad
          ? `Counterexample: n = ${bad.n} gives ${fmt(bad.v)} = ${bad.fs.map(fmt).join(" · ")}, which is not prime. The ${rows.length - 1} cases before it changed nothing: one counterexample disproves the conjecture.`
          : `${rows.length} case${rows.length === 1 ? "" : "s"} checked, all prime. Evidence, but not a proof: the next n could be the first counterexample.`}
      </Readout>
    </Viz>
  );
}
