"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Mode = "two" | "three";

const COLOURS = ["var(--link)", "var(--success)", "var(--error)"];

/** Axler 1C (1.44, 1.46), Hoffman and Kunze 2.2 exercise 9, Halmos §18: lines U₁, U₂ in R² with U₁ ∩ U₂ = {0} give R² = U₁ ⊕ U₂, and every v splits in one way only; a third line keeps the sum equal to R² but makes it no longer direct. */
export function DirectSumLines() {
  const [mode, setMode] = useState<Mode>("two");
  const [t1, setT1] = useState(0);
  const [t2, setT2] = useState(60);
  const [t3, setT3] = useState(120);
  const [vx, setVx] = useState(2);
  const [vy, setVy] = useState(2);
  const [s, setS] = useState(0);

  const dir = (deg: number) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
  const d1 = dir(t1);
  const d2 = dir(t2);
  const d3 = dir(t3);
  const R = 5;

  // Solve a d1 + b d2 = w.
  const solve2 = (p: number[], q: number[], w: number[]) => {
    const det = p[0] * q[1] - p[1] * q[0];
    if (Math.abs(det) < 1e-9) return null;
    return [(w[0] * q[1] - w[1] * q[0]) / det, (p[0] * w[1] - p[1] * w[0]) / det];
  };

  const lines = mode === "two" ? [d1, d2] : [d1, d2, d3];
  const same12 = Math.abs(((t1 - t2) % 180 + 180) % 180) < 1e-9;

  let pieces: number[][] = [];
  let text = "";
  if (mode === "two") {
    const ab = solve2(d1, d2, [vx, vy]);
    if (!ab || same12) {
      text = `U₁ and U₂ are the same line, so U₁ + U₂ is only that line and U₁ ∩ U₂ ≠ {0}. The sum is not all of R², and it is not direct: for a non-zero u on the line, 0 = u + (−u) with u in U₁ and −u in U₂.`;
    } else {
      pieces = [d1.map((x) => ab[0] * x), d2.map((x) => ab[1] * x)];
      text = `v = (${fmt(vx)}, ${fmt(vy)}) = u₁ + u₂ with u₁ = (${fmt(pieces[0][0], 2)}, ${fmt(pieces[0][1], 2)}) in U₁ and u₂ = (${fmt(pieces[1][0], 2)}, ${fmt(pieces[1][1], 2)}) in U₂. The lines meet only at 0, so this is the only way: R² = U₁ ⊕ U₂.`;
    }
  } else {
    // Put s times d3 in U₃ and split the rest between U₁ and U₂.
    const u3 = d3.map((x) => (s / 2) * x);
    const rest = [vx - u3[0], vy - u3[1]];
    const ab = solve2(d1, d2, rest);
    if (!ab || same12) {
      text = `Make U₁ and U₂ different lines to see the effect of a third.`;
    } else {
      pieces = [d1.map((x) => ab[0] * x), d2.map((x) => ab[1] * x), u3];
      const z = solve2(d1, d2, d3)!;
      text = `With ${fmt(s / 2)} on the U₃ direction, v = u₁ + u₂ + u₃ still works, with u₃ = (${fmt(u3[0], 2)}, ${fmt(u3[1], 2)}). Every choice of the U₃ piece gives another splitting, so U₁ + U₂ + U₃ = R² but the sum is not direct. In particular 0 = ${fmt(z[0], 2)}·e₁ + ${fmt(z[1], 2)}·e₂ − e₃ with eᵢ the unit vector on Uᵢ, a non-trivial way to write 0, even though each pair of lines meets only at 0.`;
    }
  }

  return (
    <Viz label="Sums and direct sums of lines in the plane">
      <Controls>
        <Choice
          label="how many lines"
          value={mode}
          onChange={(m: Mode) => setMode(m)}
          options={[
            { value: "two", label: "two lines" },
            { value: "three", label: "three lines" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="U₁ angle" value={t1} min={0} max={165} step={15} onChange={setT1} format={(v) => `${v}°`} />
        <Stepper label="U₂ angle" value={t2} min={0} max={165} step={15} onChange={setT2} format={(v) => `${v}°`} />
        {mode === "three" ? <Stepper label="U₃ angle" value={t3} min={0} max={165} step={15} onChange={setT3} format={(v) => `${v}°`} /> : null}
      </Controls>
      <Controls>
        <Stepper label="v₁" value={vx} min={-4} max={4} onChange={setVx} />
        <Stepper label="v₂" value={vy} min={-4} max={4} onChange={setVy} />
        {mode === "three" ? <Stepper label="U₃ piece" value={s} min={-6} max={6} onChange={setS} format={(v) => fmt(v / 2)} /> : null}
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="lines through the origin and a vector split into pieces along them">
          {(sc) => (
            <>
              {lines.map((d, i) => (
                <line key={i} x1={sc.x(-2 * R * d[0])} y1={sc.y(-2 * R * d[1])} x2={sc.x(2 * R * d[0])} y2={sc.y(2 * R * d[1])} stroke={COLOURS[i]} opacity={0.35} strokeWidth={2} />
              ))}
              {(() => {
                let x = 0;
                let y = 0;
                return pieces.map((p, i) => {
                  const a = <Arrow key={i} s={sc} x0={x} y0={y} x1={x + p[0]} y1={y + p[1]} color={COLOURS[i]} dash="5 4" />;
                  x += p[0];
                  y += p[1];
                  return a;
                });
              })()}
              <Arrow s={sc} x0={0} y0={0} x1={vx} y1={vy} color="currentColor" />
            </>
          )}
        </Plot>
      </div>
      <Readout>{text}</Readout>
    </Viz>
  );
}
