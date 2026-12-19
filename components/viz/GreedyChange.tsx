"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const SYSTEMS = {
  rupee: [20, 10, 5, 2, 1],
  us: [25, 10, 5, 1],
  nonickel: [25, 10, 1],
  twelve: [25, 12, 10, 5, 1],
  small: [4, 3, 1],
} as const;
type Sys = keyof typeof SYSTEMS;

function greedy(n: number, coins: readonly number[]): number[] {
  const out: number[] = [];
  for (const c of coins) {
    while (n >= c) {
      out.push(c);
      n -= c;
    }
  }
  return out;
}

/** Fewest coins for every amount up to max, by building up from smaller amounts. */
function optimalTable(max: number, coins: readonly number[]): number[][] {
  const best: number[][] = [[]];
  for (let n = 1; n <= max; n++) {
    let pick: number[] | null = null;
    for (const c of coins) {
      if (c <= n) {
        const cand = [c, ...best[n - c]];
        if (!pick || cand.length < pick.length) pick = cand;
      }
    }
    best.push((pick ?? []).sort((a, b) => b - a));
  }
  return best;
}

const show = (cs: number[]) => (cs.length ? cs.join(" + ") : "nothing");

export function GreedyChange() {
  const [sys, setSys] = useState<Sys>("nonickel");
  const [n, setN] = useState(30);
  const coins = SYSTEMS[sys];
  const table = optimalTable(99, coins);
  const g = greedy(n, coins);
  const o = table[n];
  let firstFail = 0;
  for (let k = 1; k <= 99 && !firstFail; k++) if (greedy(k, coins).length > table[k].length) firstFail = k;
  return (
    <Viz label="the cashier's algorithm against the best change">
      <Controls>
        <Choice
          label="coins"
          value={sys}
          onChange={setSys}
          options={[
            { value: "rupee", label: "1, 2, 5, 10, 20" },
            { value: "us", label: "1, 5, 10, 25" },
            { value: "nonickel", label: "1, 10, 25" },
            { value: "twelve", label: "1, 5, 10, 12, 25" },
            { value: "small", label: "1, 3, 4" },
          ]}
        />
        <Stepper label="amount n" value={n} min={1} max={99} onChange={setN} />
      </Controls>
      <p className="mono-line">
        greedy: {show(g)} <span className={g.length > o.length ? "hot" : undefined}>({g.length} coins)</span>
      </p>
      <p className="mono-line">fewest: {show(o)} ({o.length} coins)</p>
      <Readout>
        {(g.length > o.length
          ? `For ${n} the greedy choice is not the best: it uses ${g.length - o.length} more coin${g.length - o.length === 1 ? "" : "s"} than necessary.`
          : `For ${n} the greedy choice is as good as possible.`) +
          (firstFail
            ? ` With these coins the smallest amount where greedy fails is ${firstFail}.`
            : " With these coins greedy is optimal for every amount up to 99.")}
      </Readout>
    </Viz>
  );
}
