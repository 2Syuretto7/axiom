"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { normalDraw, phi, Phi, rng } from "./prob";

const WAYS = ["independent", "one random number for both", "as equal as possible", "opposite"];

/** Ross and Peköz, section 2.2: N(0,1) and N(d,1) on one probability space, in four ways. */
export function CouplingOverlap() {
  const [d10, setD] = useState(10);
  const [way, setWay] = useState("as equal as possible");
  const d = d10 / 10;
  const u = rng(4 + d10);
  const draw = (): [number, number] => {
    const z = normalDraw(u);
    if (way === "independent") return [z, d + normalDraw(u)];
    if (way === "one random number for both") return [z, d + z];
    if (way === "opposite") return [z, d - z];
    // the point under the first density stays if it lies under the second one, too; otherwise draw from the rest of the second
    const f = phi(z);
    if (u() * f <= phi(z - d)) return [z, z];
    for (;;) {
      const y = d + normalDraw(u);
      if (u() * phi(y - d) > phi(y)) return [z, y];
    }
  };
  const pts = Array.from({ length: 500 }, draw);
  const equal = pts.filter(([a, b]) => a === b).length;
  const below = pts.filter(([a, b]) => a <= b).length;
  const tv = 2 * Phi(d / 2) - 1;
  return (
    <Viz label="two bells, one space">
      <Choice label="coupling" options={WAYS.map((k) => ({ value: k, label: k }))} value={way} onChange={setWay} />
      <Controls>
        <Stepper label="distance of the means" value={d10} min={0} max={30} step={5} format={(v) => (v / 10).toFixed(1)} onChange={setD} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[-4, 7]} y={[0, 0.45]} width={320} height={230} label="The two densities and the area under both">
            {(s) => (
              <>
                <path d={`${curve((x) => Math.min(phi(x), phi(x - d)), -4, 7, s, 160)} L${s.x(7)} ${s.y(0)} L${s.x(-4)} ${s.y(0)} Z`} fill="var(--success)" opacity={0.3} />
                <path d={curve(phi, -4, 7, s, 160)} fill="none" stroke="var(--link)" strokeWidth={2} />
                <path d={curve((x) => phi(x - d), -4, 7, s, 160)} fill="none" stroke="var(--error)" strokeWidth={2} />
              </>
            )}
          </Chart>
        </div>
        <div style={{ flex: "1 1 260px" }}>
          <Chart x={[-4, 7]} y={[-4, 7]} width={320} height={260} label="Five hundred pairs; points on the diagonal are pairs with equal values">
            {(s) => (
              <>
                <line x1={s.x(-4)} y1={s.y(-4)} x2={s.x(7)} y2={s.y(7)} stroke="currentColor" opacity={0.4} strokeDasharray="4 4" />
                {pts.map(([a, b], i) => (
                  <circle key={i} cx={s.x(a)} cy={s.y(b)} r={2.2} fill={a === b ? "var(--success)" : "var(--link)"} opacity={0.6} />
                ))}
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        The green area is {(1 - tv).toFixed(3)}, so the total variation distance is {tv.toFixed(3)}. Of 500 pairs, {equal} are equal, and in {below} the second is at least as large as the first. No coupling can give equality more often than the green area.
      </Readout>
    </Viz>
  );
}
