"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Step = { line: string; why: string };
type Key = "zero" | "neg" | "negneg" | "cancel" | "prod";
const PROOFS: Record<Key, { goal: string; steps: Step[] }> = {
  zero: {
    goal: "a · 0 = 0",
    steps: [
      { line: "a · 0 + a · 0 = a · (0 + 0)", why: "P9, the distributive law, read from right to left." },
      { line: "a · (0 + 0) = a · 0", why: "P2: 0 + 0 = 0, since 0 is the additive identity." },
      { line: "a · 0 + a · 0 = a · 0", why: "Join the two lines." },
      { line: "(a · 0 + a · 0) + (−(a · 0)) = a · 0 + (−(a · 0))", why: "Add the same number, −(a · 0), to both sides (P3 says it exists)." },
      { line: "a · 0 + (a · 0 + (−(a · 0))) = 0", why: "P1 regroups the left side; P3 turns the right side into 0." },
      { line: "a · 0 + 0 = 0", why: "P3 again, inside the brackets." },
      { line: "a · 0 = 0", why: "P2. Done: nothing was used but P1, P2, P3 and P9." },
    ],
  },
  neg: {
    goal: "(−a) · b = −(a · b)",
    steps: [
      { line: "(−a) · b + a · b = ((−a) + a) · b", why: "P9 together with P8 (commutativity), to put b on the right." },
      { line: "((−a) + a) · b = 0 · b", why: "P3 and P4: (−a) + a = a + (−a) = 0." },
      { line: "0 · b = 0", why: "The theorem a · 0 = 0, with P8." },
      { line: "(−a) · b + a · b = 0", why: "So (−a) · b is a number which, added to a · b, gives 0." },
      { line: "(−a) · b = −(a · b)", why: "Additive inverses are unique: if x + y = 0 then x = −y (add −y to both sides). Done." },
    ],
  },
  negneg: {
    goal: "(−a) · (−b) = a · b",
    steps: [
      { line: "(−a) · (−b) = −(a · (−b))", why: "The previous theorem, (−x) · y = −(x · y), with x = a, y = −b." },
      { line: "a · (−b) = −(a · b)", why: "The same theorem again, with P8 to swap the factors." },
      { line: "(−a) · (−b) = −(−(a · b))", why: "Substitute." },
      { line: "−(−c) = c for every c", why: "Since c + (−c) = 0, c is a number which added to −c gives 0, so c = −(−c) by uniqueness." },
      { line: "(−a) · (−b) = a · b", why: "Take c = a · b. So 'minus times minus is plus' is forced by P1 to P9; it is not a convention." },
    ],
  },
  cancel: {
    goal: "if a · b = 0 then a = 0 or b = 0",
    steps: [
      { line: "Suppose a · b = 0 and a ≠ 0.", why: "If a = 0 there is nothing to prove, so assume a ≠ 0." },
      { line: "a⁻¹ exists", why: "P7: every nonzero number has a multiplicative inverse." },
      { line: "a⁻¹ · (a · b) = a⁻¹ · 0 = 0", why: "Multiply both sides by a⁻¹, and use a · 0 = 0." },
      { line: "(a⁻¹ · a) · b = 0", why: "P5, associativity of multiplication." },
      { line: "1 · b = 0, so b = 0", why: "P7 and P6. Done. This is why solving (x − 1)(x − 2) = 0 by setting each factor to 0 is legitimate." },
    ],
  },
  prod: {
    goal: "(a + b)² = a² + 2ab + b²",
    steps: [
      { line: "(a + b)(a + b) = (a + b) · a + (a + b) · b", why: "P9." },
      { line: "= (a · a + b · a) + (a · b + b · b)", why: "P9 and P8 on each piece." },
      { line: "= a² + (a · b + a · b) + b²", why: "P8 (b · a = a · b) and P1 to regroup." },
      { line: "a · b + a · b = (1 + 1) · (a · b) = 2ab", why: "P6 and P9: x + x = 1 · x + 1 · x = (1 + 1) · x, and 2 means 1 + 1." },
      { line: "(a + b)² = a² + 2ab + b²", why: "Done. School algebra is a long chain of steps like these, each hidden." },
    ],
  },
};

/** Step through a proof from the field properties, one property at a time. */
export function AxiomChain() {
  const [key, setKey] = useState<Key>("zero");
  const [n, setN] = useState(1);
  const P = PROOFS[key];
  const shown = P.steps.slice(0, n);
  return (
    <Viz label="proofs from P1 to P9">
      <Controls>
        <Choice
          label="Theorem"
          value={key}
          onChange={(k) => {
            setKey(k);
            setN(1);
          }}
          options={(Object.keys(PROOFS) as Key[]).map((k) => ({ value: k, label: PROOFS[k].goal }))}
        />
      </Controls>
      <Controls>
        <Stepper label="Steps shown" value={n} min={1} max={P.steps.length} onChange={setN} format={(i) => `${i} of ${P.steps.length}`} />
      </Controls>
      <ol className="mono-line" style={{ textAlign: "left", paddingLeft: "1.5em" }}>
        {shown.map((s, i) => (
          <li key={i} style={{ marginBottom: 6 }}>
            <span className={i === n - 1 ? "hot" : undefined}>{s.line}</span>
          </li>
        ))}
      </ol>
      <Readout>{`Step ${n}: ${P.steps[n - 1].why}`}</Readout>
    </Viz>
  );
}
