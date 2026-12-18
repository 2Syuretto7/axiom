"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "ladder" | "cone";

/** Two linked quantities changing together: a sliding ladder, and a filling conical tank. */
export function RelatedRates() {
  const [key, setKey] = useState<Key>("ladder");
  const [i, setI] = useState(12);
  const W = 420;
  const H = 300;
  if (key === "ladder") {
    const x = Math.min(9.95, i / 2);
    const y = Math.sqrt(100 - x * x);
    const dy = -x / y;
    const k = 26;
    const ox = 60;
    const oy = H - 30;
    return (
      <Viz label="related rates">
        <Controls>
          <Choice label="Situation" value={key} onChange={(v) => { setKey(v); setI(v === "ladder" ? 12 : 4); }} options={[{ value: "ladder", label: "a 10 m ladder sliding, foot moving at 1 m/s" }, { value: "cone", label: "a conical tank filling at 2 m³/min" }]} />
        </Controls>
        <Controls>
          <Stepper label="foot x" value={i} min={1} max={20} onChange={setI} format={(n) => `${fmt(Math.min(9.95, n / 2), 2)} m`} />
        </Controls>
        <p className="mono-line">x² + y² = 100 · x = {fmt(x, 3)} · y = {fmt(y, 3)} · dx/dt = 1 · <span className="hot">dy/dt = −x/y = {fmt(dy, 4)} m/s</span></p>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A ladder with foot ${fmt(x, 2)} metres from the wall and top ${fmt(y, 2)} metres up.`} style={{ width: "100%", maxWidth: W }}>
          <line x1={ox} y1={oy} x2={W - 20} y2={oy} stroke="currentColor" opacity={0.6} />
          <line x1={ox} y1={oy} x2={ox} y2={10} stroke="currentColor" opacity={0.6} strokeWidth={3} />
          <line x1={ox + x * k} y1={oy} x2={ox} y2={oy - y * k} stroke="var(--link)" strokeWidth={4} />
          <line x1={ox + x * k} y1={oy + 12} x2={ox + x * k + 26} y2={oy + 12} stroke="var(--success)" strokeWidth={2} />
          <line x1={ox - 12} y1={oy - y * k} x2={ox - 12} y2={oy - y * k + Math.min(200, -dy * 26)} stroke="var(--error)" strokeWidth={2} />
          <text x={ox + (x * k) / 2} y={oy + 22} fontSize={12} textAnchor="middle" fill="currentColor">x</text>
          <text x={ox - 22} y={oy - (y * k) / 2} fontSize={12} textAnchor="end" fill="currentColor">y</text>
        </svg>
        <Readout>
          {`The foot always moves at 1 m/s (green), but the top's speed (red) is x/y = ${fmt(-dy, 3)} m/s. ${y < 2 ? "Near the ground y is tiny and the top falls very fast." : "Move the foot out: as y shrinks the top speeds up."}`}
        </Readout>
      </Viz>
    );
  }
  const h = i / 2;
  const r = h / 2;
  const dh = 8 / (Math.PI * h * h);
  const k = 40;
  const cx = W / 2;
  const top = 20;
  const tip = top + 6 * k;
  return (
    <Viz label="related rates">
      <Controls>
        <Choice label="Situation" value={key} onChange={(v) => { setKey(v); setI(v === "ladder" ? 12 : 4); }} options={[{ value: "ladder", label: "a 10 m ladder sliding, foot moving at 1 m/s" }, { value: "cone", label: "a conical tank filling at 2 m³/min" }]} />
      </Controls>
      <Controls>
        <Stepper label="depth h" value={i} min={1} max={12} onChange={setI} format={(n) => `${fmt(n / 2, 2)} m`} />
      </Controls>
      <p className="mono-line">V = πh³/12 · dV/dt = 2 · r = h/2 = {fmt(r, 3)} · <span className="hot">dh/dt = 8/(πh²) = {fmt(dh, 4)} m/min</span></p>
      <svg viewBox={`0 0 ${W} ${tip + 20}`} role="img" aria-label={`A cone 6 metres deep with water to depth ${fmt(h, 2)} metres.`} style={{ width: "100%", maxWidth: W }}>
        <path d={`M${cx - 3 * k} ${top} L${cx} ${tip} L${cx + 3 * k} ${top}`} fill="none" stroke="currentColor" strokeWidth={2} />
        <path d={`M${cx - r * k} ${tip - h * k} L${cx} ${tip} L${cx + r * k} ${tip - h * k} Z`} fill="var(--link)" opacity={0.35} />
        <line x1={cx - r * k} x2={cx + r * k} y1={tip - h * k} y2={tip - h * k} stroke="var(--link)" strokeWidth={2} />
      </svg>
      <Readout>
        {`Water arrives at a steady 2 m³/min, but the surface is a disc of area πr² = ${fmt(Math.PI * r * r, 3)} m², so the level rises at 2 ÷ ${fmt(Math.PI * r * r, 3)} = ${fmt(dh, 4)} m/min. The wider the surface, the slower it rises.`}
      </Readout>
    </Viz>
  );
}
