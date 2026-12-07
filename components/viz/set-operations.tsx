"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { OPERATIONS, OP_A, OP_BS, OP_TWINS, OP_UNIVERSE, operate, roster } from "@/lib/viz/sets";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * The operations on two sets in the universe {1, ..., 12}. A is the even
 * numbers; B is chosen from a short list. Each number shows whether it is in
 * A and in B, and the operation chosen keeps the numbers whose answers fit.
 */
export function SetOperations() {
  const [bKey, setBKey] = useState(OP_BS[0].key);
  const [opKey, setOpKey] = useState(OPERATIONS[0].key);
  const B = OP_BS.find((b) => b.key === bKey)!;
  const op = OPERATIONS.find((o) => o.key === opKey)!;
  const result = operate(op, OP_A.members, B.members);
  const twin = OP_TWINS[op.key];
  const twinOp = twin ? OPERATIONS.find((o) => o.key === twin.twin)! : null;

  const status = `${op.label} keeps the numbers ${op.says}: ${roster(result)}, ${result.length} of the 12.${
    twinOp
      ? ` ${twinOp.label} keeps the same numbers, as ${twin.law} says it must, whatever B is.`
      : ""
  }`;

  return (
    <Figure
      kind="set-operations"
      title="Union, intersection, difference and complement"
      description={
        <>
          The universe is the whole numbers 1 to 12. A is the even numbers, and B is chosen from a
          short list. Each number is marked with whether it is in A and whether it is in B. An
          operation, chosen from a list, keeps the numbers whose answers fit it: union keeps those
          in A or B, intersection those in both, difference those in one and not the other, and
          complement those not in A.
        </>
      }
    >
      <Choice
        label="B is"
        options={OP_BS.map((b) => ({ value: b.key, label: b.label }))}
        value={bKey}
        onChange={setBKey}
      />
      <div className="mt-3">
        <Choice
          label="Operation"
          options={OPERATIONS.map((o) => ({ value: o.key, label: o.label }))}
          value={opKey}
          onChange={setOpKey}
        />
      </div>
      <dl className="mt-4 grid gap-1 text-small">
        <div>
          <dt className="inline text-fg-secondary">A, the even numbers: </dt>
          <dd className="inline font-mono text-fg">{roster(OP_A.members)}</dd>
        </div>
        <div>
          <dt className="inline text-fg-secondary">B, the {B.label.toLowerCase()}: </dt>
          <dd className="inline font-mono text-fg">{roster(B.members)}</dd>
        </div>
      </dl>
      <ol
        className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-6"
        aria-label="The universe, 1 to 12"
        data-testid="universe"
        data-result={result.join(",")}
      >
        {OP_UNIVERSE.map((n) => {
          const inA = OP_A.members.includes(n);
          const inB = B.members.includes(n);
          const kept = result.includes(n);
          return (
            <li
              key={n}
              data-n={n}
              data-kept={kept ? "true" : "false"}
              aria-label={`${n}: ${inA ? "in A" : "not in A"}, ${inB ? "in B" : "not in B"}, ${kept ? "kept" : "left out"}`}
              className={cn(
                "flex h-14 flex-col items-center justify-center border font-mono tabular-nums",
                kept ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              <span className="text-small">{n}</span>
              <span aria-hidden="true" className="text-mono-label">
                {`${inA ? "A" : "·"} ${inB ? "B" : "·"}`}
              </span>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={op.key}>{status}</VizStatus>
    </Figure>
  );
}
