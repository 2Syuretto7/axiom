"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { FullLine, Poly, Stage, f, type Pt } from "./geo";

type Kind = "translate" | "reflect" | "rotate" | "enlarge";
type Mirror = "x" | "y" | "diag";

const FLAG: Pt[] = [
  { x: 1, y: 1 },
  { x: 1, y: 4 },
  { x: 3, y: 3.5 },
  { x: 1.6, y: 3 },
  { x: 2.2, y: 1 },
];

/** Move a flag by a translation, reflection, rotation or enlargement, and read the rule in coordinates. */
export function Transform() {
  const [kind, setKind] = useState<Kind>("reflect");
  const [p, setP] = useState(2);
  const [q, setQ] = useState(-3);
  const [mirror, setMirror] = useState<Mirror>("diag");
  const [turns, setTurns] = useState(1);
  const [k, setK] = useState(-1);
  const map = (pt: Pt): Pt => {
    if (kind === "translate") return { x: pt.x + p, y: pt.y + q };
    if (kind === "reflect") return mirror === "x" ? { x: pt.x, y: -pt.y } : mirror === "y" ? { x: -pt.x, y: pt.y } : { x: pt.y, y: pt.x };
    if (kind === "rotate") {
      let r = pt;
      for (let i = 0; i < turns; i++) r = { x: -r.y, y: r.x };
      return r;
    }
    return { x: k * pt.x, y: k * pt.y };
  };
  const rule =
    kind === "translate"
      ? `(x, y) → (x ${p < 0 ? "−" : "+"} ${Math.abs(p)}, y ${q < 0 ? "−" : "+"} ${Math.abs(q)})`
      : kind === "reflect"
        ? mirror === "x"
          ? "(x, y) → (x, −y)"
          : mirror === "y"
            ? "(x, y) → (−x, y)"
            : "(x, y) → (y, x)"
        : kind === "rotate"
          ? ["(x, y) → (x, y)", "(x, y) → (−y, x)", "(x, y) → (−x, −y)", "(x, y) → (y, −x)"][turns % 4]
          : `(x, y) → (${f(k)}x, ${f(k)}y)`;
  const img = FLAG.map(map);
  const note =
    kind === "enlarge"
      ? `Lengths are multiplied by ${f(Math.abs(k))} and areas by ${f(k * k)}.${k < 0 ? " A negative factor also turns the flag half a turn." : ""}`
      : kind === "reflect"
        ? "Lengths and angles are kept, but the flag is flipped over: it now points the other way round."
        : "Lengths and angles are kept, and the flag is not flipped.";
  return (
    <Viz>
      <Controls>
        <Choice
          label="Transformation"
          value={kind}
          onChange={setKind}
          options={[
            { value: "translate", label: "Translate" },
            { value: "reflect", label: "Reflect" },
            { value: "rotate", label: "Rotate" },
            { value: "enlarge", label: "Enlarge" },
          ]}
        />
      </Controls>
      <Controls>
        {kind === "translate" ? (
          <>
            <Stepper label="p" value={p} min={-6} max={6} onChange={setP} />
            <Stepper label="q" value={q} min={-6} max={6} onChange={setQ} />
          </>
        ) : null}
        {kind === "reflect" ? (
          <Choice
            label="Mirror"
            value={mirror}
            onChange={setMirror}
            options={[
              { value: "x", label: "x-axis" },
              { value: "y", label: "y-axis" },
              { value: "diag", label: "y = x" },
            ]}
          />
        ) : null}
        {kind === "rotate" ? <Stepper label="Quarter turns" value={turns} min={0} max={3} onChange={setTurns} /> : null}
        {kind === "enlarge" ? <Stepper label="k" value={k} min={-2} max={2} step={0.5} onChange={setK} format={(v) => f(v)} /> : null}
      </Controls>
      <Stage xmin={-8} xmax={8} ymin={-8} ymax={8} width={440} grid axes label={`The flag and its image under ${rule}. ${note}`}>
        {(s) => (
          <>
            {kind === "reflect" ? (
              <FullLine a={{ x: 0, y: 0 }} b={mirror === "x" ? { x: 1, y: 0 } : mirror === "y" ? { x: 0, y: 1 } : { x: 1, y: 1 }} s={s} cls="tone-e" width={1.5} dash="6 4" />
            ) : null}
            <Poly pts={FLAG} s={s} fill="currentColor" opacity={0.15} />
            <Poly pts={img} s={s} cls="tone-a" fill="currentColor" opacity={0.25} />
            <circle cx={s.x(FLAG[1].x)} cy={s.y(FLAG[1].y)} r={4} fill="currentColor" />
            <circle className="tone-a" cx={s.x(img[1].x)} cy={s.y(img[1].y)} r={4} fill="currentColor" />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="hot">{rule}</span>
      </p>
      <Readout>{note}</Readout>
    </Viz>
  );
}
