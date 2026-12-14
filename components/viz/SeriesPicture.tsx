"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Mode = "arith" | "geom";
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (k: number) => String(k).split("").map((c) => SUP[Number(c)]).join("");
const xp = (k: number) => (k === 0 ? "1" : k === 1 ? "x" : `x${sup(k)}`);

/** Two pictures behind the two sums: Gauss's two staircases, and the shift-and-subtract of a geometric sum. */
export function SeriesPicture() {
  const [mode, setMode] = useState<Mode>("arith");
  const [n, setN] = useState(6);
  const [x, setX] = useState(2);
  return (
    <Viz>
      <Controls>
        <Choice
          label="Which sum"
          value={mode}
          onChange={setMode}
          options={[
            { value: "arith", label: "1 + 2 + … + n" },
            { value: "geom", label: "1 + x + … + xⁿ⁻¹" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="n" value={n} min={1} max={mode === "arith" ? 12 : 7} step={1} onChange={setN} />
        {mode === "geom" ? <Stepper label="x" value={x} min={-3} max={3} step={0.5} onChange={setX} format={(v) => fmt(v)} /> : null}
      </Controls>
      {mode === "arith" ? <Staircases n={n} /> : <ShiftSubtract n={Math.min(n, 7)} x={x} />}
    </Viz>
  );
}

function Staircases({ n }: { n: number }) {
  const cell = Math.min(28, Math.floor(300 / (n + 1)));
  const W = n * cell;
  const H = (n + 1) * cell;
  const total = (n * (n + 1)) / 2;
  return (
    <>
      <svg viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={`Two staircases of ${n} columns, one of heights 1 to ${n} and one of heights ${n} down to 1, fit together into a ${n} by ${n + 1} rectangle of ${n * (n + 1)} squares.`} style={{ width: "100%", maxWidth: W + 4 }}>
        {Array.from({ length: n }, (_, i) => {
          const up = i + 1;
          return (
            <g key={i}>
              {Array.from({ length: n + 1 }, (_, j) => (
                <rect
                  key={j}
                  x={i * cell + 1}
                  y={H - (j + 1) * cell + 1}
                  width={cell - 2}
                  height={cell - 2}
                  rx={2}
                  fill={j < up ? "var(--link)" : "var(--success)"}
                  opacity={j < up ? 0.85 : 0.45}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <p className="mono-line">
        <span className="tone-a">1 + 2 + … + {n}</span> + <span className="tone-b">{n} + … + 2 + 1</span> = {n} columns of {n + 1} = {n * (n + 1)}
      </p>
      <p className="mono-line">
        1 + 2 + … + {n} = {n}·{n + 1}/2 = <span className="hot">{total}</span>
      </p>
      <Readout>
        The blue staircase is 1 + 2 + … + {n}; the green one is the same sum turned upside down. Together they fill a {n} by {n + 1} rectangle, so one staircase is half of {n * (n + 1)}, which is {total}.
      </Readout>
    </>
  );
}

function ShiftSubtract({ n, x }: { n: number; x: number }) {
  const box = 40;
  const W = (n + 1) * box + 60;
  const H = 2 * box + 24;
  const S = x === 1 ? n : (x ** n - 1) / (x - 1);
  const direct = Array.from({ length: n }, (_, k) => x ** k).reduce((p, q) => p + q, 0);
  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`S = 1 + x + up to x to the ${n - 1}; x times S = x + up to x to the ${n}. All but the first term of S and the last term of xS line up and cancel, so S − xS = 1 − x to the ${n}.`} style={{ width: "100%", maxWidth: W }}>
        <text x={4} y={box / 2 + 6} className="geo-label">
          S
        </text>
        <text x={4} y={box + 24 + box / 2 + 6} className="geo-label">
          xS
        </text>
        {Array.from({ length: n }, (_, k) => {
          const inner = k >= 1;
          return (
            <g key={`s${k}`}>
              <rect x={50 + k * box + 2} y={2} width={box - 4} height={box - 4} rx={4} fill={inner ? "var(--text-faint)" : "var(--link)"} opacity={inner ? 0.18 : 0.3} />
              <text x={50 + k * box + box / 2} y={box / 2 + 5} textAnchor="middle" className="geo-small">
                {xp(k)}
              </text>
            </g>
          );
        })}
        {Array.from({ length: n }, (_, k) => {
          const inner = k + 1 <= n - 1;
          return (
            <g key={`t${k}`}>
              <rect x={50 + (k + 1) * box + 2} y={box + 24 + 2} width={box - 4} height={box - 4} rx={4} fill={inner ? "var(--text-faint)" : "var(--success)"} opacity={inner ? 0.18 : 0.35} />
              <text x={50 + (k + 1) * box + box / 2} y={box + 24 + box / 2 + 5} textAnchor="middle" className="geo-small">
                {xp(k + 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mono-line">
        S − xS = <span className="tone-a">1</span> − <span className="tone-b">{xp(n)}</span>, so S = (1 − {xp(n)}) / (1 − x)
      </p>
      <p className="mono-line">
        {x === 1 ? (
          <>x = 1: every term is 1, so S = {n} (the formula would divide by 0)</>
        ) : (
          <>
            x = {fmt(x)}: (1 − {fmt(x ** n)}) / (1 − {fmt(x)}) = <span className="hot">{fmt(S)}</span>
          </>
        )}
      </p>
      <Readout>
        The grey boxes appear in both rows and cancel when the second row is subtracted from the first. Only the first box of S and the last box of xS survive. Adding the {n} terms one by one gives {fmt(direct)}, the same.
      </Readout>
    </>
  );
}
