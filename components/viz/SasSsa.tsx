"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { AngleMark, Circ, Dot, Label, Poly, Seg, Stage, add, f, scale, type Pt } from "./geo";

/** Build a triangle from three parts: SAS always gives exactly one; SSA can give none, one or two. */
export function SasSsa() {
  const [mode, setMode] = useState<"sas" | "ssa">("sas");
  const [c, setC] = useState(6);
  const [A, setA] = useState(40);
  const [b, setB] = useState(5);
  const [a, setAa] = useState(4.5);
  const t = (A * Math.PI) / 180;
  const u = { x: Math.cos(t), y: Math.sin(t) };
  const PA: Pt = { x: 0, y: 0 };
  const PB: Pt = { x: c, y: 0 };
  let tips: Pt[] = [];
  if (mode === "sas") tips = [scale(u, b)];
  else {
    const disc = a * a - c * c * Math.sin(t) ** 2;
    if (disc >= -1e-9) {
      const r = Math.sqrt(Math.max(0, disc));
      const ts = Math.abs(r) < 1e-9 ? [c * Math.cos(t)] : [c * Math.cos(t) + r, c * Math.cos(t) - r];
      tips = ts.filter((x) => x > 1e-6).map((x) => scale(u, x));
    }
  }
  const n = tips.length;
  const verdict =
    mode === "sas"
      ? "Two sides and the angle between them fix the triangle: there is exactly one."
      : n === 0
        ? "No triangle: the circle of radius BC about B never reaches the ray from A."
        : n === 1
          ? "Exactly one triangle this time."
          : "Two different triangles share these three parts. SSA does not fix a triangle.";
  return (
    <Viz>
      <Controls>
        <Choice
          label="Data"
          value={mode}
          onChange={setMode}
          options={[
            { value: "sas", label: "Side, angle, side" },
            { value: "ssa", label: "Side, side, angle" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="AB" value={c} min={2} max={8} step={0.5} onChange={setC} format={(v) => f(v)} />
        <Stepper label="∠A" value={A} min={10} max={170} step={5} onChange={setA} format={(v) => `${v}°`} />
        {mode === "sas" ? (
          <Stepper label="AC" value={b} min={1} max={8} step={0.5} onChange={setB} format={(v) => f(v)} />
        ) : (
          <Stepper label="BC" value={a} min={0.5} max={9} step={0.5} onChange={setAa} format={(v) => f(v)} />
        )}
      </Controls>
      <Stage xmin={-4} xmax={11} ymin={-2.5} ymax={8} width={480} label={`${verdict} AB is ${f(c)} and angle A is ${A} degrees.`}>
        {(s) => (
          <>
            <Seg a={PA} b={add(PA, scale(u, 14))} s={s} width={1} dash="4 4" cls="faint-line" />
            {mode === "ssa" ? <Circ c={PB} r={a} s={s} dash="3 5" cls="faint-line" /> : null}
            {tips.map((C, i) => (
              <Poly key={i} pts={[PA, PB, C]} s={s} cls={i === 0 ? "tone-a" : "tone-b"} fill="currentColor" opacity={0.12} />
            ))}
            {tips.map((C, i) => (
              <Label key={`l${i}`} p={C} s={s} dy={-10}>
                {n === 2 ? `C${i + 1}` : "C"}
              </Label>
            ))}
            <AngleMark v={PA} a={PB} b={add(PA, u)} s={s} r={22} />
            <Dot p={PA} s={s} name="A" offset={{ x: -10, y: 16 }} />
            <Dot p={PB} s={s} name="B" offset={{ x: 10, y: 16 }} />
          </>
        )}
      </Stage>
      <Readout>{verdict}</Readout>
    </Viz>
  );
}
