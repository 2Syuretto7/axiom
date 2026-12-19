"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const POP = 100000;
const fmt = (x: number) => Math.round(x).toLocaleString("en-IN");
const PREV = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 8000, 10000, 20000];

/** Rosen 7.3, Example 2: a diagnostic test, counted in a population of 100,000. */
export function BayesTest() {
  const [pi, setPi] = useState(0);
  const prev = PREV[pi];
  const [sens, setSens] = useState(990); // per mille
  const [spec, setSpec] = useState(995); // per mille
  const pF = prev / POP;
  const ill = POP * pF;
  const well = POP - ill;
  const truePos = ill * (sens / 1000);
  const falsePos = well * (1 - spec / 1000);
  const trueNeg = well * (spec / 1000);
  const falseNeg = ill * (1 - sens / 1000);
  const post = truePos / (truePos + falsePos || 1);
  const postNeg = trueNeg / (trueNeg + falseNeg || 1);
  const share = truePos + falsePos > 0 ? truePos / (truePos + falsePos) : 0;
  return (
    <Viz label="what a positive test means">
      <Controls>
        <Stepper label="have the disease, per 100,000" value={pi} min={0} max={PREV.length - 1} onChange={setPi} format={(v) => fmt(PREV[v])} />
      </Controls>
      <Controls>
        <Stepper label="p(positive | ill)" value={sens} min={500} max={1000} step={5} onChange={setSens} format={(v) => (v / 1000).toFixed(3)} />
        <Stepper label="p(negative | well)" value={spec} min={500} max={1000} step={5} onChange={setSpec} format={(v) => (v / 1000).toFixed(3)} />
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th />
            <th>test positive</th>
            <th>test negative</th>
            <th>total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>ill</th>
            <td className="hot">{fmt(truePos)}</td>
            <td>{fmt(falseNeg)}</td>
            <td>{fmt(ill)}</td>
          </tr>
          <tr>
            <th>well</th>
            <td>{fmt(falsePos)}</td>
            <td>{fmt(trueNeg)}</td>
            <td>{fmt(well)}</td>
          </tr>
        </tbody>
      </table>
      <div style={{ display: "flex", height: 22, maxWidth: 480, margin: "0 auto", border: "1px solid var(--link)" }}>
        <div style={{ width: `${100 * share}%`, background: "var(--error)" }} />
        <div style={{ flex: 1, background: "var(--link)", opacity: 0.35 }} />
      </div>
      <Readout>
        {`Among 100,000 people, about ${fmt(truePos + falsePos)} test positive (the bar): ${fmt(truePos)} who are ill (red) and ${fmt(falsePos)} who are well. So p(ill | positive) = ${fmt(truePos)} / ${fmt(truePos + falsePos)} ≈ ${post.toPrecision(3)}, and p(well | negative) ≈ ${postNeg.toPrecision(7)}. Bayes' theorem is this table divided by the population. When the disease is rare, the few false positives from the huge healthy group swamp the true positives.`}
      </Readout>
    </Viz>
  );
}
