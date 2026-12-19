"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type State = Record<string, number>;
type Prog = {
  label: string;
  code: string[];
  input: string;
  init: (v: number) => State;
  cond: (s: State) => boolean;
  body: (s: State) => State;
  inv: (s: State, v: number) => boolean;
  invText: string;
  post: string;
  min: number;
  max: number;
  start: number;
};

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const PROGS: Record<string, Prog> = {
  factorial: {
    label: "factorial",
    code: ["i := 1", "factorial := 1", "while i < n", "    i := i + 1", "    factorial := factorial * i"],
    input: "n",
    init: () => ({ i: 1, factorial: 1 }),
    cond: (s) => s.i < s.n,
    body: (s) => ({ ...s, i: s.i + 1, factorial: s.factorial * (s.i + 1) }),
    inv: (s) => s.factorial === fact(s.i) && s.i <= s.n,
    invText: "factorial = i! and i ≤ n",
    post: "i = n, so factorial = n!",
    min: 1,
    max: 10,
    start: 5,
  },
  division: {
    label: "quotient and remainder",
    code: ["r := a", "q := 0", "while r ≥ d", "    r := r − d", "    q := q + 1"],
    input: "a (with d = 7)",
    init: (a) => ({ d: 7, r: a, q: 0 }),
    cond: (s) => s.r >= s.d,
    body: (s) => ({ ...s, r: s.r - s.d, q: s.q + 1 }),
    inv: (s, a) => a === s.d * s.q + s.r && s.r >= 0,
    invText: "a = dq + r and r ≥ 0",
    post: "r < d as well, so q and r are the quotient and remainder",
    min: 1,
    max: 60,
    start: 45,
  },
  euclid: {
    label: "Euclid",
    code: ["x := a", "y := 144", "while y ≠ 0", "    r := x mod y", "    x := y", "    y := r"],
    input: "a (with b = 144)",
    init: (a) => ({ x: a, y: 144 }),
    cond: (s) => s.y !== 0,
    body: (s) => ({ ...s, x: s.y, y: s.x % s.y }),
    inv: (s, a) => gcd(s.x, s.y) === gcd(a, 144),
    invText: "gcd(x, y) = gcd(a, b)",
    post: "y = 0, so x = gcd(x, 0) = gcd(a, b)",
    min: 1,
    max: 400,
    start: 233,
  },
  power: {
    label: "fast power",
    code: ["x := 3", "e := n", "result := 1", "while e > 0", "    if e is odd then result := result * x", "    x := x * x", "    e := floor(e/2)"],
    input: "n (with b = 3)",
    init: (n) => ({ x: 3, e: n, result: 1 }),
    cond: (s) => s.e > 0,
    body: (s) => ({ ...s, result: s.e % 2 ? s.result * s.x : s.result, x: s.x * s.x, e: Math.floor(s.e / 2) }),
    inv: (s, n) => s.result * s.x ** s.e === 3 ** n,
    invText: "result · x^e = 3^n",
    post: "e = 0, so result = 3^n",
    min: 0,
    max: 20,
    start: 13,
  },
};

export function LoopInvariant() {
  const [p, setP] = useState("factorial");
  const prog = PROGS[p];
  const [v, setV] = useState(prog.start);
  const [k, setK] = useState(0);
  const states: State[] = [{ ...prog.init(v), n: v }];
  while (prog.cond(states[states.length - 1]) && states.length < 200) states.push(prog.body(states[states.length - 1]));
  const shown = states.slice(0, k + 1);
  const done = k >= states.length - 1;
  const keys = Object.keys(states[0]).filter((x) => x !== "n" && x !== "d");
  return (
    <Viz label="a loop invariant, pass by pass">
      <Controls>
        <Choice
          label="program"
          value={p}
          onChange={(x) => {
            setP(x);
            setV(PROGS[x].start);
            setK(0);
          }}
          options={Object.entries(PROGS).map(([x, q]) => ({ value: x, label: q.label }))}
        />
        <Stepper
          label={prog.input}
          value={v}
          min={prog.min}
          max={prog.max}
          onChange={(x) => {
            setV(x);
            setK(0);
          }}
        />
        <button type="button" className="viz-button" disabled={done} onClick={() => setK(k + 1)}>
          Run the loop body once
        </button>
        <button type="button" className="viz-button" onClick={() => setK(0)}>
          Restart
        </button>
      </Controls>
      <pre className="mono-line" style={{ textAlign: "left", margin: "0 auto", width: "fit-content" }}>
        {prog.code.join("\n")}
      </pre>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>pass</th>
            {keys.map((x) => (
              <th key={x}>{x}</th>
            ))}
            <th>{prog.invText}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((s, i) => (
            <tr key={i}>
              <td>{i === 0 ? "before" : i}</td>
              {keys.map((x) => (
                <td key={x}>{s[x].toLocaleString("en-IN")}</td>
              ))}
              <td className="hot">{prog.inv(s, v) ? "true" : "false"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {done
          ? `The loop condition is now false and the invariant still holds. Together: ${prog.post}.`
          : `The invariant holds before the loop and after every pass so far. Press the button to run the body again.`}
      </Readout>
    </Viz>
  );
}
