"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "lens" | "triangle" | "disc";
type Dir = "vertical" | "horizontal";
const REGIONS: Record<Key, { name: string; lo: (x: number) => number; hi: (x: number) => number; left: (y: number) => number; right: (y: number) => number; a: number; b: number; c: number; d: number; vText: string; hText: string }> = {
  lens: {
    name: "x² ≤ y ≤ √x",
    lo: (x) => x * x,
    hi: (x) => Math.sqrt(x),
    left: (y) => y * y,
    right: (y) => Math.sqrt(y),
    a: 0, b: 1, c: 0, d: 1,
    vText: "y from x² to √x", hText: "x from y² to √y",
  },
  triangle: {
    name: "0 ≤ x ≤ y ≤ 1",
    lo: (x) => x,
    hi: () => 1,
    left: () => 0,
    right: (y) => y,
    a: 0, b: 1, c: 0, d: 1,
    vText: "y from x to 1", hText: "x from 0 to y",
  },
  disc: {
    name: "x² + y² ≤ 1",
    lo: (x) => -Math.sqrt(Math.max(0, 1 - x * x)),
    hi: (x) => Math.sqrt(Math.max(0, 1 - x * x)),
    left: (y) => -Math.sqrt(Math.max(0, 1 - y * y)),
    right: (y) => Math.sqrt(Math.max(0, 1 - y * y)),
    a: -1, b: 1, c: -1, d: 1,
    vText: "y from −√(1 − x²) to √(1 − x²)", hText: "x from −√(1 − y²) to √(1 − y²)",
  },
};

/** Munkres section 14 (Theorem 14.4, Fubini's theorem for simple regions): a region between two continuous graphs can be integrated slice by slice. Many regions are simple in both directions, and the limits of the inner integral change when the order is swapped. */
export function SimpleRegion() {
  const [key, setKey] = useState<Key>("lens");
  const [dir, setDir] = useState<Dir>("vertical");
  const [t100, setT] = useState(50);
  const R = REGIONS[key];
  const t = dir === "vertical" ? R.a + ((R.b - R.a) * t100) / 100 : R.c + ((R.d - R.c) * t100) / 100;
  const seg = dir === "vertical" ? { x0: t, y0: R.lo(t), x1: t, y1: R.hi(t) } : { x0: R.left(t), y0: t, x1: R.right(t), y1: t };
  const len = Math.hypot(seg.x1 - seg.x0, seg.y1 - seg.y0);
  const fill = Array.from({ length: 101 }, (_, i) => R.a + ((R.b - R.a) * i) / 100);
  return (
    <Viz label="Slicing a region vertically or horizontally">
      <Controls>
        <Choice<Key> label="Region" value={key} onChange={setKey} options={(Object.keys(REGIONS) as Key[]).map((k) => ({ value: k, label: REGIONS[k].name }))} />
        <Choice<Dir> label="Slices" value={dir} onChange={setDir} options={[{ value: "vertical", label: "vertical (x outside)" }, { value: "horizontal", label: "horizontal (y outside)" }]} />
        <Stepper label={dir === "vertical" ? "x" : "y"} value={t100} min={0} max={100} step={5} onChange={setT} format={() => fmt(t, 2)} />
      </Controls>
      <Plot xmin={-1.15} xmax={1.15} ymin={-1.15} ymax={1.15} width={340} height={340} label={`The region ${R.name} with a ${dir} slice at ${dir === "vertical" ? "x" : "y"} = ${fmt(t, 2)}.`}>
        {(s) => (
          <>
            <path d={`M${fill.map((x) => `${s.x(x)},${s.y(R.hi(x))}`).join("L")}L${[...fill].reverse().map((x) => `${s.x(x)},${s.y(R.lo(x))}`).join("L")}Z`} fill="var(--link)" opacity={0.2} />
            <path d={curve(R.lo, R.a, R.b, s)} fill="none" stroke="var(--link)" />
            <path d={curve(R.hi, R.a, R.b, s)} fill="none" stroke="var(--link)" />
            <line x1={s.x(seg.x0)} y1={s.y(seg.y0)} x2={s.x(seg.x1)} y2={s.y(seg.y1)} stroke="var(--error)" strokeWidth={3} />
          </>
        )}
      </Plot>
      <Readout>{`${dir === "vertical" ? `For x = ${fmt(t, 2)}, the slice runs ${R.vText}` : `For y = ${fmt(t, 2)}, the slice runs ${R.hText}`}: from ${fmt(dir === "vertical" ? seg.y0 : seg.x0, 3)} to ${fmt(dir === "vertical" ? seg.y1 : seg.x1, 3)}, length ${fmt(len, 3)}. The outer variable runs over [${fmt(dir === "vertical" ? R.a : R.c, 0)}, ${fmt(dir === "vertical" ? R.b : R.d, 0)}].`}</Readout>
    </Viz>
  );
}
