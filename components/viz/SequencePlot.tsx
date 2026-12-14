"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Kind = "arith" | "geom" | "root";
const N = 10;
const CAP = 40;

/** A sequence as dots above 1, 2, 3, ...: arithmetic, geometric, or defined by a rule from the previous term. */
export function SequencePlot() {
  const [kind, setKind] = useState<Kind>("arith");
  const [a, setA] = useState(2);
  const [d, setD] = useState(1.5);
  const [r, setR] = useState(1.5);
  const [x1, setX1] = useState(1);
  const terms: number[] = [];
  if (kind === "arith") for (let n = 1; n <= N; n++) terms.push(a + (n - 1) * d);
  else if (kind === "geom") for (let n = 1; n <= N; n++) terms.push(a * r ** (n - 1));
  else {
    let x = x1;
    for (let n = 1; n <= N; n++) {
      terms.push(x);
      x = (x + 2 / x) / 2;
    }
  }
  const shown = terms.filter((t) => Math.abs(t) <= CAP);
  const lo = Math.min(0, ...shown);
  const hi = Math.max(1, ...shown);
  const ymin = Math.floor(lo) - 1;
  const ymax = Math.ceil(hi) + 1;
  const hidden = terms.length - shown.length;
  const rule =
    kind === "arith"
      ? `aₙ = ${fmt(a)} + (n − 1)·${fmt(d)}`
      : kind === "geom"
        ? `aₙ = ${fmt(a)} · ${fmt(r)}ⁿ⁻¹`
        : `x₁ = ${fmt(x1)}, xₙ₊₁ = (xₙ + 2/xₙ) / 2`;
  let comment = "";
  if (kind === "arith") comment = d > 0 ? `Each term is ${fmt(d)} more than the last: the dots lie on a straight line rising ${fmt(d)} per step.` : d < 0 ? `Each term is ${fmt(-d)} less than the last: the dots lie on a falling straight line.` : "A difference of 0 gives a constant sequence.";
  else if (kind === "geom")
    comment =
      r > 1 && a > 0
        ? `Each term is ${fmt(r)} times the last: the dots climb faster and faster.`
        : r > 0 && r < 1
          ? `Each term is ${fmt(r)} times the last: the dots sink towards 0 but never reach it.`
          : r < 0
            ? "A negative ratio makes the signs alternate: the dots jump from one side of the axis to the other."
            : r === 1
              ? "A ratio of 1 gives a constant sequence."
              : r === 0
                ? "A ratio of 0 is not allowed in a geometric sequence: every term after the first is 0."
                : `Each term is ${fmt(r)} times the last.`;
  else comment = `The terms settle down fast near √2 ≈ 1.41421: the fourth term is already ${terms[3].toFixed(6)}.`;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Kind of sequence"
          value={kind}
          onChange={setKind}
          options={[
            { value: "arith", label: "arithmetic" },
            { value: "geom", label: "geometric" },
            { value: "root", label: "rule" },
          ]}
        />
      </Controls>
      <Controls>
        {kind === "root" ? (
          <Stepper label="x₁" value={x1} min={0.5} max={6} step={0.5} onChange={setX1} format={(v) => fmt(v)} />
        ) : (
          <Stepper label="First term" value={a} min={-4} max={4} step={0.5} onChange={setA} format={(v) => fmt(v)} />
        )}
        {kind === "arith" ? <Stepper label="Difference d" value={d} min={-3} max={3} step={0.5} onChange={setD} format={(v) => fmt(v)} /> : null}
        {kind === "geom" ? <Stepper label="Ratio r" value={r} min={-2} max={2} step={0.25} onChange={setR} format={(v) => fmt(v)} /> : null}
      </Controls>
      <p className="mono-line">{rule}</p>
      <Plot xmin={0} xmax={N + 1} ymin={ymin} ymax={ymax} height={300} label={`The first ${N} terms of the sequence ${rule}: ${terms.map((t) => fmt(t, 3)).join(", ")}.`}>
        {(s) => (
          <>
            {kind === "root" ? <line x1={s.x(0)} x2={s.x(N + 1)} y1={s.y(Math.SQRT2)} y2={s.y(Math.SQRT2)} stroke="var(--success)" strokeDasharray="5 4" /> : null}
            {terms.map((t, i) =>
              Math.abs(t) <= CAP ? (
                <g key={i}>
                  <line x1={s.x(i + 1)} x2={s.x(i + 1)} y1={s.y(0)} y2={s.y(t)} stroke="var(--link)" opacity={0.35} />
                  <circle cx={s.x(i + 1)} cy={s.y(t)} r={5} fill="var(--link)" />
                </g>
              ) : null,
            )}
          </>
        )}
      </Plot>
      <p className="mono-line">{terms.slice(0, 6).map((t) => fmt(t, 4)).join(", ")}, …</p>
      <Readout>
        {comment}
        {hidden > 0 ? ` ${hidden} later ${hidden === 1 ? "term is" : "terms are"} too large to fit in the frame.` : ""}
      </Readout>
    </Viz>
  );
}
