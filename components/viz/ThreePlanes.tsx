"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Face, Plot3D, planePatch, useView } from "./Plot3D";
import { eliminate, eqn, num, qstr, qzero, rref, toQ } from "./linalg";

const CASES = {
  one: { A: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]], b: [5, -2, 9], label: "one point" },
  triangle: { A: [[1, 1, 1], [2, 0, 3], [3, 1, 4]], b: [2, 5, 6], label: "a triangle" },
  parallel: { A: [[1, 1, 1], [2, 2, 2], [-1, -1, -1]], b: [1, 2, 2], label: "parallel planes" },
} as const;
type Case = keyof typeof CASES;
const COLORS = ["var(--link)", "var(--success)", "var(--error)"];

/** Strang 1.2, figures 1.3 and 1.5: three planes in space, meeting in a point, a line, or nowhere. */
export function ThreePlanes() {
  const [c, setC] = useState<Case>("one");
  const [b3, setB3] = useState<number>(CASES.one.b[2]);
  const { az, el, controls } = useView(40, 20);
  const A = CASES[c].A.map((r) => [...r]);
  const b = [CASES[c].b[0], CASES[c].b[1], b3];
  const aug = toQ(A.map((r, i) => [...r, b[i]]));
  const { U, pivots } = eliminate(aug, 3);
  const rank = pivots.length;
  const bad = U.some((r) => r.slice(0, 3).every(qzero) && !qzero(r[3]));
  let verdict: string;
  if (bad) verdict = "No point lies on all three planes. Elimination ends in an equation 0 = (not 0).";
  else if (rank === 3) {
    const { R } = rref(aug, 3);
    verdict = `The planes meet in one point, (${R.map((r) => qstr(r[3])).join(", ")}).`;
  } else if (rank === 2) verdict = "The planes share a whole line: infinitely many solutions.";
  else verdict = "All three equations describe the same plane: a whole plane of solutions.";
  const r = 4;
  return (
    <Viz label="Three planes in space">
      <Controls>
        <Choice
          label="system"
          value={c}
          onChange={(k: Case) => {
            setC(k);
            setB3(CASES[k].b[2]);
          }}
          options={(Object.keys(CASES) as Case[]).map((k) => ({ value: k, label: CASES[k].label }))}
        />
        <Stepper label="b₃" value={b3} min={-12} max={12} onChange={setB3} />
      </Controls>
      <Controls>{controls}</Controls>
      <p className="mono-line">
        {A.map((row, i) => (
          <span key={i}>
            <span style={{ color: COLORS[i] }}>
              {eqn(row, ["u", "v", "w"])} = {num(b[i])}
            </span>
            <br />
          </span>
        ))}
      </p>
      <Plot3D range={r} az={az} el={el} axisNames={["u", "v", "w"]} label={`Three planes. ${verdict}`}>
        {(p) => (
          <>
            {A.map((row, i) => {
              const pts = planePatch(row, b[i], r);
              return pts.length ? <Face key={i} p={p} pts={pts} color={COLORS[i]} opacity={0.14} /> : null;
            })}
            {rank === 3 && !bad
              ? (() => {
                  const { R } = rref(aug, 3);
                  const x = R.map((row) => row[3].n / row[3].d);
                  const [X, Y] = p(x[0], x[1], x[2]);
                  return <circle cx={X} cy={Y} r={5} fill="currentColor" />;
                })()
              : null}
          </>
        )}
      </Plot3D>
      <Readout>{`${verdict} Change b₃ to slide the red plane parallel to itself. ${c === "triangle" ? "At b₃ = 7 the triangle closes up into a line." : c === "parallel" ? "The planes are parallel, and the first two are the same plane. At b₃ = −1 the third one joins them." : "In this case every b₃ gives one point: the third plane always cuts the line where the first two meet."}`}</Readout>
    </Viz>
  );
}
