"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

// Numbers here stay below 2^40, well inside the exact range of a JavaScript number.
function factor(m: number): number[] {
  const out: number[] = [];
  let r = m;
  for (let d = 2; d * d <= r; d += d === 2 ? 1 : 2) {
    while (r % d === 0) {
      out.push(d);
      r /= d;
    }
  }
  if (r > 1) out.push(r);
  return out;
}

const fmt = (n: number) => n.toLocaleString("en-GB");
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Writes 2^12 as 2¹², for the readouts. */
const sup = (s: string) => s.replace(/\^(\d+)/g, (_, d: string) => [...d].map((c) => SUP[Number(c)]).join(""));

function showFactors(fs: number[]) {
  const counts = new Map<number, number>();
  for (const f of fs) counts.set(f, (counts.get(f) ?? 0) + 1);
  return [...counts].map(([p, k]) => (k > 1 ? `${fmt(p)}^${k}` : fmt(p))).join(" · ");
}

/** For each n, is 2^n − 1 prime? And, when n = ab, the factorisation that the proof of Conjecture 2 builds. */
export function Mersenne() {
  const [n, setN] = useState(12);
  const [pick, setPick] = useState(0);
  const isPrime = factor(n).length === 1;
  const m = 2 ** n - 1;
  const fs = factor(m);
  const mPrime = fs.length === 1;
  const pairs: [number, number][] = [];
  for (let a = 2; a < n; a++) if (n % a === 0) pairs.push([a, n / a]);
  const [a, b] = pairs.length ? pairs[pick % pairs.length] : [0, 0];
  const x = 2 ** b - 1;
  const yTerms = Array.from({ length: a }, (_, i) => i * b);
  const y = yTerms.reduce((s, e) => s + 2 ** e, 0);

  let verdict: string;
  if (isPrime && mPrime) verdict = `${n} is prime and 2^${n} − 1 is prime: a Mersenne prime. Conjecture 1 survives this case.`;
  else if (isPrime) verdict = `${n} is prime, but 2^${n} − 1 is not: a counterexample to Conjecture 1.`;
  else verdict = `${n} = ${a} · ${b} is not prime, and the proof factorises 2^${n} − 1 as ${fmt(x)} · ${fmt(y)}. Conjecture 2 holds here, as it must.`;

  return (
    <Viz>
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={2}
          max={40}
          onChange={(v) => {
            setN(v);
            setPick(0);
          }}
        />
        {pairs.length > 1 ? (
          <button type="button" className="viz-button" onClick={() => setPick(pick + 1)}>
            Another way to split n
          </button>
        ) : null}
      </Controls>
      <table className="viz-table viz-table-tight">
        <tbody>
          <tr>
            <th scope="row">n</th>
            <td className="num">{n}</td>
            <td>{isPrime ? "prime" : `not prime: ${n} = ${a} · ${b}`}</td>
          </tr>
          <tr>
            <th scope="row">2ⁿ − 1</th>
            <td className="num">{fmt(m)}</td>
            <td className={mPrime ? "hot" : undefined}>{mPrime ? "prime" : sup(`= ${showFactors(fs)}`)}</td>
          </tr>
          {pairs.length ? (
            <>
              <tr>
                <th scope="row">x = 2ᵇ − 1</th>
                <td className="num">{fmt(x)}</td>
                <td>b = {b}</td>
              </tr>
              <tr>
                <th scope="row">y</th>
                <td className="num">{fmt(y)}</td>
                <td>{sup(yTerms.map((e) => (e === 0 ? "1" : `2^${e}`)).join(" + "))}</td>
              </tr>
              <tr>
                <th scope="row">x · y</th>
                <td className="num hot">{fmt(x * y)}</td>
                <td>{x * y === m ? "equals 2ⁿ − 1" : "does not match"}</td>
              </tr>
            </>
          ) : null}
        </tbody>
      </table>
      <Readout>{sup(verdict)}</Readout>
    </Viz>
  );
}
