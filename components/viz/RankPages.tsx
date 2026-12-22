"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";

const N = 5;
const NAMES = ["A", "B", "C", "D", "E"];
const START = ["AB", "BC", "CA", "DA", "DC", "ED", "BE"];

/** Blitzstein and Hwang, section 11.4 (Google PageRank): the stationary distribution of a random surfer. */
export function RankPages() {
  const [links, setLinks] = useState(START);
  const [d, setD] = useState(85);
  const [n, setN] = useState(0);
  const a = d / 100;
  const P = NAMES.map((x) => {
    const out = NAMES.filter((y) => links.includes(x + y));
    return NAMES.map((y) => (out.length ? (out.includes(y) ? a / out.length : 0) + (1 - a) / N : 1 / N));
  });
  const go = (v: number[]) => NAMES.map((_, j) => v.reduce((s, x, i) => s + x * P[i][j], 0));
  let now = [1, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) now = go(now);
  let lim = NAMES.map(() => 1 / N);
  for (let i = 0; i < 4000; i++) lim = go(lim).map((v, j) => (v + lim[j]) / 2);
  const tv = now.reduce((s, v, i) => s + Math.abs(v - lim[i]), 0) / 2;
  const order = NAMES.map((x, i) => [x, lim[i]] as const).sort((p, q) => q[1] - p[1]);
  return (
    <Viz label="which page matters?">
      <Controls>
        <Stepper label="follow a link, per cent" value={d} min={0} max={100} step={5} onChange={setD} />
        <button type="button" className="viz-button" onClick={() => setN(n + 1)}>
          one click
        </button>
        <button type="button" className="viz-button" onClick={() => setN(0)}>
          back to A
        </button>
        <button type="button" className="viz-button" onClick={() => { setLinks(START); setN(0); }}>
          original links
        </button>
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "center" }}>
        <table style={{ borderCollapse: "collapse", fontSize: 13 }}>
          <tbody>
            <tr>
              <td />
              {NAMES.map((y) => (
                <th key={y} style={{ padding: 4 }}>to {y}</th>
              ))}
            </tr>
            {NAMES.map((x) => (
              <tr key={x}>
                <th style={{ padding: 4 }}>from {x}</th>
                {NAMES.map((y) => (
                  <td key={y} style={{ padding: 2 }}>
                    {x === y ? null : (
                      <button type="button" className="viz-button" style={{ minWidth: 30, padding: "4px 8px" }} aria-pressed={links.includes(x + y)} aria-label={`link from ${x} to ${y}`} onClick={() => setLinks(links.includes(x + y) ? links.filter((l) => l !== x + y) : [...links, x + y])}>
                        {links.includes(x + y) ? "•" : " "}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ flex: "1 1 240px" }}>
          <Bars width={280} height={190} label="Distribution of the surfer now, and the stationary distribution" bars={NAMES.map((x, i) => ({ x, h: now[i], h2: lim[i] }))} />
        </div>
      </div>
      <Readout>
        Bars: where the surfer is after {n} {n === 1 ? "click" : "clicks"}, starting at A. Dots: the stationary distribution. Total variation distance {tv.toFixed(4)}. Ranking: {order.map(([x, v]) => `${x} ${v.toFixed(3)}`).join(", ")}.
      </Readout>
    </Viz>
  );
}
