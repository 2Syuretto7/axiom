"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";

const NAMES = ["A", "B", "C", "D"];
const PRESETS: [string, number[]][] = [
  ["all alike", [1, 1, 1, 1]],
  ["½, ¼, ⅛, ⅛", [8, 4, 2, 2]],
  ["nearly certain", [40, 1, 1, 1]],
  ["two only", [5, 5, 0, 0]],
];

/** Ross, section 9.3: the surprise of each outcome, and the entropy as its average. */
export function EntropySliders() {
  const [w, setW] = useState([8, 4, 2, 2]);
  const total = w.reduce((a, b) => a + b, 0);
  const p = w.map((v) => v / total);
  const s = p.map((v) => (v > 0 ? -Math.log2(v) : 0));
  const h = p.reduce((a, v, i) => a + v * s[i], 0);
  const set = (i: number, v: number) => {
    const next = w.map((x, j) => (j === i ? v : x));
    if (next.some((x) => x > 0)) setW(next);
  };
  return (
    <Viz label="surprise, weighed by probability">
      <Controls>
        {NAMES.map((n, i) => (
          <Stepper key={n} label={`weight of ${n}`} value={w[i]} min={0} max={40} onChange={(v) => set(i, v)} />
        ))}
      </Controls>
      <Controls>
        {PRESETS.map(([name, v]) => (
          <button key={name} type="button" className="viz-button" onClick={() => setW(v)}>
            {name}
          </button>
        ))}
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <div style={{ flex: "1 1 220px" }}>
          <Bars width={260} height={170} max={1} label="Probabilities" bars={p.map((v, i) => ({ x: `${NAMES[i]}: ${v.toFixed(3)}`, h: v }))} />
        </div>
        <div style={{ flex: "1 1 220px" }}>
          <Bars width={260} height={170} max={6} label="Surprise in bits" bars={s.map((v, i) => ({ x: p[i] > 0 ? `${v.toFixed(2)} bits` : "never", h: v, hot: true }))} />
        </div>
      </div>
      <Readout>
        Left: the probabilities. Right: how surprising each outcome is, −log₂ p. The entropy is the average surprise: {p.map((v, i) => (v > 0 ? `${v.toFixed(3)} · ${s[i].toFixed(2)}` : "")).filter(Boolean).join(" + ")} = {h.toFixed(3)} bits. The greatest possible with four outcomes is 2.
      </Readout>
    </Viz>
  );
}
