"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Act, r1 } from "./gparts";

/** One bent arm, drawn upwards from the centre; `bend` 0 makes it symmetric about its own axis. */
const arm = (bend: number) => `M -6 -14 C ${-10} -40 ${-14 + bend * 26} -70 ${bend * 58} -104 C ${14 + bend * 40} -72 ${10 + bend * 6} -40 6 -14 Z`;

/** Artin 6.4.1: a figure with finitely many symmetries has group Cₙ or Dₙ. */
export function RosetteMaker() {
  const [n, setN] = useState(5);
  const [style, setStyle] = useState<"straight" | "bent" | "alternate">("bent");
  const [turn, setTurn] = useState(0);
  const [flip, setFlip] = useState(false);
  const arms = style === "alternate" ? 2 * n : n;
  const mirrors = style !== "bent";
  const step = 360 / arms;
  const picture = (fill: string, opacity: number) =>
    Array.from({ length: arms }, (_, i) => {
      const bend = style === "bent" ? 0.55 : 0;
      const small = style === "alternate" && i % 2 === 1;
      return <path key={i} d={arm(bend)} transform={`rotate(${r1(i * step * 100) / 100}) scale(${small ? 0.62 : 1})`} fill={fill} fillOpacity={opacity} />;
    });
  // Quarter steps of the symmetry angle, so that most turns do not fit.
  const angle = (turn * 360) / (n * 4);
  const fits = turn % 4 === 0 && (!flip || mirrors);
  const order = mirrors ? 2 * n : n;
  return (
    <Viz label="the symmetries of a rosette">
      <Controls>
        <Stepper label="n" value={n} min={1} max={9} onChange={(v) => {
          setN(v);
          setTurn(0);
        }} />
        <Choice label="Arms" value={style} onChange={setStyle} options={[{ value: "bent", label: "all bent one way" }, { value: "straight", label: "straight" }, { value: "alternate", label: "long and short" }]} />
      </Controls>
      <svg viewBox="-130 -130 260 260" width={300} height={300} role="img" aria-label={`A rosette with ${arms} arms and a copy moved over it; the copy ${fits ? "fits" : "does not fit"}`}>
        {mirrors && Array.from({ length: n }, (_, i) => <line key={i} x1={0} y1={-125} x2={0} y2={125} transform={`rotate(${r1((i * 1800) / n) / 10})`} stroke="var(--error)" strokeOpacity={0.55} strokeDasharray="4 5" />)}
        {picture("currentColor", 0.3)}
        <g transform={`rotate(${r1(angle * 100) / 100})${flip ? " scale(-1, 1)" : ""}`}>{picture("var(--link)", 0.55)}</g>
        <circle r={13} fill="var(--canvas)" stroke="currentColor" />
      </svg>
      <Controls>
        <Act onClick={() => setTurn((t) => (t + 1) % (4 * n))}>Turn the copy a little</Act>
        <Act onClick={() => setFlip((f) => !f)} pressed={flip}>
          Flip the copy over
        </Act>
      </Controls>
      <Readout>
        The copy is {flip ? "flipped and " : ""}turned by {fixAngle(angle)}°: it {fits ? "fits exactly, so this is a symmetry" : flip && !mirrors ? "can never fit once flipped, since the arms now bend the other way" : "does not fit"}. The turns that fit are the multiples of 360°/{n}. {mirrors ? `There ${n === 1 ? "is 1 mirror" : `are ${n} mirrors`} as well (dashed), so the group is D${"₀₁₂₃₄₅₆₇₈₉"[n]}, of order ${order}.` : `There are no mirrors, so the group is C${"₀₁₂₃₄₅₆₇₈₉"[n]}, of order ${order}.`}
      </Readout>
    </Viz>
  );
}
const fixAngle = (a: number) => String(Math.round(a * 10) / 10);
