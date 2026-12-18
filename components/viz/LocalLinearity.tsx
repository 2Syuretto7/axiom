"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "sin" | "abs" | "cbrt" | "cusp";
const cbrt = (x: number) => Math.sign(x) * Math.abs(x) ** (1 / 3);
const FN: Record<Key, { name: string; f: (x: number) => number; a: number; slope?: number; kind: string }> = {
  sq: { name: "x² at a = 1", f: (x) => x * x, a: 1, slope: 2, kind: "smooth" },
  sin: { name: "sin x at a = 0.5", f: Math.sin, a: 0.5, slope: Math.cos(0.5), kind: "smooth" },
  abs: { name: "|x| at a = 0 (corner)", f: Math.abs, a: 0, kind: "corner" },
  cbrt: { name: "∛x at a = 0 (vertical tangent)", f: cbrt, a: 0, kind: "vertical" },
  cusp: { name: "x^(2/3) at a = 0 (cusp)", f: (x) => cbrt(x) ** 2, a: 0, kind: "cusp" },
};

/** Zoom in on a point of a graph: smooth graphs straighten into their tangent line; corners and cusps never do. */
export function LocalLinearity() {
  const [key, setKey] = useState<Key>("sq");
  const [z, setZ] = useState(0);
  const F = FN[key];
  const w = 2 / 4 ** z;
  const a = F.a;
  const fa = F.f(a);
  const right = (F.f(a + w) - fa) / w;
  const left = (fa - F.f(a - w)) / w;
  // Vertical window: for steep graphs follow the curve, otherwise keep the aspect ratio.
  const span = Math.max(w, Math.abs(F.f(a + w) - fa), Math.abs(F.f(a - w) - fa)) * 1.15;
  const tangent = F.slope;
  return (
    <Viz label="zooming in on a graph">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setZ(0); }} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="zoom" value={z} min={0} max={7} onChange={setZ} format={(n) => `×${4 ** n}`} />
      </Controls>
      <p className="mono-line">
        window: x from {fmt(a - w, 6)} to {fmt(a + w, 6)} · slope over left half {fmt(left, 4)} · over right half {fmt(right, 4)}
      </p>
      <Plot xmin={a - w} xmax={a + w} ymin={fa - span} ymax={fa + span} width={420} height={320} label={`Graph of ${F.name}, zoomed in by a factor of ${4 ** z}.`}>
        {(s) => (
          <>
            {tangent !== undefined ? (
              <line x1={s.x(a - w)} y1={s.y(fa - tangent * w)} x2={s.x(a + w)} y2={s.y(fa + tangent * w)} stroke="var(--link)" strokeWidth={1.6} strokeDasharray="6 5" />
            ) : null}
            <path d={curve(F.f, a - w, a + w, s, 600)} fill="none" stroke="currentColor" strokeWidth={2.4} />
            <circle cx={s.x(a)} cy={s.y(fa)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {F.kind === "smooth"
          ? z === 0
            ? "Zoom in. The dashed line is the tangent."
            : `The two half-slopes are ${fmt(left, 4)} and ${fmt(right, 4)}, closing in on the tangent slope ${fmt(tangent ?? 0, 4)}. The graph is becoming indistinguishable from its tangent line: it is locally linear.`
          : F.kind === "corner"
            ? "However far you zoom, you see the same V, with slope −1 on the left and 1 on the right. No single line fits, so there is no derivative at 0."
            : F.kind === "vertical"
              ? `The half-slopes are ${fmt(left, 2)} and ${fmt(right, 2)}, growing without bound as you zoom: the graph straightens, but into a vertical line, which has no slope. No derivative at 0.`
              : `The half-slopes are ${fmt(left, 2)} and ${fmt(right, 2)}: huge and of opposite signs. Both branches arrive vertically, making a cusp. No derivative at 0.`}
      </Readout>
    </Viz>
  );
}
