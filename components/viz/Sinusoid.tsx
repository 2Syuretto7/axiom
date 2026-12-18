"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const SHIFTS = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
const piText = (k: number) => {
  if (k === 0) return "0";
  const s = k < 0 ? "−" : "";
  const a = Math.abs(k);
  const map: Record<number, string> = { 0.25: "π/4", 0.5: "π/2", 0.75: "3π/4", 1: "π" };
  return s + map[a];
};

/** y = A·f(B(x − α)) + C for f = sin or cos, over the faint graph of f itself. */
export function Sinusoid() {
  const [fn, setFn] = useState<"sin" | "cos">("sin");
  const [A, setA] = useState(2);
  const [B, setB] = useState(1);
  const [ai, setAi] = useState(4);
  const [C, setC] = useState(0);
  const alpha = SHIFTS[ai] * Math.PI;
  const base = fn === "sin" ? Math.sin : Math.cos;
  const g = (x: number) => A * base(B * (x - alpha)) + C;
  const period = (2 * Math.PI) / Math.abs(B);
  const formula = `y = ${A === 1 ? "" : A === -1 ? "−" : fmt(A)}${fn}(${B === 1 ? "" : fmt(B)}${alpha === 0 ? "x" : `(x ${alpha > 0 ? "−" : "+"} ${piText(Math.abs(SHIFTS[ai]))})`})${C === 0 ? "" : ` ${C > 0 ? "+" : "−"} ${fmt(Math.abs(C))}`}`;
  const X = 2 * Math.PI;
  return (
    <Viz label="a sine wave's four knobs">
      <Controls>
        <Choice
          label="Function"
          value={fn}
          onChange={setFn}
          options={[
            { value: "sin", label: "sin" },
            { value: "cos", label: "cos" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="A" value={A} min={-3} max={3} step={0.5} onChange={(v) => setA(v === 0 ? (A > 0 ? -0.5 : 0.5) : v)} format={fmt} />
        <Stepper label="B" value={B} min={0.5} max={4} step={0.5} onChange={setB} format={fmt} />
        <Stepper label="α" value={ai} min={0} max={SHIFTS.length - 1} onChange={setAi} format={(i) => piText(SHIFTS[i])} />
        <Stepper label="C" value={C} min={-2} max={2} step={0.5} onChange={setC} format={fmt} />
      </Controls>
      <p className="mono-line">
        <span className="hot">{formula}</span>
      </p>
      <Plot xmin={-X} xmax={X} ymin={-5} ymax={5} width={520} height={320} label={`Faint: y = ${fn} x. Bold: ${formula}.`}>
        {(s) => (
          <>
            <path d={curve(base, -X, X, s, 600)} fill="none" stroke="currentColor" strokeWidth={2} opacity={0.25} />
            <line x1={s.x(-X)} x2={s.x(X)} y1={s.y(C)} y2={s.y(C)} stroke="var(--success)" strokeDasharray="5 4" />
            <line x1={s.x(alpha)} x2={s.x(alpha)} y1={s.y(-5)} y2={s.y(5)} stroke="currentColor" opacity={0.35} strokeDasharray="3 3" />
            {alpha + period <= X ? (
              <line x1={s.x(alpha)} x2={s.x(alpha + period)} y1={s.y(-4.6)} y2={s.y(-4.6)} stroke="var(--link)" strokeWidth={3} />
            ) : null}
            <path d={curve(g, -X, X, s, 800)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            {[-2, -1, 1, 2].map((k) => (
              <text key={k} x={s.x(k * Math.PI)} y={s.y(0) + 16} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
                {k === 1 ? "π" : k === -1 ? "−π" : k === 2 ? "2π" : "−2π"}
              </text>
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`Amplitude |A| = ${fmt(Math.abs(A))}: it swings ${fmt(Math.abs(A))} above and below the midline y = ${fmt(C)} (dashed), between ${fmt(C - Math.abs(A))} and ${fmt(C + Math.abs(A))}. Period 2π/B = ${fmt(period)} (the bar along the bottom). Shift α = ${piText(SHIFTS[ai])}: one cycle starts at the dotted line instead of at 0.${A < 0 ? " A negative A also flips the wave upside down." : ""}`}
      </Readout>
    </Viz>
  );
}
