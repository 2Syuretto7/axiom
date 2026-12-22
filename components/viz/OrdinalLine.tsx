"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const BLOCKS = 5;
/** Counting beyond the natural numbers: next, jump over all of them, and the short way down. */
export function OrdinalLine() {
  const [m, setM] = useState(0);
  const [n, setN] = useState(1);
  const [k, setK] = useState(6);
  const [down, setDown] = useState(0);
  const X = (a: number, b: number) => 20 + (a + 1 - 1 / (b * 0.45 + 1)) * 100;
  const show = (a: number, b: number) => (a === 0 ? String(b) : `ω${a > 1 ? `·${a}` : ""}${b ? ` + ${b}` : ""}`);
  const limit = n === 0;
  const least = m === 0 && n === 0;
  const stepDown = () => {
    if (least) return;
    setDown(down + 1);
    if (n > 0) setN(n - 1);
    else {
      setM(m - 1);
      setN(k);
    }
  };
  return (
    <Viz label="beyond the last number">
      <Controls>
        <button type="button" className="choice-option" onClick={() => { setN(n + 1); setDown(0); }}>next</button>
        <button type="button" className="choice-option" disabled={m >= BLOCKS - 1} onClick={() => { setM(m + 1); setN(0); setDown(0); }}>jump past all of these</button>
        <button type="button" className="choice-option" disabled={least} onClick={stepDown}>step down</button>
        <Stepper label="land at" value={k} min={1} max={60} onChange={setK} />
      </Controls>
      <svg viewBox="0 0 540 120" role="img" aria-label={`Ordinals drawn as strokes; the current one is ${show(m, n)}`} style={{ width: "100%", maxWidth: 560 }}>
        {Array.from({ length: BLOCKS }, (_, a) =>
          Array.from({ length: 70 }, (_, b) => {
            const h = 60 / (1 + b * 0.12);
            return <line key={`${a}-${b}`} x1={X(a, b)} x2={X(a, b)} y1={60 - h / 2} y2={60 + h / 2} stroke="currentColor" strokeWidth={b === 0 ? 2 : 1} opacity={b === 0 ? 0.9 : 0.45} />;
          }),
        )}
        {Array.from({ length: BLOCKS }, (_, a) => <text key={a} x={X(a, 0)} y={108} fontSize={12} textAnchor="middle" fill="currentColor">{show(a, 0)}</text>)}
        <line x1={X(m, Math.min(n, 69))} x2={X(m, Math.min(n, 69))} y1={14} y2={96} stroke="var(--link)" strokeWidth={3.5} />
      </svg>
      <Readout>
        You are at {show(m, n)}. {least ? `This is the smallest element. You came down in ${down} steps: every descent ends.` : limit ? `Nothing comes directly before it: below ${show(m, 0)} there are infinitely many elements but no last one. If you step down, you must name the element where you land (“land at”), and it is only finitely many steps above ${show(m - 1, 0)}.` : "It has an immediate predecessor and an immediate successor."}
        {!least && down > 0 ? ` Steps down so far: ${down}.` : ""}
      </Readout>
    </Viz>
  );
}
