"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Rule = "any" | "even" | "odd" | "pos" | "none" | "le2";

const RULES: Record<Rule, { label: string; egf: string; ok: (k: number) => boolean }> = {
  any: { label: "any number", egf: "eᶻ", ok: () => true },
  even: { label: "even", egf: "cosh z", ok: (k) => k % 2 === 0 },
  odd: { label: "odd", egf: "sinh z", ok: (k) => k % 2 === 1 },
  pos: { label: "at least one", egf: "eᶻ − 1", ok: (k) => k >= 1 },
  le2: { label: "at most two", egf: "1 + z + z²/2", ok: (k) => k <= 2 },
  none: { label: "not used", egf: "1", ok: (k) => k === 0 },
};

const N = 9;
const binom = (n: number, k: number) => {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};

/** Concrete Mathematics 7.6 and Rosen 8.4: words counted by products of exponential generating functions. */
export function EgfWords() {
  const [rules, setRules] = useState<Rule[]>(["even", "any", "any"]);
  const letters = ["a", "b", "c"];
  // counts[i][n] = 1 if a block of n copies of letter i is allowed
  const seqs = rules.map((r) => Array.from({ length: N + 1 }, (_, k) => (RULES[r].ok(k) ? 1 : 0)));
  // binomial convolution of the three sequences
  let h: number[] = seqs[0];
  for (let i = 1; i < 3; i++) {
    const g = seqs[i];
    const next: number[] = [];
    for (let n = 0; n <= N; n++) {
      let s = 0;
      for (let k = 0; k <= n; k++) s += binom(n, k) * h[k] * g[n - k];
      next.push(s);
    }
    h = next;
  }
  // brute force check for small n
  const brute: number[] = [];
  for (let n = 0; n <= 6; n++) {
    let count = 0;
    const total = 3 ** n;
    for (let w = 0; w < total; w++) {
      const c = [0, 0, 0];
      let x = w;
      for (let i = 0; i < n; i++) {
        c[x % 3]++;
        x = Math.floor(x / 3);
      }
      if (rules.every((r, i) => RULES[r].ok(c[i]))) count++;
    }
    brute.push(count);
  }
  return (
    <Viz label="counting words with exponential generating functions">
      {letters.map((L, i) => (
        <Controls key={L}>
          <span style={{ minWidth: "5em" }}>letter {L}:</span>
          <Choice
            label={`letter ${L}`}
            options={(Object.keys(RULES) as Rule[]).map((r) => ({ value: r, label: RULES[r].label }))}
            value={rules[i]}
            onChange={(v) => setRules(rules.map((x, j) => (j === i ? v : x)))}
          />
        </Controls>
      ))}
      <p className="mono-line">
        Ĝ(z) = ({RULES[rules[0]].egf})·({RULES[rules[1]].egf})·({RULES[rules[2]].egf})
      </p>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>length n</th>
            {h.map((_, n) => (
              <th key={n}>{n}</th>
            ))}
          </tr>
          <tr>
            <th>n!·[zⁿ] Ĝ(z)</th>
            {h.map((v, n) => (
              <td key={n} className="hot">
                {v.toLocaleString("en-IN")}
              </td>
            ))}
          </tr>
          <tr>
            <th>listing all words</th>
            {h.map((_, n) => (
              <td key={n}>{n <= 6 ? brute[n] : "…"}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`A word of length n is fixed by choosing which positions hold a, which hold b and which hold c. The number of ways to split n positions into blocks of sizes i, j, k is n!/(i! j! k!), so the counts are n! times the coefficient of zⁿ in the product of the exponential generating functions Σ zᵏ/k! over the allowed block sizes. The binomial convolution in the first row agrees with a direct count of all 3ⁿ words.`}
      </Readout>
    </Viz>
  );
}
