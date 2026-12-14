"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Handle, Stage, f, type Pt } from "./geo";

type Kind = "one" | "shift" | "flip" | "place";

/** Several rulers on one line: the coordinates change, the distance |a − b| does not. */
export function Ruler() {
  const [A, setA] = useState<Pt>({ x: -3, y: 0 });
  const [B, setB] = useState<Pt>({ x: 2.5, y: 0 });
  const [kind, setKind] = useState<Kind>("one");
  const dir = B.x >= A.x ? 1 : -1;
  const r = (x: number) =>
    kind === "one" ? x : kind === "shift" ? x + 3 : kind === "flip" ? 5 - x : (x - A.x) * dir;
  const a = r(A.x);
  const b = r(B.x);
  const ticks: number[] = [];
  for (let v = -8; v <= 8; v += 1) ticks.push(v);
  const onLine = (p: Pt) => ({ x: p.x, y: 0 });
  const name =
    kind === "one" ? "ruler 1" : kind === "shift" ? "ruler 2, which adds 3" : kind === "flip" ? "ruler 3, which reads 5 − x" : "a ruler placed with A at 0 and B on the positive side";
  return (
    <Viz>
      <Controls>
        <Choice
          label="Ruler"
          value={kind}
          onChange={setKind}
          options={[
            { value: "one", label: "Ruler 1" },
            { value: "shift", label: "Ruler 2" },
            { value: "flip", label: "Ruler 3" },
            { value: "place", label: "Place at A" },
          ]}
        />
      </Controls>
      <Stage xmin={-8.5} xmax={8.5} ymin={-1.6} ymax={1.4} width={540} label={`A line with points A and B; using ${name}, A reads ${f(a)} and B reads ${f(b)}`}>
        {(s) => (
          <>
            <line x1={s.x(-8.5)} x2={s.x(8.5)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeWidth={1.5} />
            {ticks.map((v) => (
              <g key={v}>
                <line x1={s.x(v)} x2={s.x(v)} y1={s.y(0) - 5} y2={s.y(0) + 5} stroke="currentColor" opacity={0.5} />
                {v % 2 === 0 ? (
                  <text x={s.x(v)} y={s.y(-0.9)} className="geo-small" textAnchor="middle" opacity={0.7}>
                    {f(r(v), 1)}
                  </text>
                ) : null}
              </g>
            ))}
            <line className="tone-a" x1={s.x(A.x)} x2={s.x(B.x)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" strokeWidth={4} />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={onLine} step={0.5} snap={0.1} labelOffset={{ x: 0, y: -14 }} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={onLine} step={0.5} snap={0.1} labelOffset={{ x: 0, y: -14 }} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        a = {f(a)}, b = {f(b)}, AB = |a − b| = |{f(a)} − {b < 0 ? `(${f(b)})` : f(b)}| = <span className="hot">{f(Math.abs(a - b))}</span>
      </p>
      <Readout>
        With {name}, the coordinates are {f(a)} and {f(b)}. Change the ruler: the numbers change, but the distance stays {f(Math.abs(a - b))}.
      </Readout>
    </Viz>
  );
}
