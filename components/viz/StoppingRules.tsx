"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const RULES = ["at +3 or −5", "at the first +1", "after two wins in a row", "at the highest point"];
const R = 70;

/** Fair game of ±1: the exact distribution of the fortune at min(N, n) for a rule N. State: position, and whether the last game was won. */
const run = (rule: string, n: number) => {
  const size = 2 * R + 1;
  const done = new Array<number>(size).fill(0);
  let live = [new Array<number>(size).fill(0), new Array<number>(size).fill(0)];
  live[0][R] = 1;
  if (rule === RULES[3]) {
    // the maximum so far, with the present position: P(M >= r) = P(S >= r) + P(S > r)
    let s = new Array<number>(size).fill(0);
    s[R] = 1;
    for (let t = 0; t < n; t++) {
      const next = new Array<number>(size).fill(0);
      for (let i = 1; i < size - 1; i++) next[i] = (s[i - 1] + s[i + 1]) / 2;
      s = next;
    }
    for (let r = 0; r < R; r++) done[R + r] = s[R + r] + s[R + r + 1];
    return { done, moving: new Array<number>(size).fill(0) };
  }
  for (let t = 0; t < n; t++) {
    const next = [new Array<number>(size).fill(0), new Array<number>(size).fill(0)];
    for (let w = 0; w < 2; w++) {
      for (let i = 1; i < size - 1; i++) {
        const m = live[w][i] / 2;
        if (m === 0) continue;
        const up = i + 1 - R;
        const dn = i - 1 - R;
        const stopUp = rule === RULES[0] ? up === 3 : rule === RULES[1] ? up === 1 : w === 1;
        const stopDn = rule === RULES[0] && dn === -5;
        if (stopUp) done[i + 1] += m;
        else next[1][i + 1] += m;
        if (stopDn) done[i - 1] += m;
        else next[0][i - 1] += m;
      }
    }
    live = next;
  }
  return { done, moving: live[0].map((v, i) => v + live[1][i]) };
};

/** Ross and Peköz, section 3.4: stopped martingales keep their mean, and what goes wrong without a bound. */
export function StoppingRules() {
  const [rule, setRule] = useState(RULES[1]);
  const [n, setN] = useState(5);
  const { done, moving } = run(rule, n);
  let mean = 0;
  let stopped = 0;
  for (let i = 0; i < done.length; i++) {
    mean += (i - R) * (done[i] + moving[i]);
    stopped += done[i];
  }
  const xs = Array.from({ length: 31 }, (_, i) => i - 20);
  return (
    <Viz label="when to leave a fair game">
      <Choice label="leave" options={RULES.map((k) => ({ value: k, label: k }))} value={rule} onChange={setRule} />
      <Controls>
        <Stepper label="games so far" value={n} min={0} max={60} step={5} onChange={setN} />
      </Controls>
      <Bars label="Distribution of the fortune; those who have left are dark" width={560} bars={xs.map((x) => ({ x, h: done[x + R] + moving[x + R], hot: done[x + R] > moving[x + R] }))} />
      <Readout>
        After {n} games the rule has stopped {(100 * stopped).toFixed(1)}% of the players. Mean fortune: {(Math.abs(mean) < 1e-9 ? 0 : mean).toFixed(3)}.{" "}
        {rule === RULES[3] ? "This is not a stopping time: to know that a point is the highest, you must see the future." : rule === RULES[1] ? "The many who have won 1 are balanced exactly by the few who are deep in debt." : "It stays at 0 however long they play."}
      </Readout>
    </Viz>
  );
}
