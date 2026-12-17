"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const lin = (r: number) => (r === 0 ? "x" : `(x ${r > 0 ? "−" : "+"} ${fmt(Math.abs(r))})`);

/** f(x) = (x − r) / ((x − s)(x − t)): walls where the bottom vanishes, unless the top cancels them into holes. */
export function RationalGraph() {
  const [r, setR] = useState(1);
  const [s1, setS1] = useState(-2);
  const [s2, setS2] = useState(3);
  const f = (x: number) => {
    if (x === s1 || x === s2) return NaN;
    return (x - r) / ((x - s1) * (x - s2));
  };
  const poles = Array.from(new Set([s1, s2]));
  const walls = poles.filter((p) => p !== r || (s1 === s2 && p === r));
  const holes = poles.filter((p) => p === r && s1 !== s2);
  // The simplified value at a hole: (x − r)/((x − r)(x − other)) = 1/(x − other).
  const holeY = (p: number) => {
    const other = p === s1 ? s2 : s1;
    return 1 / (p - other);
  };
  const formula = `f(x) = ${lin(r)} / (${lin(s1)}${s1 === s2 ? "²" : lin(s2)})`.replace("/ ((", "/ (").replace("))", ")");
  const zeroShown = !poles.includes(r);
  return (
    <Viz>
      <Controls>
        <Stepper label="Top zero r" value={r} min={-5} max={5} onChange={setR} format={fmt} />
        <Stepper label="Bottom zero s" value={s1} min={-5} max={5} onChange={setS1} format={fmt} />
        <Stepper label="Bottom zero t" value={s2} min={-5} max={5} onChange={setS2} format={fmt} />
      </Controls>
      <p className="mono-line">
        <span className="hot">f(x) = (x − r) / ((x − s)(x − t))</span> · r = {fmt(r)}, s = {fmt(s1)}, t = {fmt(s2)}
      </p>
      <Plot xmin={-7} xmax={7} ymin={-5} ymax={5} width={460} height={360} label={`Graph of ${formula}. Vertical asymptotes at ${walls.map(fmt).join(" and ") || "none"}; holes at ${holes.map(fmt).join(" and ") || "none"}.`}>
        {(s) => (
          <>
            {walls.map((w) => (
              <line key={w} x1={s.x(w)} x2={s.x(w)} y1={s.y(-5)} y2={s.y(5)} stroke="var(--error)" strokeDasharray="5 4" />
            ))}
            <path d={curve(f, -7, 7, s, 1400, 40, 8)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            {holes.map((h) => (
              <circle key={h} cx={s.x(h)} cy={s.y(holeY(h))} r={5} fill="var(--canvas)" stroke="var(--link)" strokeWidth={2} />
            ))}
            {zeroShown ? <circle cx={s.x(r)} cy={s.y(0)} r={5} fill="var(--success)" /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">
        walls: {walls.length ? walls.map((w) => `x = ${fmt(w)}`).join(", ") : "none"} · holes: {holes.length ? holes.map((h) => `(${fmt(h)}, ${fmt(holeY(h))})`).join(", ") : "none"} · far away: y → 0
      </p>
      <Readout>
        {holes.length
          ? `The factor x ${r > 0 ? "−" : "+"} ${fmt(Math.abs(r))} cancels, so x = ${fmt(holes[0])} is a hole, a single missing point, and not a wall.`
          : s1 === s2 && r === s1
            ? `One factor cancels, but (x − r)/(x − r)² is 1/(x − r), whose bottom still vanishes: x = ${fmt(r)} remains a wall.`
            : s1 === s2
              ? `The bottom is a square, so it is positive on both sides of x = ${fmt(s1)}, and the graph shoots off the same way on both sides.`
            : `The bottom vanishes at ${fmt(s1)} and ${fmt(s2)} and the top does not, so both are walls. The top has degree 1 and the bottom degree 2, so far away the graph creeps towards the x-axis.`}
      </Readout>
    </Viz>
  );
}
