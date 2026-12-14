"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Handle, Label, Poly, Seg, Stage, f, type Pt } from "./geo";

/** Slide the top of a parallelogram along its line: base and height stay, and so does the area. */
export function Shear() {
  const [base, setBase] = useState(4);
  const [h, setH] = useState(3);
  const [T, setT] = useState<Pt>({ x: 2, y: 3 });
  const top = { x: T.x, y: h };
  const A: Pt = { x: 0, y: 0 };
  const B: Pt = { x: base, y: 0 };
  const C: Pt = { x: top.x + base, y: h };
  const D: Pt = top;
  const tri = [A, B, D];
  return (
    <Viz>
      <Controls>
        <Stepper label="Base" value={base} min={1} max={6} step={0.5} onChange={setBase} format={(v) => f(v)} />
        <Stepper label="Height" value={h} min={1} max={5} step={0.5} onChange={setH} format={(v) => f(v)} />
      </Controls>
      <Stage xmin={-7} xmax={13} ymin={-1} ymax={6} width={520} label={`A parallelogram with base ${f(base)} and height ${f(h)}; its area is ${f(base * h)}, and a triangle on the same base with its top corner at D has area ${f((base * h) / 2)}.`}>
        {(s) => (
          <>
            <line x1={s.x(-7)} x2={s.x(13)} y1={s.y(h)} y2={s.y(h)} stroke="currentColor" opacity={0.25} strokeDasharray="4 4" />
            <line x1={s.x(-7)} x2={s.x(13)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" opacity={0.25} strokeDasharray="4 4" />
            <Poly pts={[A, B, { x: base, y: h }, { x: 0, y: h }]} s={s} cls="faint-line" width={1} />
            <Poly pts={[A, B, C, D]} s={s} cls="tone-a" fill="currentColor" opacity={0.14} />
            <Poly pts={tri} s={s} cls="tone-b" fill="currentColor" opacity={0.18} width={1.5} />
            <Seg a={{ x: D.x, y: h }} b={{ x: D.x, y: 0 }} s={s} width={1} dash="3 3" />
            <Label p={{ x: D.x, y: h / 2 }} s={s} dx={-8} anchor="end">
              h = {f(h)}
            </Label>
            <Label p={{ x: base / 2, y: 0 }} s={s} dy={18}>
              b = {f(base)}
            </Label>
            <Handle p={D} s={s} name="D" onMove={(p) => setT({ x: p.x, y: h })} constrain={(p) => ({ x: Math.max(-6.5, Math.min(12.5 - base, p.x)), y: h })} step={0.5} snap={0.1} labelOffset={{ x: 0, y: -14 }} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-a">parallelogram ABCD = b × h = {f(base * h)}</span> · <span className="tone-b">triangle ABD = ½ b × h = {f((base * h) / 2)}</span>
      </p>
      <Readout>Drag D along its line as far as you like. The shapes lean, but the base and the height never change, and neither do the areas.</Readout>
    </Viz>
  );
}
