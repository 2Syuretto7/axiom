"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, sampled, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const R = 2;
const KINDS: Record<string, { label: string; lo: (x: number, e: number) => number; hi: (x: number, e: number) => number }> = {
  usual: { label: "|x − y| < ε", lo: (x, e) => x - e, hi: (x, e) => x + e },
  cube: { label: "|x³ − y³| < ε", lo: (x, e) => Math.cbrt(x ** 3 - e), hi: (x, e) => Math.cbrt(x ** 3 + e) },
  tail: { label: "x = y, or both > a", lo: (x, e) => (x > 2 - 2 * e ? 2 - 2 * e : x), hi: (x, e) => (x > 2 - 2 * e ? R : x) },
};
const clip = (v: number) => Math.min(R, Math.max(-R, v));
const diag = (p: Pt): Pt => { const t = clip((p.x + p.y) / 2); return { x: t, y: t }; };
/** Surroundings of the diagonal, and their slices. */
export function SurroundingStrips() {
  const [kind, setKind] = useState("usual");
  const [k, setK] = useState(5);
  const [m, setM] = useState(1);
  const [x, setX] = useState(0.8);
  const e = k / 10;
  const K = KINDS[kind];
  const eps = kind === "tail" ? e : e * m;
  const [lo, hi] = [clip(K.lo(x, eps)), clip(K.hi(x, eps))];
  const a = 2 - 2 * e;
  return (
    <Viz label="surroundings of the diagonal">
      <Controls>
        <Choice label="kind of nearness" options={Object.keys(KINDS).map((v) => ({ value: v, label: KINDS[v].label }))} value={kind} onChange={setKind} />
        <Stepper label={kind === "tail" ? "a" : "ε"} value={k} min={1} max={10} onChange={setK} format={(v) => (kind === "tail" ? 2 - v / 5 : v / 10).toFixed(1)} />
        <Stepper label="steps in D" value={m} min={1} max={3} onChange={setM} />
      </Controls>
      <Stage xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={430} label="The square of pairs with a surrounding of the diagonal">
        {(s) => (
          <>
            {kind === "tail"
              ? <Poly pts={[{ x: a, y: a }, { x: R, y: a }, { x: R, y: R }, { x: a, y: R }]} s={s} cls="tone-a" fill="currentColor" opacity={0.25} width={1} />
              : <Poly pts={[...sampled((t) => clip(K.hi(t, eps)), -R, R, 400), ...sampled((t) => clip(K.lo(t, eps)), -R, R, 400).reverse()]} s={s} cls="tone-a" fill="currentColor" opacity={0.25} width={1} />}
            <Poly pts={[{ x: -R, y: -R }, { x: R, y: -R }, { x: R, y: R }, { x: -R, y: R }]} s={s} width={1.5} />
            <Seg a={{ x: -R, y: -R }} b={{ x: R, y: R }} s={s} width={kind === "tail" ? 3 : 1.4} />
            <Seg a={{ x, y: lo }} b={{ x, y: Math.max(hi, lo + 0.03) }} s={s} cls="tone-c" width={5} />
            <Seg a={{ x, y: -R }} b={{ x, y: R }} s={s} cls="tone-c" width={0.8} dash="3 4" />
            <Handle p={{ x, y: x }} s={s} name="x" onMove={(p) => setX(diag(p).x)} constrain={diag} />
          </>
        )}
      </Stage>
      <Readout>{`${["D", "D ∘ D", "D ∘ D ∘ D"][m - 1]}[x] is the slice over x = ${x.toFixed(2)}: ${hi - lo < 1e-9 ? "only the point x itself" : `from ${lo.toFixed(2)} to ${hi.toFixed(2)}`}. ${kind === "tail" ? "Two steps in D are again a step in D." : kind === "cube" ? "Far out the slices are short, near 0 they are long." : "All slices have the same length, apart from the edge."}`}</Readout>
    </Viz>
  );
}
