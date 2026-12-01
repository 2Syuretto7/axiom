"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { same, show, sides, type Law, type Op } from "@/lib/viz/laws";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const OPS: Array<{ value: Op; label: string }> = [
  { value: "+", label: "+" },
  { value: "×", label: "×" },
  { value: "−", label: "−" },
  { value: "÷", label: "÷" },
];

const LAWS: Array<{ value: Law; label: string }> = [
  { value: "order", label: "Swap the order" },
  { value: "grouping", label: "Move the brackets" },
];

/**
 * Put an operation to the test of the commutative and associative laws: pick
 * the operation, the law and the numbers, and see both sides worked out.
 * Addition and multiplication always pass; subtraction and division soon
 * fail, and one failure is enough.
 */
export function LawTester() {
  const [op, setOp] = useState<Op>("−");
  const [law, setLaw] = useState<Law>("order");
  const [a, setA] = useState(7);
  const [b, setB] = useState(3);
  const [c, setC] = useState(2);
  const s = sides(op, law, a, b, c);
  const equal = same(s.leftValue, s.rightValue);
  const lawName = law === "order" ? "commutative" : "associative";

  return (
    <Figure
      kind="law-tester"
      title="Law tester"
      description={
        <>
          Choose an operation, a law and some whole numbers. The tester works out both sides of the
          law: for swapping the order, a and b against b and a; for moving the brackets, (a and b)
          then c against a then (b and c). For addition and multiplication the two sides always
          agree. For subtraction and division they often do not, and a single case where they differ
          shows the law fails for that operation.
        </>
      }
    >
      <div className="space-y-3">
        <Choice label="Operation" options={OPS} value={op} onChange={setOp} />
        <Choice label="Law" options={LAWS} value={law} onChange={setLaw} />
      </div>
      <ControlRow>
        <Stepper label="a" value={a} min={0} max={20} onChange={setA} />
        <Stepper label="b" value={b} min={0} max={20} onChange={setB} />
        {law === "grouping" ? (
          <Stepper label="c" value={c} min={0} max={20} onChange={setC} />
        ) : null}
      </ControlRow>
      <div className="mt-5 grid gap-2 sm:grid-cols-2" data-testid="sides">
        {[
          { text: s.left, value: s.leftValue },
          { text: s.right, value: s.rightValue },
        ].map((side) => (
          <p
            key={side.text}
            className={cn(
              "border p-2.5 font-mono text-small",
              equal ? "border-success" : "border-warning",
            )}
          >
            <span className="text-fg">{side.text}</span>
            <span className="text-fg-secondary"> = {show(side.value)}</span>
          </p>
        ))}
      </div>
      <VizStatus verdict={equal ? "same" : "different"}>
        {equal
          ? `Both sides are ${show(s.leftValue)}. This case agrees with the ${lawName} law, though one case cannot prove it.`
          : `${s.left} is ${show(s.leftValue)}, but ${s.right} is ${show(s.rightValue)}. One case like this shows ${op} is not ${lawName}.`}
      </VizStatus>
    </Figure>
  );
}
