"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { qstr, rref, toQ, type Q } from "./linalg";

const E = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );

const PRESETS = {
  reduce: {
    label: "reduce a spanning set",
    vs: [
      [1, 2, -1],
      [3, 6, -3],
      [3, 9, 3],
      [2, 7, 4],
    ],
    names: ["a₁", "a₂", "a₃", "a₄"],
    given: 4,
    intro:
      "These are the four columns of Strang's 3 × 4 matrix. They span C(A). Go through them in order and keep a vector only if it is not a combination of the ones already kept.",
  },
  span: {
    label: "five vectors in R³",
    vs: [
      [1, 0, 1],
      [2, 0, 2],
      [0, 1, 1],
      [1, 1, 2],
      [0, 0, 1],
    ],
    names: ["w₁", "w₂", "w₃", "w₄", "w₅"],
    given: 5,
    intro:
      "Five vectors in R³ cannot be independent. Sift them: the vectors that survive are a basis for the space all five span.",
  },
  extend: {
    label: "extend an independent set",
    vs: [[1, 1, 0, 0], [0, 1, 1, 0], ...E(4)],
    names: ["v₁", "v₂", "e₁", "e₂", "e₃", "e₄"],
    given: 2,
    intro:
      "v₁ and v₂ are independent in R⁴ but do not span it. Put e₁, e₂, e₃, e₄ after them and sift the whole list. v₁ and v₂ are kept because they come first, and the survivors are a basis of R⁴ that contains them.",
  },
  treil: {
    label: "Treil's three vectors in R⁵",
    vs: [[2, -1, 1, 5, -3], [3, -2, 0, 0, 0], [1, 1, 50, -921, 0], ...E(5)],
    names: ["v₁", "v₂", "v₃", "e₁", "e₂", "e₃", "e₄", "e₅"],
    given: 3,
    intro:
      "Treil's exercise: three vectors in R⁵, followed by the five standard vectors. The sifting keeps the three (so they are independent) and adds exactly two of the e's.",
  },
} as const;
type Key = keyof typeof PRESETS;

type Verdict = { keep: true } | { keep: false; coeffs: Q[] };

/** Sift a list: keep each vector that is not in the span of those kept before it (Strang 2L, Lay 4.5 theorem 11, Treil 2.5 proposition 5.4). */
function sift(vs: number[][]) {
  const kept: number[] = [];
  const verdicts: Verdict[] = [];
  for (let k = 0; k < vs.length; k++) {
    const cols = [...kept, k];
    const M = toQ(vs[0].map((_, i) => cols.map((j) => vs[j][i])));
    const { R, pivotCols } = rref(M);
    if (pivotCols.includes(cols.length - 1)) {
      kept.push(k);
      verdicts.push({ keep: true });
    } else {
      // kept columns are independent, so row t of R holds the coefficient of kept[t]
      verdicts.push({
        keep: false,
        coeffs: kept.map((_, t) => R[t][cols.length - 1]),
      });
    }
  }
  return verdicts;
}

function combo(coeffs: Q[], names: string[]) {
  const parts = coeffs
    .map((c, t) => ({ c, name: names[t] }))
    .filter(({ c }) => c.n !== 0)
    .map(({ c, name }, i) => {
      const s = qstr(c);
      const neg = s.startsWith("−") || s.startsWith("-");
      const mag = neg ? s.slice(1) : s;
      const coef = mag === "1" ? "" : mag + " ";
      return `${i === 0 ? (neg ? "−" : "") : neg ? " − " : " + "}${coef}${name}`;
    });
  return parts.length === 0 ? "0" : parts.join("");
}

export function BasisSift() {
  const [key, setKey] = useState<Key>("reduce");
  const [k, setK] = useState(0);
  const P = PRESETS[key];
  const vs = P.vs.map((v) => [...v]);
  const verdicts = sift(vs);
  const n = vs.length;
  const seen = Math.min(k, n);
  const keptNames = verdicts
    .slice(0, seen)
    .flatMap((v, i) => (v.keep ? [P.names[i]] : []));
  const dimSoFar = keptNames.length;
  const done = seen === n;
  const last = seen > 0 ? verdicts[seen - 1] : null;
  const keptBefore = (i: number) =>
    verdicts.slice(0, i).flatMap((v, j) => (v.keep ? [P.names[j]] : []));

  let text: string = P.intro;
  if (last) {
    const name = P.names[seen - 1];
    const before = keptBefore(seen - 1);
    text = last.keep
      ? `${name} is not a combination of ${before.length ? before.join(", ") : "anything kept before it (nothing is kept yet, and a nonzero vector is never in {0})"}, so keep it. The kept vectors are still independent, and the span has grown to dimension ${dimSoFar}.`
      : `${name} = ${combo(last.coeffs, before)}. It lies in the span already built, so discard it: the span does not change and stays at dimension ${dimSoFar}.`;
    if (done) {
      text += ` Finished. The ${dimSoFar} kept vectors ${keptNames.join(", ")} are independent and span the same space as the whole list: a basis, and the dimension is ${dimSoFar}.`;
    }
  }

  return (
    <Viz label="Sifting a list down to a basis">
      <Controls>
        <Choice
          label="list"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setK(0);
          }}
          options={(Object.keys(PRESETS) as Key[]).map((v) => ({
            value: v,
            label: PRESETS[v].label,
          }))}
        />
      </Controls>
      <Controls>
        <button
          type="button"
          className="choice-option"
          disabled={seen === 0}
          onClick={() => setK(seen - 1)}
        >
          Back
        </button>
        <button
          type="button"
          className="choice-option"
          disabled={done}
          onClick={() => setK(seen + 1)}
        >
          Test the next vector
        </button>
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            {P.names.map((name, j) => (
              <th
                key={j}
                style={{ textAlign: "center" }}
                className={j === seen - 1 ? "hot" : undefined}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {vs[0].map((_, i) => (
            <tr key={i}>
              {vs.map((v, j) => (
                <td
                  key={j}
                  style={{
                    textAlign: "center",
                    opacity: j < seen && !verdicts[j].keep ? 0.35 : 1,
                    fontWeight: j < seen && verdicts[j].keep ? 700 : undefined,
                    textDecoration:
                      j < seen && !verdicts[j].keep
                        ? "line-through"
                        : undefined,
                  }}
                >
                  {v[i] < 0 ? `−${-v[i]}` : v[i]}
                </td>
              ))}
            </tr>
          ))}
          <tr className="now">
            {verdicts.map((v, j) => (
              <td key={j} style={{ textAlign: "center" }}>
                {j < seen
                  ? v.keep
                    ? "keep"
                    : "drop"
                  : j < P.given
                    ? "given"
                    : "added"}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mono-line">
        kept: {keptNames.length ? keptNames.join(", ") : "none yet"} · dimension
        of the span so far = {dimSoFar}
      </p>
      <Readout>{text}</Readout>
    </Viz>
  );
}
