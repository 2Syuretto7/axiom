"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Handle, Poly, Stage, f, type Pt } from "./geo";

/** The area of a polygon from the coordinates of its corners, by the shoelace formula. */
export function Shoelace() {
  const [kind, setKind] = useState<"3" | "4" | "5">("4");
  const [pts, setPts] = useState<Pt[]>([
    { x: -4, y: -3 },
    { x: 3, y: -4 },
    { x: 5, y: 2 },
    { x: -1, y: 4 },
    { x: -5, y: 1 },
  ]);
  const n = Number(kind);
  const vs = pts.slice(0, n);
  const terms = vs.map((p, i) => {
    const q = vs[(i + 1) % n];
    return p.x * q.y - q.x * p.y;
  });
  const sum = terms.reduce((t, v) => t + v, 0);
  const grid = (p: Pt) => ({ x: Math.round(p.x), y: Math.round(p.y) });
  const names = "ABCDE";
  // Does any pair of non-adjacent sides cross? Then the formula measures something else.
  const crosses = (() => {
    const segs = vs.map((p, i) => [p, vs[(i + 1) % n]] as const);
    const o = (a: Pt, b: Pt, c: Pt) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
    for (let i = 0; i < n; i++)
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const [p1, p2] = segs[i];
        const [p3, p4] = segs[j];
        if (o(p1, p2, p3) * o(p1, p2, p4) < 0 && o(p3, p4, p1) * o(p3, p4, p2) < 0) return true;
      }
    return false;
  })();
  return (
    <Viz>
      <Controls>
        <Choice
          label="Corners"
          value={kind}
          onChange={setKind}
          options={[
            { value: "3", label: "Triangle" },
            { value: "4", label: "Quadrilateral" },
            { value: "5", label: "Pentagon" },
          ]}
        />
      </Controls>
      <Stage xmin={-7} xmax={7} ymin={-6} ymax={6} width={460} grid axes label={`A polygon with ${n} corners on grid points; the shoelace formula gives area ${f(Math.abs(sum) / 2)}.`}>
        {(s) => (
          <>
            <Poly pts={vs} s={s} cls={crosses ? "tone-c" : "tone-a"} fill="currentColor" opacity={0.14} />
            {vs.map((p, i) => (
              <Handle
                key={i}
                p={p}
                s={s}
                name={names[i]}
                onMove={(q) => setPts((old) => old.map((o, j) => (j === i ? q : o)))}
                constrain={grid}
                step={1}
                snap={1}
              />
            ))}
          </>
        )}
      </Stage>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>corner</th>
            <th>(x, y)</th>
            <th>crosswise product</th>
          </tr>
        </thead>
        <tbody>
          {vs.map((p, i) => (
            <tr key={i}>
              <td>{names[i]}</td>
              <td className="num">
                ({f(p.x)}, {f(p.y)})
              </td>
              <td className="num">{f(terms[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        area = ½ |{f(sum)}| = <span className="hot">{f(Math.abs(sum) / 2)}</span>
      </p>
      <Readout>
        {crosses
          ? "Two sides now cross, so this is not a polygon in our sense, and the formula no longer gives its area: the two loops are counted with opposite signs."
          : `Going round ${names.slice(0, n).split("").join(", ")} ${sum > 0 ? "anticlockwise" : "clockwise"}, the sum is ${f(sum)}; half its size, ${f(Math.abs(sum) / 2)}, is the area. Count the squares to check.`}
      </Readout>
    </Viz>
  );
}
