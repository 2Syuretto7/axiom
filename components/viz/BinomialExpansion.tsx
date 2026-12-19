"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** All words of length n in x and y with exactly k letters y, in alphabetical order. */
function words(n: number, k: number): string[] {
  const out: string[] = [];
  const go = (w: string, ys: number) => {
    if (w.length === n) {
      if (ys === k) out.push(w);
      return;
    }
    if (n - w.length > k - ys) go(w + "x", ys);
    if (ys < k) go(w + "y", ys + 1);
  };
  go("", 0);
  return out;
}

const pow = (v: string, e: number) => (e === 0 ? "" : e === 1 ? v : `${v}^${e}`);

/** Rosen 6.4, Example 1: a term of (x + y)^n picks x or y from each factor. */
export function BinomialExpansion() {
  const [n, setN] = useState(5);
  const [k, setK] = useState(2);
  const kk = Math.min(k, n);
  const ws = words(n, kk);
  const term = (j: number) => {
    const c = binom(n, j);
    const body = `${pow("x", n - j)}${pow("y", j)}` || "1";
    return `${c === 1 && body !== "1" ? "" : c.toLocaleString("en-IN")}${body === "1" ? "" : body}`;
  };
  return (
    <Viz label="expanding a power of x + y">
      <Controls>
        <Stepper label="n" value={n} min={0} max={12} onChange={(v) => { setN(v); setK(Math.min(k, v)); }} />
        <Stepper label="k" value={kk} min={0} max={n} onChange={setK} />
      </Controls>
      <div className="mono-line" style={{ textAlign: "center", lineHeight: 1.9 }}>
        {`(x + y)^${n} = `}
        {Array.from({ length: n + 1 }, (_, j) => (
          <span key={j}>
            {j > 0 ? " + " : ""}
            <span className={j === kk ? "hot" : undefined}>{term(j)}</span>
          </span>
        ))}
      </div>
      <div className="mono-line" style={{ textAlign: "center", opacity: 0.85, maxHeight: 140, overflow: "auto" }}>
        {n <= 8 ? ws.join("  ") : `${ws.slice(0, 12).join("  ")}  ...`}
      </div>
      <Readout>
        {`Multiplying out the ${n} factors (x + y)(x + y)··· picks x or y from each factor, giving ${2 ** n} words of length ${n}. The words above are those with y from exactly ${kk} factor${kk === 1 ? "" : "s"}; each multiplies out to ${pow("x", n - kk)}${pow("y", kk)}${n === 0 ? "1" : ""}, and there is one for each choice of ${kk} factors out of ${n}: C(${n}, ${kk}) = ${binom(n, kk).toLocaleString("en-IN")} of them.`}
      </Readout>
    </Viz>
  );
}
