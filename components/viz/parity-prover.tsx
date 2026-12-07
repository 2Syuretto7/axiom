"use client";

import { useState } from "react";
import { parityProof, type Operation, type Parity } from "@/lib/viz/proof";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const PARITIES: Array<{ value: Parity; label: string }> = [
  { value: "odd", label: "Odd" },
  { value: "even", label: "Even" },
];

const EXAMPLES: Record<string, string> = {
  "n = m": "7 and 7",
  "n = m − 1": "7 and 6",
  "n = m + 1": "6 and 7",
};

/**
 * A direct proof about the parity of a sum or a product, worked out in
 * letters for each pairing of odd and even. With two letters it covers every
 * pair; with one letter for both, the second number is tied to the first, and
 * the proof covers only those pairs.
 */
export function ParityProver() {
  const [op, setOp] = useState<Operation>("sum");
  const [p, setP] = useState<Parity>("odd");
  const [q, setQ] = useState<Parity>("odd");
  const [letters, setLetters] = useState<"two" | "one">("two");
  const one = letters === "one";
  const proof = parityProof(op, p, q, one);
  const sign = op === "sum" ? "m + n" : "mn";
  const status = one
    ? `With one letter, ${proof.tie}: the working is right, but it covers only pairs like ${EXAMPLES[proof.tie!]}, not every ${p} number with every ${q} one.`
    : `${sign} = ${proof.working.at(-1)}, which is ${proof.result}, for every ${p} m and every ${q} n: proved.`;

  return (
    <Figure
      kind="parity-prover"
      title="Odd and even, in letters"
      description={
        <>
          A direct proof of the parity of a sum or a product of two whole numbers, each odd or even.
          Each number is unpacked into letters, odd as two times a whole number plus one and even as
          two times a whole number, and the working ends by writing the result as two times
          something, or that plus one. With two different letters the proof covers every pair. With
          one letter for both, the second number is tied to the first, and the status says which
          pairs the proof then covers.
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Choice
          label="Combine by"
          options={[
            { value: "sum" as Operation, label: "Sum" },
            { value: "product" as Operation, label: "Product" },
          ]}
          value={op}
          onChange={setOp}
        />
        <Choice label="m is" options={PARITIES} value={p} onChange={setP} />
        <Choice label="n is" options={PARITIES} value={q} onChange={setQ} />
        <Choice
          label="Letters"
          options={[
            { value: "two" as const, label: "Two letters" },
            { value: "one" as const, label: "One letter" },
          ]}
          value={letters}
          onChange={setLetters}
        />
      </div>
      <div
        className="mt-4 border border-line p-3 font-mono text-small text-fg"
        data-testid="working"
        data-result={proof.result}
      >
        <p>
          {proof.setup[0]}, {proof.setup[1]}
        </p>
        <ol className="mt-2 flex flex-col gap-1">
          {proof.working.map((line, i) => (
            <li key={i}>
              {i === 0 ? sign : ""}
              {i === 0 ? " = " : "= "}
              {line}
            </li>
          ))}
        </ol>
      </div>
      <VizStatus verdict={one ? "tied" : "proved"}>{status}</VizStatus>
    </Figure>
  );
}
