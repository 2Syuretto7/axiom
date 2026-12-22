"use client";

import { useRef, useState, type PointerEvent } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const block = (n: number): [number, number] => {
  const m = Math.floor(Math.log2(n));
  const k = n - 2 ** m;
  return [k / 2 ** m, (k + 1) / 2 ** m];
};
const shrink = (n: number): [number, number] => [0, 1 / n];
const thrown = (() => {
  const u = rng(21);
  const s = Array.from({ length: 400 }, () => u());
  return (n: number): [number, number] => [s[n] * (1 - 1 / n), s[n] * (1 - 1 / n) + 1 / n];
})();
const S: Record<string, { at: (n: number) => [number, number]; say: string }> = {
  "a block that sweeps": { at: block, say: "In every round the block passes over each outcome once. So the values never stay at 0." },
  "a block that shrinks to the left": { at: shrink, say: "Every outcome except 0 is left behind for good." },
  "blocks thrown at random": { at: thrown, say: "The lengths 1/n have an infinite sum, so each outcome is hit again and again." },
};

/** Ross and Peköz, section 1.9: X_n = 1 on a block of outcomes, else 0. In probability to 0; but at a fixed outcome? */
export function WanderingBlocks() {
  const [kind, setKind] = useState("a block that sweeps");
  const [n, setN] = useState(16);
  const [w, setW] = useState(0.3);
  const ref = useRef<SVGSVGElement>(null);
  const { at, say } = S[kind];
  const rows = Array.from({ length: n }, (_, i) => at(i + 1));
  const h = 260 / n;
  const hits = rows.map(([a, b], i) => (w >= a && w < b ? i + 1 : 0)).filter((k) => k > 0);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setW(Math.min(0.999, Math.max(0.001, ((e.clientX - r.left) / r.width) * 1.04 - 0.02)));
  };
  return (
    <Viz label="where is the variable equal to 1?">
      <Choice label="sequence" options={Object.keys(S).map((k) => ({ value: k, label: k }))} value={kind} onChange={setKind} />
      <Controls>
        <Stepper label="rows" value={Math.round(Math.log2(n))} min={3} max={8} format={(v) => String(2 ** v)} onChange={(v) => setN(2 ** v)} />
      </Controls>
      <svg ref={ref} viewBox="-10 0 520 280" role="img" aria-label="Each row shows the outcomes at which X_n equals one; a vertical line marks one outcome" onPointerDown={move} onPointerMove={(e) => { if (e.buttons) move(e); }} style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto", touchAction: "none", cursor: "ew-resize" }}>
        <rect x={0} y={5} width={500} height={260} fill="none" stroke="currentColor" opacity={0.4} />
        {rows.map(([a, b], i) => (
          <rect key={i} x={a * 500} width={Math.max(1, (b - a) * 500)} y={5 + i * h + 0.1 * h} height={0.8 * h} fill={w >= a && w < b ? "var(--error)" : "var(--link)"} opacity={0.7} />
        ))}
        <line x1={w * 500} x2={w * 500} y1={0} y2={270} stroke="var(--error)" strokeWidth={1.5} />
      </svg>
      <Readout>
        Row n shows the outcomes with value 1; tap or drag to move the red line. In the last row the probability of a 1 is {(rows[n - 1][1] - rows[n - 1][0]).toFixed(4)}. At the outcome {w.toFixed(3)} the value is 1 for n = {hits.length > 14 ? `${hits.slice(0, 14).join(", ")}, …` : hits.join(", ") || "none of these"}. {say}
      </Readout>
    </Viz>
  );
}
