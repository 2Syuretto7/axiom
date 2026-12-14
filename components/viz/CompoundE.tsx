"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve } from "./plot";

const NS = [1, 2, 3, 4, 6, 12, 52, 365, 8760, 525600];
const NAMES = ["yearly", "half-yearly", "every 4 months", "quarterly", "every 2 months", "monthly", "weekly", "daily", "hourly", "every minute"];

/** (1 + 1/n)^n climbing towards e, and the base whose graph leaves (0, 1) with gradient exactly 1. */
export function CompoundE() {
  const [mode, setMode] = useState<"compound" | "slope">("compound");
  const [i, setI] = useState(3);
  const [a, setA] = useState(2);
  const vals = NS.map((n) => (1 + 1 / n) ** n);
  const W = 460;
  const H = 260;
  const pad = { l: 36, r: 10, t: 10, b: 60 };
  const bw = (W - pad.l - pad.r) / NS.length;
  const Y = (v: number) => H - pad.b - ((v - 1.8) / (2.8 - 1.8)) * (H - pad.t - pad.b);
  const k = Math.log(a);
  return (
    <Viz>
      <Controls>
        <Choice
          label="Show"
          value={mode}
          onChange={setMode}
          options={[
            { value: "compound", label: "Compounding" },
            { value: "slope", label: "Gradient at 0" },
          ]}
        />
      </Controls>
      {mode === "compound" ? (
        <>
          <Controls>
            <Stepper label="Compound" value={i} min={0} max={NS.length - 1} onChange={setI} format={(v) => NAMES[v]} />
          </Controls>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Compounding ${NAMES[i]}, n = ${NS[i]}: ₹1 grows to ${vals[i].toFixed(6)}. The dashed line is e.`} style={{ width: "100%", maxWidth: W }}>
            {[2, 2.25, 2.5, 2.75].map((v) => (
              <g key={v}>
                <line x1={pad.l} x2={W - pad.r} y1={Y(v)} y2={Y(v)} stroke="currentColor" opacity={0.08} />
                <text x={pad.l - 4} y={Y(v) + 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>
                  {v}
                </text>
              </g>
            ))}
            {vals.map((v, j) =>
              j <= i ? (
                <g key={j}>
                  <rect x={pad.l + j * bw + 4} y={Y(v)} width={bw - 8} height={Y(1.8) - Y(v)} fill={j === i ? "var(--link)" : "currentColor"} opacity={j === i ? 0.9 : 0.25} />
                  <text x={pad.l + j * bw + bw / 2} y={H - pad.b + 14} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.7}>
                    {NS[j] >= 1000 ? `${NS[j] / 1000}k` : NS[j]}
                  </text>
                </g>
              ) : null,
            )}
            <line x1={pad.l} x2={W - pad.r} y1={Y(Math.E)} y2={Y(Math.E)} stroke="var(--success)" strokeDasharray="6 4" strokeWidth={1.5} />
            <text x={W - pad.r} y={Y(Math.E) - 6} fontSize={11} textAnchor="end" fill="var(--success)">
              e = 2.718281…
            </text>
            <text x={(W + pad.l) / 2} y={H - 18} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
              n, the number of compoundings in the year
            </text>
          </svg>
          <p className="mono-line">
            (1 + 1/{NS[i]})^{NS[i]} = <span className="hot">{vals[i].toFixed(6)}</span> · short of e by {(Math.E - vals[i]).toFixed(6)}
          </p>
          <Readout>
            Compounding {NAMES[i]}, ₹1 at 100% grows to ₹{vals[i].toFixed(4)}. {i === NS.length - 1 ? "Even compounding every minute leaves it just short of e: the amounts climb, but never past it." : "Compound more often: the amount climbs, but more and more slowly."}
          </Readout>
        </>
      ) : (
        <>
          <Controls>
            <Stepper label="Base a" value={a} min={1.5} max={4} step={0.02} onChange={setA} format={(v) => v.toFixed(2)} />
          </Controls>
          <Plot xmin={-2} xmax={2} ymin={-1} ymax={5} width={420} height={360} label={`y = ${a.toFixed(2)}^x leaves (0, 1) with gradient ${k.toFixed(3)}. The faint line has gradient 1.`}>
            {(s) => (
              <>
                <path d={curve((x) => 1 + x, -2, 2, s)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" opacity={0.45} />
                <path d={curve((x) => 1 + k * x, -2, 2, s)} fill="none" stroke="var(--success)" strokeWidth={1.5} />
                <path d={curve((x) => a ** x, -2, 2, s)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
                <circle cx={s.x(0)} cy={s.y(1)} r={5} fill="var(--text)" />
              </>
            )}
          </Plot>
          <p className="mono-line">
            gradient of {a.toFixed(2)}^x at 0 = <span className="hot">{k.toFixed(3)}</span>
          </p>
          <Readout>
            {Math.abs(k - 1) < 0.006
              ? `Found it: a = ${a.toFixed(2)} is as close to e = 2.71828… as this control allows, and its graph leaves (0, 1) along the line y = 1 + x.`
              : `The green line touches the curve at (0, 1) with gradient ${k.toFixed(3)}, which is ${k < 1 ? "less" : "more"} than 1. Try a ${k < 1 ? "larger" : "smaller"} base.`}
          </Readout>
        </>
      )}
    </Viz>
  );
}
