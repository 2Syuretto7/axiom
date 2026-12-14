"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { AngleMark, Handle, Poly, Stage, angleAt, apart, dist, f, orient, type Pt } from "./geo";

/** In a triangle the longest side faces the largest angle, and each side is shorter than the other two together. */
export function TriangleOrder() {
  const [A, setA] = useState<Pt>({ x: -3.5, y: -1.5 });
  const [B, setB] = useState<Pt>({ x: 3.5, y: -2 });
  const [C, setC] = useState<Pt>({ x: -1, y: 2.5 });
  const flat = Math.abs(orient(A, B, C)) < 0.05;
  const rows = [
    { side: "a = BC", len: dist(B, C), ang: "∠A", deg: angleAt(A, B, C) },
    { side: "b = CA", len: dist(C, A), ang: "∠B", deg: angleAt(B, C, A) },
    { side: "c = AB", len: dist(A, B), ang: "∠C", deg: angleAt(C, A, B) },
  ];
  const big = rows.reduce((m, r, i) => (r.len > rows[m].len ? i : m), 0);
  const bigA = rows.reduce((m, r, i) => (r.deg > rows[m].deg ? i : m), 0);
  const others = rows.filter((_, i) => i !== big).reduce((t, r) => t + r.len, 0);
  const keep = (others: Pt[]) => (p: Pt) => apart(p, others, 0.6);
  return (
    <Viz>
      <Stage xmin={-5} xmax={5} ymin={-3.5} ymax={4} width={440} label={`Triangle ABC. The longest side is ${rows[big].side.slice(0, 1)} and the largest angle is ${rows[bigA].ang}.`}>
        {(s) => (
          <>
            <Poly pts={[A, B, C]} s={s} fill="currentColor" opacity={0.06} />
            <AngleMark v={A} a={B} b={C} s={s} r={20} cls={bigA === 0 ? "tone-a" : ""} />
            <AngleMark v={B} a={C} b={A} s={s} r={20} cls={bigA === 1 ? "tone-a" : ""} />
            <AngleMark v={C} a={A} b={B} s={s} r={20} cls={bigA === 2 ? "tone-a" : ""} />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={keep([B, C])} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={keep([A, C])} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={keep([A, B])} />
          </>
        )}
      </Stage>
      <table className="viz-table">
        <thead>
          <tr>
            <th>Side</th>
            <th>Length</th>
            <th>Opposite angle</th>
            <th>Measure</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.side} className={i === big ? "now" : ""}>
              <td>{r.side}</td>
              <td className={`num ${i === big ? "hot" : ""}`}>{f(r.len)}</td>
              <td>{r.ang}</td>
              <td className={`num ${i === bigA ? "hot" : ""}`}>{f(r.deg, 1)}°</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        longest side {f(rows[big].len)} &lt; other two together {f(others)}
      </p>
      <Readout>
        {flat
          ? "The three points are almost on one line: the triangle has nearly collapsed, and the longest side nearly equals the other two together."
          : `The longest side is ${rows[big].side.slice(0, 1)}, and the largest angle, ${rows[bigA].ang}, is the one facing it.`}
      </Readout>
    </Viz>
  );
}
