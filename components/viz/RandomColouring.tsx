"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const count = (n: number, c: number[][]) => {
  let t = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) if (c[i][j] === c[j][k] && c[j][k] === c[i][k]) t++;
  return t;
};
const colour = (n: number, seed: number) => {
  const u = rng(seed);
  const c = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c[i][j] = c[j][i] = u() < 0.5 ? 1 : 0;
  return c;
};

/** The good score principle (Blitzstein and Hwang, section 4.9): colour the edges of a complete graph at random and count triangles of one colour. Some colouring does at least as well as the average. */
export function RandomColouring() {
  const [n, setN] = useState(6);
  const [seed, setSeed] = useState(1);
  const [best, setBest] = useState<{ t: number; seed: number } | null>(null);
  const c = colour(n, seed);
  const t = count(n, c);
  const mean = (n * (n - 1) * (n - 2)) / 24;
  const at = (i: number) => [130 + 105 * Math.sin((2 * Math.PI * i) / n), 130 - 105 * Math.cos((2 * Math.PI * i) / n)];
  const search = () => {
    let b = best ?? { t, seed };
    for (let s = 1; s <= 300; s++) {
      const v = count(n, colour(n, seed + s));
      if (v < b.t) b = { t: v, seed: seed + s };
    }
    setBest(b);
    setSeed(b.seed);
  };
  return (
    <Viz label="colour the edges at random">
      <Controls>
        <Stepper
          label="points"
          value={n}
          min={4}
          max={9}
          onChange={(v) => {
            setN(v);
            setBest(null);
          }}
        />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another colouring
        </button>
        <button type="button" className="viz-button" onClick={search}>
          best of 300
        </button>
      </Controls>
      <svg viewBox="0 0 260 260" role="img" aria-label="Complete graph with edges in two colours" style={{ width: "100%", maxWidth: 300, display: "block", margin: "0 auto" }}>
        {c.flatMap((row, i) =>
          row.map((v, j) => {
            if (j <= i) return null;
            const [x1, y1] = at(i);
            const [x2, y2] = at(j);
            return <line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={v ? "var(--link)" : "var(--error)"} strokeWidth={2} strokeDasharray={v ? undefined : "5 4"} />;
          }),
        )}
        {c.map((_, i) => (
          <circle key={i} cx={at(i)[0]} cy={at(i)[1]} r={5} fill="currentColor" />
        ))}
      </svg>
      <Readout>
        This colouring has {t} one-coloured {t === 1 ? "triangle" : "triangles"}. The average over all colourings is C({n}, 3)/4 = {mean.toFixed(2)}, so some colouring has at most {Math.floor(mean)}. {best ? `The best found so far has ${best.t}.` : ""}
      </Readout>
    </Viz>
  );
}
