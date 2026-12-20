"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { qstr, rref, toQ, type Q } from "./linalg";

type Item = { name: string; v: number[]; kind: "u" | "w" };

const PRESETS = {
  r3: {
    label: "two u's, three w's in R³",
    us: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    ws: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  r3b: {
    label: "three u's, four w's in R³",
    us: [
      [1, 2, 3],
      [0, 1, 4],
      [1, 0, 0],
    ],
    ws: [
      [1, 1, 0],
      [1, 0, 1],
      [0, 1, 1],
      [1, 1, 1],
    ],
  },
  r4: {
    label: "three u's, five w's in R⁴",
    us: [
      [1, -1, 0, 0],
      [0, 1, -1, 0],
      [0, 0, 1, -1],
    ],
    ws: [
      [1, 0, 0, 0],
      [1, 1, 0, 0],
      [1, 1, 1, 0],
      [1, 1, 1, 1],
      [2, 1, 0, 0],
    ],
  },
} as const;
type Key = keyof typeof PRESETS;

const sub = (k: number) => String(k).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");

/** First index k with list[k] in the span of list[0..k−1], with the coefficients (the linear dependence lemma, Axler 2.19). */
function firstDependent(list: number[][]): { k: number; coeffs: Q[] } | null {
  for (let k = 0; k < list.length; k++) {
    const cols = list.slice(0, k + 1);
    const M = toQ(cols[0].map((_, i) => cols.map((c) => c[i])));
    const { R, pivotCols } = rref(M);
    if (!pivotCols.includes(k)) {
      // the first k columns are independent (k was not caught earlier), so row t holds the coefficient of column t
      return { k, coeffs: Array.from({ length: k }, (_, t) => R[t][k]) };
    }
  }
  return null;
}

function combo(coeffs: Q[], names: string[]) {
  const parts = coeffs
    .map((c, t) => ({ c, name: names[t] }))
    .filter(({ c }) => c.n !== 0)
    .map(({ c, name }, i) => {
      const s = qstr(c);
      const neg = s.startsWith("−");
      const mag = neg ? s.slice(1) : s;
      const coef = mag === "1" ? "" : mag + " ";
      return `${i === 0 ? (neg ? "−" : "") : neg ? " − " : " + "}${coef}${name}`;
    });
  return parts.length === 0 ? "0" : parts.join("");
}

/** Axler 2.22 (the length of a linearly independent list is at most the length of a spanning list), Halmos §8, Hoffman and Kunze 2.3 theorem 4: each u is put in front and one w is pushed out by the linear dependence lemma. */
export function ExchangeSteps() {
  const [key, setKey] = useState<Key>("r3");
  const [step, setStep] = useState(0);
  const P = PRESETS[key];
  const us: Item[] = P.us.map((v, i) => ({ name: `u${sub(i + 1)}`, v: [...v], kind: "u" }));
  const ws: Item[] = P.ws.map((v, i) => ({ name: `w${sub(i + 1)}`, v: [...v], kind: "w" }));

  // Run the whole process once, recording each list.
  const lists: Item[][] = [ws];
  const notes: string[] = [`Start with the spanning list ${ws.map((w) => w.name).join(", ")}. The ${us.length} vectors ${us.map((u) => u.name).join(", ")} are linearly independent.`];
  let cur = ws;
  for (let j = 0; j < us.length; j++) {
    const withU = [...cur.filter((x) => x.kind === "u"), us[j], ...cur.filter((x) => x.kind === "w")];
    const dep = firstDependent(withU.map((x) => x.v));
    if (!dep) break; // cannot happen: the list spans and has an extra vector
    const out = withU[dep.k];
    const before = withU.slice(0, dep.k).map((x) => x.name);
    cur = withU.filter((_, i) => i !== dep.k);
    lists.push(cur);
    notes.push(
      `Put ${us[j].name} in front of the w's. The list still spans, and now ${us[j].name} is a combination of it, so it is dependent. Going along the list, the first vector in the span of those before it is ${out.name} = ${combo(dep.coeffs, before)}. It is a w, never a u, because the u's are independent. Remove it: the list still spans and has the same length as before.`,
    );
  }
  const shown = Math.min(step, lists.length - 1);
  const list = lists[shown];
  const done = shown === lists.length - 1;

  return (
    <Viz label="Exchanging the u's for the w's">
      <Controls>
        <Choice
          label="example"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setStep(0);
          }}
          options={(Object.keys(PRESETS) as Key[]).map((v) => ({ value: v, label: PRESETS[v].label }))}
        />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" disabled={shown === 0} onClick={() => setStep(shown - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={done} onClick={() => setStep(shown + 1)}>
          Bring in the next u
        </button>
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            {list.map((x) => (
              <th key={x.name} style={{ textAlign: "center", fontWeight: x.kind === "u" ? 700 : undefined }}>
                {x.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list[0].v.map((_, i) => (
            <tr key={i}>
              {list.map((x) => (
                <td key={x.name} style={{ textAlign: "center", color: x.kind === "u" ? "var(--link)" : undefined }}>
                  {x.v[i] < 0 ? `−${-x.v[i]}` : x.v[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        step {shown} of {lists.length - 1} · length of the spanning list = {list.length} · u&apos;s in it = {list.filter((x) => x.kind === "u").length}
      </p>
      <Readout>
        {notes[shown]}
        {done
          ? ` All ${us.length} u's are now in a spanning list of length ${ws.length}, and each step removed one w. So there were at least as many w's as u's: ${us.length} ≤ ${ws.length}.`
          : ""}
      </Readout>
    </Viz>
  );
}
