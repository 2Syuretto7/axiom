"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Munkres section 1, Theorem 1.3 and Spivak problem 1-10: a 2 by 2 matrix A carries the unit cube of the sup norm, {|x| ≤ 1}, to a parallelogram, and |Ax| ≤ 2|A| |x|. The readout compares the largest |Ax| on the cube with the bound 2|A|. */
export function MatrixStretch() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(-1);
  const [c, setC] = useState(1);
  const [d, setD] = useState(1);
  const map = (x: number, y: number): [number, number] => [a * x + b * y, c * x + d * y];
  const corners: [number, number][] = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  const img = corners.map(([x, y]) => map(x, y));
  const sup = (p: [number, number]) => Math.max(Math.abs(p[0]), Math.abs(p[1]));
  // The sup norm of Ax is convex in x, so its maximum on the cube is at a corner.
  const best = Math.max(...img.map(sup));
  const normA = Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d));
  const R = Math.max(3, Math.ceil(best + 1));
  const poly = (pts: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }) => pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  return (
    <Viz label="How far a matrix can stretch">
      <Controls>
        <Stepper label="a₁₁" value={a} min={-3} max={3} onChange={setA} />
        <Stepper label="a₁₂" value={b} min={-3} max={3} onChange={setB} />
        <Stepper label="a₂₁" value={c} min={-3} max={3} onChange={setC} />
        <Stepper label="a₂₂" value={d} min={-3} max={3} onChange={setD} />
      </Controls>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label={`The unit cube of the sup norm and its image under the matrix with rows (${a}, ${b}) and (${c}, ${d}).`}>
        {(s) => (
          <>
            <polygon points={poly([[-best, -best], [best, -best], [best, best], [-best, best]], s)} fill="none" stroke="var(--error)" strokeDasharray="4 4" />
            <polygon points={poly(corners, s)} fill="currentColor" opacity={0.12} stroke="currentColor" />
            <polygon points={poly(img, s)} fill="var(--link)" opacity={0.25} stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`The grey square is {|x| ≤ 1}; the blue parallelogram is its image. The largest |Ax| on the square is ${fmt(best, 3)} (the dashed square), reached at a corner. The bound of Theorem 1.3 with m = 2 is 2|A| = ${fmt(2 * normA, 3)}${best === 2 * normA ? ", and here it is reached exactly." : "."} The determinant ${fmt(a * d - b * c, 3)} is the factor by which areas change.`}
      </Readout>
    </Viz>
  );
}
