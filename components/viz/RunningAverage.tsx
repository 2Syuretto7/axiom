"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Exp = "die" | "two dice" | "hats" | "until tails";

const INFO: Record<Exp, { mean: number; text: string }> = {
  die: { mean: 3.5, text: "the number on a fair die; E(X) = (1 + 2 + ··· + 6)/6 = 7/2" },
  "two dice": { mean: 7, text: "the sum of two fair dice; E(X) = 7/2 + 7/2 = 7 by linearity" },
  hats: { mean: 1, text: "the number of 10 people who get their own hat back; E(X) = 10 · 1/10 = 1 by linearity" },
  "until tails": { mean: 2, text: "the number of flips of a fair coin up to the first tail; geometric, E(X) = 1/p = 2" },
};

function sample(e: Exp): number {
  const die = () => 1 + Math.floor(Math.random() * 6);
  if (e === "die") return die();
  if (e === "two dice") return die() + die();
  if (e === "hats") {
    const a = Array.from({ length: 10 }, (_, i) => i);
    for (let i = 9; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.filter((x, i) => x === i).length;
  }
  let n = 1;
  while (Math.random() < 0.5) n++;
  return n;
}

/** Rosen 7.4: the average of many independent values of X settles near E(X). */
export function RunningAverage() {
  const [exp, setExp] = useState<Exp>("die");
  const [values, setValues] = useState<number[]>([]);
  const run = (k: number) => {
    const more = Array.from({ length: k }, () => sample(exp));
    setValues([...values, ...more].slice(-20000));
  };
  const n = values.length;
  const avgs: number[] = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    s += values[i];
    avgs.push(s / (i + 1));
  }
  const mean = INFO[exp].mean;
  const W = 480;
  const H = 160;
  const lo = 0;
  const hi = 2 * mean;
  const y = (v: number) => H - ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * H;
  const step = Math.max(1, Math.floor(n / 400));
  const pts: string[] = [];
  for (let i = 0; i < n; i += step) pts.push(`${(W * (i + 1)) / Math.max(n, 1)},${y(avgs[i])}`);
  return (
    <Viz label="running average">
      <Controls>
        <Choice
          label="X"
          options={(Object.keys(INFO) as Exp[]).map((k) => ({ value: k, label: k }))}
          value={exp}
          onChange={(e) => {
            setExp(e);
            setValues([]);
          }}
        />
      </Controls>
      <Controls>
        <button type="button" className="viz-button" onClick={() => run(1)}>
          1 more
        </button>
        <button type="button" className="viz-button" onClick={() => run(100)}>
          100 more
        </button>
        <button type="button" className="viz-button" onClick={() => run(2000)}>
          2000 more
        </button>
        <button type="button" className="viz-button" onClick={() => setValues([])}>
          clear
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <line x1={0} x2={W} y1={y(mean)} y2={y(mean)} stroke="var(--error)" strokeDasharray="4 4" />
        {pts.length > 1 && <polyline points={pts.join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />}
      </svg>
      <Readout>
        {`X is ${INFO[exp].text}. ${n === 0 ? "No values yet." : `After ${n} values (the last was ${values[n - 1]}), their average is ${avgs[n - 1].toFixed(4)}.`} The dashed line is E(X). The average wanders at first and then settles near it; why it must is the subject of the next lesson.`}
      </Readout>
    </Viz>
  );
}
