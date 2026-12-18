"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "folium" | "circle";
const N = 48;

function point(key: Key, i: number): [number, number] {
  if (key === "circle") {
    const th = (2 * Math.PI * i) / N;
    return [5 * Math.cos(th), 5 * Math.sin(th)];
  }
  // Folium x³ + y³ = 9xy: x = 9t/(1 + t³), y = 9t²/(1 + t³), for t in (−0.75, 6).
  const t = -0.7 + (6.7 * i) / N;
  const d = 1 + t ** 3;
  return [(9 * t) / d, (9 * t * t) / d];
}

function slope(key: Key, x: number, y: number): { num: number; den: number } {
  if (key === "circle") return { num: -x, den: y };
  return { num: 3 * y - x * x, den: y * y - 3 * x };
}

/** A point moving on a curve given by an equation, with the tangent from implicit differentiation. */
export function ImplicitTangent() {
  const [key, setKey] = useState<Key>("folium");
  const [i, setI] = useState(20);
  const [x, y] = point(key, i);
  const { num, den } = slope(key, x, y);
  const tiny = 1e-6;
  const vertical = Math.abs(den) < 0.05 && Math.abs(num) > tiny;
  const undefinedHere = Math.abs(den) < 0.05 && Math.abs(num) < 0.05;
  const m = num / den;
  const L = 2;
  const formula = key === "folium" ? "y′ = (3y − x²)/(y² − 3x)" : "y′ = −x/y";
  return (
    <Viz label="tangent lines by implicit differentiation">
      <Controls>
        <Choice label="Curve" value={key} onChange={(k) => { setKey(k); setI(k === "circle" ? 6 : 20); }} options={[{ value: "folium", label: "x³ + y³ = 9xy (folium)" }, { value: "circle", label: "x² + y² = 25 (circle)" }]} />
      </Controls>
      <Controls>
        <Stepper label="move" value={i} min={0} max={N} onChange={setI} />
      </Controls>
      <p className="mono-line">
        point ({fmt(x, 3)}, {fmt(y, 3)}) · {formula} · <span className="hot">slope {undefinedHere ? "undefined (0/0)" : vertical ? "vertical" : fmt(m, 4)}</span>
      </p>
      <Plot xmin={-6.5} xmax={6.5} ymin={-6.5} ymax={6.5} width={380} height={380} label={`The curve ${key === "folium" ? "x³ + y³ = 9xy" : "x² + y² = 25"} with its tangent line at (${fmt(x, 3)}, ${fmt(y, 3)}).`}>
        {(s) => {
          const pts: string[] = [];
          for (let k = 0; k <= 600; k++) {
            const [px, py] = key === "circle" ? point(key, (k / 600) * N) : (() => { const t = -0.75 + (7.5 * k) / 600; const d = 1 + t ** 3; return [(9 * t) / d, (9 * t * t) / d] as [number, number]; })();
            if (!Number.isFinite(px) || Math.abs(px) > 20 || Math.abs(py) > 20) continue;
            pts.push(`${pts.length ? "L" : "M"}${s.x(px).toFixed(2)} ${s.y(py).toFixed(2)}`);
          }
          let tangent = null;
          if (!undefinedHere) {
            const dirx = vertical ? 0 : 1 / Math.hypot(1, m);
            const diry = vertical ? 1 : m / Math.hypot(1, m);
            tangent = <line x1={s.x(x - L * dirx)} y1={s.y(y - L * diry)} x2={s.x(x + L * dirx)} y2={s.y(y + L * diry)} stroke="var(--link)" strokeWidth={2} />;
          }
          return (
            <>
              <path d={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth={2.2} />
              {tangent}
              <circle cx={s.x(x)} cy={s.y(y)} r={4.5} fill="var(--link)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {undefinedHere
          ? "At the origin both the numerator and the denominator of the formula vanish. The folium crosses itself here, with two different tangents, so no single slope exists."
          : vertical
            ? "The denominator of the formula is (nearly) zero while the numerator is not: the tangent is vertical, and near here the curve is not the graph of a function of x."
            : Math.abs(m) < 0.03
              ? "The numerator is (nearly) zero: a horizontal tangent."
              : `The slope comes from the implicit formula alone, using both coordinates of the point. No solving for y was needed.`}
      </Readout>
    </Viz>
  );
}
