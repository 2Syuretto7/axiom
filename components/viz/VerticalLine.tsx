"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Shape = "parabola" | "cubic" | "vee" | "circle" | "side";

const NAMES: Record<Shape, string> = {
  parabola: "y = x² − 3",
  cubic: "y = x³ − 3x",
  vee: "y = |x − 1|",
  circle: "x² + y² = 9",
  side: "x = y²",
};

/** Heights where the vertical line x = a meets the chosen curve. */
function meets(shape: Shape, a: number): number[] {
  if (shape === "parabola") return [a * a - 3];
  if (shape === "cubic") return [a ** 3 - 3 * a];
  if (shape === "vee") return [Math.abs(a - 1)];
  if (shape === "circle") {
    if (Math.abs(a) > 3) return [];
    const h = Math.sqrt(9 - a * a);
    return h === 0 ? [0] : [h, -h];
  }
  if (a < 0) return [];
  const h = Math.sqrt(a);
  return h === 0 ? [0] : [h, -h];
}

/** Slide a vertical line across a curve and count where it meets it. */
export function VerticalLine() {
  const [shape, setShape] = useState<Shape>("circle");
  const [a, setA] = useState(0);
  const ys = meets(shape, a);
  const fails: Record<Shape, string> = {
    parabola: "",
    cubic: "",
    vee: "",
    circle: "x = 0 meets it at (0, 3) and (0, −3)",
    side: "x = 1 meets it at (1, 1) and (1, −1)",
  };
  const isGraph = fails[shape] === "";
  const n = ys.length;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Curve"
          value={shape}
          onChange={setShape}
          options={(Object.keys(NAMES) as Shape[]).map((k) => ({ value: k, label: NAMES[k] }))}
        />
      </Controls>
      <Controls>
        <Stepper label="Line x =" value={a} min={-5} max={5} step={0.25} onChange={setA} format={fmt} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-5} ymax={5} width={400} height={400} label={`The curve ${NAMES[shape]} and the vertical line x = ${fmt(a)}, meeting it at ${n} point${n === 1 ? "" : "s"}.`}>
        {(s) => (
          <>
            {shape === "parabola" ? <path d={curve((x) => x * x - 3, -5, 5, s)} fill="none" stroke="var(--link)" strokeWidth={2.5} /> : null}
            {shape === "cubic" ? <path d={curve((x) => x ** 3 - 3 * x, -5, 5, s, 400)} fill="none" stroke="var(--link)" strokeWidth={2.5} /> : null}
            {shape === "vee" ? <path d={curve((x) => Math.abs(x - 1), -5, 5, s)} fill="none" stroke="var(--link)" strokeWidth={2.5} /> : null}
            {shape === "circle" ? <circle cx={s.x(0)} cy={s.y(0)} r={Math.abs(s.x(3) - s.x(0))} fill="none" stroke="var(--link)" strokeWidth={2.5} /> : null}
            {shape === "side" ? (
              <path
                d={Array.from({ length: 161 }, (_, i) => -4 + i * 0.05)
                  .map((y, i) => `${i ? "L" : "M"}${s.x(y * y).toFixed(2)} ${s.y(y).toFixed(2)}`)
                  .join(" ")}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
            ) : null}
            <line x1={s.x(a)} x2={s.x(a)} y1={s.y(-5)} y2={s.y(5)} stroke={n > 1 ? "var(--error)" : "currentColor"} strokeWidth={1.5} strokeDasharray="5 4" />
            {ys
              .filter((y) => Math.abs(y) <= 5)
              .map((y) => (
                <circle key={y} cx={s.x(a)} cy={s.y(y)} r={6} fill={n > 1 ? "var(--error)" : "var(--text)"} />
              ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        meeting points: <span className="hot">{n}</span>
        {n ? ` · ${ys.map((y) => `(${fmt(a)}, ${fmt(y)})`).join(", ")}` : ""}
      </p>
      <Readout>
        {n > 1
          ? `Two meeting points above x = ${fmt(a)}: this curve is not the graph of a function.`
          : isGraph
            ? `Every vertical line meets ${NAMES[shape]} exactly once: it is the graph of a function with domain all of ℝ.`
            : n === 1
              ? `This line meets the curve once, but others meet it twice (${fails[shape]}). Keep sliding.`
              : `This line misses the curve: ${fmt(a)} would not be in the domain. Keep sliding.`}
      </Readout>
    </Viz>
  );
}
