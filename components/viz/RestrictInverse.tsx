"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "sin" | "cos" | "tan";
const P = Math.PI;
const FN: Record<Key, { name: string; f: (x: number) => number; pieces: { a: number; b: number; label: string; good: boolean }[] }> = {
  sq: {
    name: "(x − 1)²",
    f: (x) => (x - 1) ** 2,
    pieces: [
      { a: -2, b: 4, label: "all of [−2, 4]", good: false },
      { a: 1, b: 4, label: "[1, 4]", good: true },
      { a: -2, b: 1, label: "[−2, 1]", good: true },
      { a: 0, b: 2.5, label: "[0, 2.5]", good: false },
    ],
  },
  sin: {
    name: "sin x",
    f: Math.sin,
    pieces: [
      { a: -P, b: P, label: "[−π, π]", good: false },
      { a: -P / 2, b: P / 2, label: "[−π/2, π/2]", good: true },
      { a: P / 2, b: (3 * P) / 2, label: "[π/2, 3π/2]", good: true },
      { a: 0, b: P, label: "[0, π]", good: false },
    ],
  },
  cos: {
    name: "cos x",
    f: Math.cos,
    pieces: [
      { a: -P, b: P, label: "[−π, π]", good: false },
      { a: 0, b: P, label: "[0, π]", good: true },
      { a: -P / 2, b: P / 2, label: "[−π/2, π/2]", good: false },
    ],
  },
  tan: {
    name: "tan x",
    f: Math.tan,
    pieces: [
      { a: -P + 0.01, b: P - 0.01, label: "(−π, π)", good: false },
      { a: -P / 2 + 0.01, b: P / 2 - 0.01, label: "(−π/2, π/2)", good: true },
    ],
  },
};

/** Restrict a function to a piece of its domain, test it with a horizontal line, and reflect it in y = x. */
export function RestrictInverse() {
  const [key, setKey] = useState<Key>("sin");
  const [pi, setPi] = useState(0);
  const [h, setH] = useState(0.5);
  const F = FN[key];
  const piece = F.pieces[Math.min(pi, F.pieces.length - 1)];
  const g = (x: number) => (x >= piece.a && x <= piece.b ? F.f(x) : NaN);
  // Count crossings of y = h by the restricted graph.
  let hits = 0;
  const N = 4000;
  let prev = g(piece.a) - h;
  if (Math.abs(prev) < 1e-9) hits++;
  for (let i = 1; i <= N; i++) {
    const x = piece.a + ((piece.b - piece.a) * i) / N;
    const v = g(x) - h;
    if (Math.abs(v) < 1e-9) hits++;
    else if (prev * v < 0 && Math.abs(v - prev) < 5) hits++;
    prev = v;
  }
  const L = 4;
  return (
    <Viz label="restrict, then reflect">
      <Controls>
        <Choice
          label="Function"
          value={key}
          onChange={(k) => {
            setKey(k);
            setPi(0);
          }}
          options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))}
        />
      </Controls>
      <Controls>
        <Choice
          label="Domain"
          value={String(Math.min(pi, F.pieces.length - 1))}
          onChange={(v) => setPi(Number(v))}
          options={F.pieces.map((p, i) => ({ value: String(i), label: p.label }))}
        />
        <Stepper label="line y =" value={h} min={-2} max={3} step={0.25} onChange={setH} format={fmt} />
      </Controls>
      <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={420} height={420} label={`${F.name} restricted to ${piece.label}, its reflection in y = x dashed, and the horizontal line y = ${fmt(h)}, which meets the restricted graph ${hits} times.`}>
        {(s) => (
          <>
            <line x1={s.x(-L)} y1={s.y(-L)} x2={s.x(L)} y2={s.y(L)} stroke="currentColor" opacity={0.3} strokeDasharray="2 4" />
            <path d={curve(F.f, -L, L, s, 800, 50, 5)} fill="none" stroke="currentColor" strokeWidth={1.5} opacity={0.2} />
            <path d={curve(g, piece.a, piece.b, s, 800, 50, 5)} fill="none" stroke="var(--link)" strokeWidth={2.8} />
            <path
              d={(() => {
                let d = "";
                let pen = false;
                for (let i = 0; i <= 800; i++) {
                  const x = piece.a + ((piece.b - piece.a) * i) / 800;
                  const y = F.f(x);
                  if (!Number.isFinite(y) || Math.abs(y) > 50) {
                    pen = false;
                    continue;
                  }
                  d += `${pen ? "L" : "M"}${s.x(y).toFixed(2)} ${s.y(x).toFixed(2)} `;
                  pen = true;
                }
                return d;
              })()}
              fill="none"
              stroke="var(--error)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <line x1={s.x(-L)} x2={s.x(L)} y1={s.y(h)} y2={s.y(h)} stroke="var(--success)" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <Readout>
        {`The line y = ${fmt(h)} meets the bold piece ${hits} time${hits === 1 ? "" : "s"}. `}
        {piece.good
          ? `On ${piece.label} the function is one-to-one, so the dashed mirror image in y = x is the graph of a function: the inverse.`
          : `On ${piece.label} some horizontal line meets the graph more than once, so the dashed mirror image fails the vertical line test: no inverse function. Choose a smaller piece.`}
      </Readout>
    </Viz>
  );
}
