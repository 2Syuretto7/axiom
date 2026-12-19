"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz, gcd } from "./parts";

type Die = "fair" | "loaded";
type Ev = "sum" | "doubles" | "first even";

/** Probabilities of the faces, as numerators over 24. The loaded die is Concrete Mathematics' Pr1. */
const FACE: Record<Die, number[]> = {
  fair: [4, 4, 4, 4, 4, 4],
  loaded: [6, 3, 3, 3, 3, 6],
};

function inEvent(ev: Ev, s: number, a: number, b: number) {
  if (ev === "sum") return a + b === s;
  if (ev === "doubles") return a === b;
  return a % 2 === 0;
}

function frac(num: number, den: number) {
  const g = gcd(num, den) || 1;
  return num === 0 ? "0" : `${num / g}/${den / g}`;
}

/** Rosen 7.1 and 7.2, Concrete Mathematics 8.1: events in the space of two dice, fair or loaded. */
export function TwoDice() {
  const [d1, setD1] = useState<Die>("fair");
  const [d2, setD2] = useState<Die>("fair");
  const [ev, setEv] = useState<Ev>("sum");
  const [s, setS] = useState(7);
  const den = 576;
  let num = 0;
  const dist = Array.from({ length: 13 }, () => 0);
  for (let a = 1; a <= 6; a++)
    for (let b = 1; b <= 6; b++) {
      const p = FACE[d1][a - 1] * FACE[d2][b - 1];
      dist[a + b] += p;
      if (inEvent(ev, s, a, b)) num += p;
    }
  const maxP = Math.max(...dist);
  const dieOpts = [
    { value: "fair" as Die, label: "fair" },
    { value: "loaded" as Die, label: "loaded" },
  ];
  return (
    <Viz label="two dice">
      <Controls>
        <Choice label="first die" options={dieOpts} value={d1} onChange={setD1} />
        <Choice label="second die" options={dieOpts} value={d2} onChange={setD2} />
      </Controls>
      <Controls>
        <Choice
          label="event"
          options={[
            { value: "sum", label: "sum is s" },
            { value: "doubles", label: "doubles" },
            { value: "first even", label: "first die even" },
          ]}
          value={ev}
          onChange={setEv}
        />
        {ev === "sum" && <Stepper label="s" value={s} min={2} max={12} onChange={setS} />}
      </Controls>
      <div style={{ display: "flex", gap: 24, justifyContent: "center", flexWrap: "wrap", alignItems: "flex-end" }}>
        <table className="viz-table viz-table-tight">
          <tbody>
            <tr>
              <th />
              {[1, 2, 3, 4, 5, 6].map((b) => (
                <th key={b}>{b}</th>
              ))}
            </tr>
            {[1, 2, 3, 4, 5, 6].map((a) => (
              <tr key={a}>
                <th>{a}</th>
                {[1, 2, 3, 4, 5, 6].map((b) => {
                  const p = FACE[d1][a - 1] * FACE[d2][b - 1];
                  const on = inEvent(ev, s, a, b);
                  return (
                    <td key={b} className={on ? "hot" : undefined} style={{ fontSize: 11, minWidth: 40, opacity: on ? 1 : 0.6 }}>
                      {frac(p, den)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 130 }}>
          {dist.slice(2).map((p, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 11 }}>
              <div
                style={{
                  width: 16,
                  height: (110 * p) / maxP,
                  background: ev === "sum" && i + 2 === s ? "var(--error)" : "var(--link)",
                }}
              />
              {i + 2}
            </div>
          ))}
        </div>
      </div>
      <Readout>
        {`Rows are the first die, columns the second, and each cell shows the probability of that roll, the product of the two face probabilities. The event is the set of highlighted cells, and its probability is their sum: ${frac(num, den)} ≈ ${(num / den).toFixed(4)}. The bars show the distribution of the sum S. The loaded die is the one in Concrete Mathematics: 1 and 6 have probability 1/4 each, the other faces 1/8.`}
      </Readout>
    </Viz>
  );
}
