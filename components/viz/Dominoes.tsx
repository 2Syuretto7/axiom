"use client";

import { useEffect, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Claim = { label: string; base: number; P: (n: number) => boolean; lhs: (n: number) => string; note: string };

const N = 45;
const isPrime = (k: number) => {
  if (k < 2) return false;
  for (let d = 2; d * d <= k; d++) if (k % d === 0) return false;
  return true;
};
const big = (n: number) => BigInt(n);

const CLAIMS: Record<string, Claim> = {
  geo: {
    label: "2⁰ + ⋯ + 2ⁿ = 2ⁿ⁺¹ − 1",
    base: 0,
    P: (n) => {
      let s = BigInt(0);
      for (let i = 0; i <= n; i++) s += BigInt(2) ** big(i);
      return s === BigInt(2) ** big(n + 1) - BigInt(1);
    },
    lhs: (n) => `2⁰ + ⋯ + 2^${n} = 2^${n + 1} − 1`,
    note: "Example 1. The induction step in the lesson proves P(n) → P(n + 1) for every n, not just the ones shown.",
  },
  div: {
    label: "3 | n³ − n",
    base: 0,
    P: (n) => (n * n * n - n) % 3 === 0,
    lhs: (n) => `${n}³ − ${n} = ${n * n * n - n}`,
    note: "Example 2. Every tile falls, and the proof shows the chain never breaks.",
  },
  pow: {
    label: "2ⁿ > n², from n = 5",
    base: 5,
    P: (n) => BigInt(2) ** big(n) > big(n * n),
    lhs: (n) => `2^${n} vs ${n}²`,
    note: "Example 3. P(2), P(3) and P(4) are false, so the chain must start at 5; from there the step always works.",
  },
  wrong: {
    label: "1·3⁰ + ⋯ + (2n+1)3ⁿ = n·3ⁿ⁺¹",
    base: 0,
    P: (n) => {
      let s = BigInt(0);
      for (let i = 0; i <= n; i++) s += big(2 * i + 1) * BigInt(3) ** big(i);
      return s === big(n) * BigInt(3) ** big(n + 1);
    },
    lhs: (n) => `sum up to (2·${n}+1)3^${n} vs ${n}·3^${n + 1}`,
    note: "Exercise 17(a) of section 6.1: every step P(n) → P(n + 1) is true, yet every P(n) is false. Without a base case nothing falls.",
  },
  euler: {
    label: "n² + n + 41 is prime",
    base: 0,
    P: (n) => isPrime(n * n + n + 41),
    lhs: (n) => `${n}² + ${n} + 41 = ${n * n + n + 41}`,
    note: "True for n = 0 to 39, so forty checks in a row. But 40² + 40 + 41 = 41². Checking examples is not a proof; the step from 39 to 40 fails.",
  },
};

/** A row of dominoes P(0), P(1), …: the base case pushes the first, and each true step P(n) → P(n + 1) passes the fall along. */
export function Dominoes() {
  const [key, setKey] = useState("geo");
  const [fallen, setFallen] = useState(-1);
  const [pushed, setPushed] = useState(false);
  const c = CLAIMS[key];
  const truth = Array.from({ length: N }, (_, n) => c.P(n));
  // stepOk[n]: the implication P(n) → P(n + 1) holds.
  const stepOk = Array.from({ length: N - 1 }, (_, n) => !truth[n] || truth[n + 1]);
  const firstBadStep = stepOk.findIndex((ok, n) => n >= c.base && !ok);
  const reach = !truth[c.base] ? c.base - 1 : firstBadStep === -1 ? N - 1 : firstBadStep;

  const running = pushed && truth[c.base] && fallen < reach;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setFallen((f) => (f < c.base ? c.base : f + 1)), 90);
    return () => clearTimeout(t);
  }, [running, fallen, c.base]);

  const choose = (k: string) => {
    setKey(k);
    setFallen(-1);
    setPushed(false);
  };
  const push = () => {
    setFallen(-1);
    setPushed(true);
  };
  const done = pushed && !running;
  let msg: string;
  if (!truth[c.base]) msg = `Base case: P(${c.base}) is false, so the first domino will not fall, however well the rest are lined up.`;
  else if (firstBadStep === -1)
    msg = `Base case: P(${c.base}) is true. Induction step: P(n) → P(n + 1) holds for every n from ${c.base} to ${N - 2} shown here.`;
  else msg = `Base case: P(${c.base}) is true. But the step fails at n = ${firstBadStep}: P(${firstBadStep}) is true and P(${firstBadStep + 1}) is false. The chain breaks there.`;

  return (
    <Viz>
      <Controls>
        <Choice label="Statement P(n)" value={key} onChange={choose} options={Object.entries(CLAIMS).map(([v, q]) => ({ value: v, label: q.label }))} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", margin: "6px 0 10px" }}>
        <button type="button" className="choice-option" style={{ border: "1px solid var(--border-input)", padding: "6px 14px" }} onClick={push} disabled={running}>
          Push the first domino, P({c.base})
        </button>
      </div>
      <div className="dm-row" role="list" aria-label="The statements P(n), as dominoes">
        {truth.map((t, n) => {
          const isDown = fallen >= n && n >= c.base;
          return (
            <div
              key={n}
              role="listitem"
              className={`dm-tile${n < c.base ? " dm-before" : ""}${isDown ? " dm-down" : ""}${t ? "" : " dm-false"}`}
              title={c.lhs(n)}
              aria-label={`P(${n}) is ${t ? "true" : "false"}${isDown ? ", fallen" : ""}`}
            >
              <span>{n}</span>
              {n < N - 1 && n >= c.base && !stepOk[n] ? <i className="dm-break" aria-hidden="true" /> : null}
            </div>
          );
        })}
      </div>
      <p style={{ textAlign: "left", fontSize: 14, margin: "8px 0" }}>
        Each tile is one statement P(n): a red outline means P(n) is false. A red bar after a tile marks a step P(n) → P(n + 1) that fails. Tiles before the base case are greyed out.
      </p>
      <Readout>
        {msg} {done ? (fallen >= N - 1 ? `All ${N - c.base} dominoes shown have fallen.` : fallen < c.base ? "Nothing fell." : `The fall stopped after P(${fallen}).`) : ""} {c.note}
      </Readout>
    </Viz>
  );
}
