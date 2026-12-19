"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const LIST = [1, 2, 3, 5, 6, 7, 8, 10, 12, 13, 15, 16, 18, 19, 20, 22];

type State = { i: number; j: number; m: number | null; note: string };

/** Rosen's Algorithm 3: halve [i, j] until one term is left, then compare once for equality. */
function trace(x: number): State[] {
  const a = LIST;
  let i = 1;
  let j = a.length;
  const out: State[] = [{ i, j, m: null, note: `Start with the whole list: i = 1, j = ${j}.` }];
  while (i < j) {
    const m = Math.floor((i + j) / 2);
    if (x > a[m - 1]) {
      out.push({ i: m + 1, j, m, note: `m = ⌊(${i} + ${j})/2⌋ = ${m}. Is ${x} > a${m} = ${a[m - 1]}? Yes, so i = ${m + 1}.` });
      i = m + 1;
    } else {
      out.push({ i, j: m, m, note: `m = ⌊(${i} + ${j})/2⌋ = ${m}. Is ${x} > a${m} = ${a[m - 1]}? No, so j = ${m}.` });
      j = m;
    }
  }
  const found = a[i - 1] === x;
  out.push({ i, j, m: null, note: `One term left. Is ${x} = a${i} = ${a[i - 1]}? ${found ? `Yes: location ${i}.` : "No: location 0, not in the list."}` });
  return out;
}

export function BinarySearch() {
  const [x, setX] = useState(19);
  const [k, setK] = useState(0);
  const steps = trace(x);
  const s = steps[Math.min(k, steps.length - 1)];
  const lin = LIST.indexOf(x) >= 0 ? LIST.indexOf(x) + 1 : LIST.length;
  return (
    <Viz label="binary search in a sorted list of 16">
      <Controls>
        <Stepper
          label="look for x"
          value={x}
          min={0}
          max={23}
          onChange={(v) => {
            setX(v);
            setK(0);
          }}
        />
        <button type="button" className="viz-button" disabled={k >= steps.length - 1} onClick={() => setK(k + 1)}>
          Next comparison
        </button>
        <button type="button" className="viz-button" onClick={() => setK(0)}>
          Restart
        </button>
      </Controls>
      <svg viewBox="0 0 480 70" role="img" aria-label={`terms ${s.i} to ${s.j} still under consideration`} style={{ width: "100%", maxWidth: 480 }}>
        {LIST.map((v, idx) => {
          const p = idx + 1;
          const live = p >= s.i && p <= s.j;
          const isM = p === s.m;
          return (
            <g key={p}>
              <rect
                x={idx * 30 + 1}
                y={10}
                width={28}
                height={28}
                fill={isM ? "var(--link)" : "none"}
                fillOpacity={isM ? 0.3 : 0}
                stroke="currentColor"
                strokeOpacity={live ? 0.9 : 0.2}
              />
              <text x={idx * 30 + 15} y={29} fontSize={12} textAnchor="middle" fill="currentColor" opacity={live ? 1 : 0.3}>
                {v}
              </text>
              <text x={idx * 30 + 15} y={56} fontSize={9} textAnchor="middle" fill="currentColor" opacity={0.6}>
                {p}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {`${s.note} Comparisons so far: ${Math.min(k, steps.length - 1)} of ${steps.length - 1}. A linear search would use ${lin}${LIST.includes(x) ? "" : " (and find nothing)"}.`}
      </Readout>
    </Viz>
  );
}
