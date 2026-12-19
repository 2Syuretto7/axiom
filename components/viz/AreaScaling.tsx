"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Shape = "square" | "triangle" | "disc";
const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));
const f2 = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return r < 0 ? `−${-r}` : String(r);
};

function outline(shape: Shape): [number, number][] {
  if (shape === "square")
    return [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
  if (shape === "triangle")
    return [
      [-1, -0.5],
      [1.5, 0],
      [0, 1.5],
    ];
  return Array.from({ length: 72 }, (_, i) => [
    Math.cos((i * Math.PI) / 36),
    Math.sin((i * Math.PI) / 36),
  ]);
}

function shoelace(p: [number, number][]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i];
    const [x1, y1] = p[(i + 1) % p.length];
    s += x0 * y1 - x1 * y0;
  }
  return s / 2;
}

/** Lay 3.3 (theorem 10), Strang 4.4 (volume), Treil 3.1: a linear map multiplies every area by |det A|. */
export function AreaScaling() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(-1);
  const [d, setD] = useState(1);
  const [shape, setShape] = useState<Shape>("disc");
  const det = a * d - b * c;
  const T = ([x, y]: [number, number]): [number, number] => [
    a * x + b * y,
    c * x + d * y,
  ];
  const S = outline(shape);
  const TS = S.map(T);
  const areaS = shape === "disc" ? Math.PI : Math.abs(shoelace(S));
  const areaTS =
    shape === "disc" ? Math.PI * Math.abs(det) : Math.abs(shoelace(TS));
  const R = Math.max(
    3,
    ...TS.flatMap(([x, y]) => [Math.abs(x), Math.abs(y)]).map((v) =>
      Math.ceil(v + 0.5),
    ),
  );
  const fill =
    det > 0 ? "var(--link)" : det < 0 ? "var(--error)" : "currentColor";
  const pts = (
    p: [number, number][],
    s: { x: (v: number) => number; y: (v: number) => number },
  ) => p.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  const grid: [number, number][][] = [];
  for (let i = -R; i < R; i++)
    for (let j = -R; j < R; j++)
      grid.push([T([i, j]), T([i + 1, j]), T([i + 1, j + 1]), T([i, j + 1])]);

  return (
    <Viz label="A linear map multiplies every area by |det A|">
      <Controls>
        <Choice
          label="shape"
          value={shape}
          onChange={setShape}
          options={[
            { value: "disc", label: "unit disc" },
            { value: "square", label: "unit square" },
            { value: "triangle", label: "triangle" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-3}
          max={3}
          onChange={setA}
          format={sgn}
        />
        <Stepper
          label="b"
          value={b}
          min={-3}
          max={3}
          onChange={setB}
          format={sgn}
        />
        <Stepper
          label="c"
          value={c}
          min={-3}
          max={3}
          onChange={setC}
          format={sgn}
        />
        <Stepper
          label="d"
          value={d}
          min={-3}
          max={3}
          onChange={setD}
          format={sgn}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="a shape and its image under A"
        >
          {(s) => (
            <>
              {det !== 0 &&
                grid.map((g, i) => (
                  <polygon
                    key={i}
                    points={pts(g, s)}
                    fill="none"
                    stroke="currentColor"
                    opacity={0.12}
                  />
                ))}
              <polygon
                points={pts(S, s)}
                fill="none"
                stroke="currentColor"
                strokeDasharray="4 4"
                opacity={0.6}
              />
              <polygon
                points={pts(TS, s)}
                fill={fill}
                fillOpacity={0.22}
                stroke={fill}
                strokeWidth={2}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        dashed: the shape S · filled: its image A(S) · faint: the image of the
        grid of unit squares
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        A = [{sgn(a)} {sgn(b)}; {sgn(c)} {sgn(d)}] · det A = {sgn(det)} · area S
        = {shape === "disc" ? "π" : f2(areaS)} · area A(S) ={" "}
        {shape === "disc"
          ? det === 0
            ? "0"
            : `${Math.abs(det)}π`
          : f2(areaTS)}
      </p>
      <Readout>
        {det === 0
          ? "det A = 0: the whole plane is squashed onto a line (or a point), and every area becomes zero."
          : `Every unit square of the grid goes to a parallelogram of area |det A| = ${Math.abs(det)}, so any shape, which is filled by small squares, has its area multiplied by ${Math.abs(det)}.${det < 0 ? " The determinant is negative, so the map also reverses orientation: the image is a mirror image." : ""}`}
      </Readout>
    </Viz>
  );
}
