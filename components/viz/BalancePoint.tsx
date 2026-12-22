"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Ross 4.3 and Blitzstein and Hwang 4.1: expectation as the point at which a loaded rod balances, with the standard deviation marked. */
export function BalancePoint() {
  const [w, setW] = useState([0, 3, 1, 1, 0, 0, 0, 2, 0]);
  const [pivot, setPivot] = useState(6);
  const total = w.reduce((a, b) => a + b, 0);
  const mean = w.reduce((a, b, i) => a + b * i, 0) / total;
  const second = w.reduce((a, b, i) => a + b * i * i, 0) / total;
  const variance = Math.max(0, second - mean * mean);
  const sd = Math.sqrt(variance);
  const c = pivot / 2;
  const torque = w.reduce((a, b, i) => a + b * (i - c), 0) / total;
  const tilt = Math.max(-9, Math.min(9, torque * 6));
  const X = (v: number) => 40 + v * 55;
  const change = (i: number, by: number) => {
    const v = [...w];
    v[i] = Math.max(0, Math.min(6, v[i] + by));
    if (v.some((t) => t > 0)) setW(v);
  };
  return (
    <Viz label="where does it balance?">
      <Controls>
        <Stepper label="support at" value={pivot} min={0} max={16} onChange={setPivot} format={(v) => (v / 2).toFixed(1)} />
        <button type="button" className="viz-button" onClick={() => setPivot(Math.round(mean * 2))}>
          support near E(X)
        </button>
      </Controls>
      <svg viewBox="0 0 520 190" role="img" aria-label="A rod with weights at the values of X, resting on a support" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        <g transform={`rotate(${tilt} ${X(c)} 130)`}>
          <line x1={X(-0.4)} x2={X(8.4)} y1={130} y2={130} stroke="currentColor" strokeWidth={2} />
          {w.map((k, i) =>
            Array.from({ length: k }, (_, j) => <rect key={`${i}-${j}`} x={X(i) - 14} y={130 - 17 * (j + 1)} width={28} height={15} fill="var(--link)" opacity={0.8} />),
          )}
          <line x1={X(mean - sd)} x2={X(mean + sd)} y1={136} y2={136} stroke="var(--success)" strokeWidth={4} />
          <circle cx={X(mean)} cy={136} r={5} fill="var(--error)" />
        </g>
        <path d={`M ${X(c)} 131 l 11 24 l -22 0 Z`} fill="currentColor" opacity={0.7} />
        {w.map((_, i) => (
          <text key={i} x={X(i)} y={182} fontSize={12} textAnchor="middle" fill="currentColor">
            {i}
          </text>
        ))}
      </svg>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 4, width: "95%", maxWidth: 495, margin: "0 auto 8px" }}>
        {w.map((k, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <button type="button" className="viz-button" style={{ padding: "2px 0" }} aria-label={`More weight at ${i}`} onClick={() => change(i, 1)}>
              +
            </button>
            <button type="button" className="viz-button" style={{ padding: "2px 0" }} aria-label={`Less weight at ${i}`} disabled={k === 0} onClick={() => change(i, -1)}>
              −
            </button>
          </div>
        ))}
      </div>
      <Readout>
        Each block is a probability of 1/{total}. E(X) = {mean.toFixed(3)} (red dot), and the rod {Math.abs(torque) < 0.02 ? "balances" : torque > 0 ? "tips to the right" : "tips to the left"} on the support at {c.toFixed(1)}. E(X²) = {second.toFixed(3)}, so Var(X) = {second.toFixed(3)} − {mean.toFixed(3)}² ={" "}
        {variance.toFixed(3)} and the standard deviation (green, to either side) is {sd.toFixed(3)}.
      </Readout>
    </Viz>
  );
}
