"use client";

import { useState } from "react";
import { compare, signed, SYMBOL } from "@/lib/viz/integers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { IntegerLine } from "./integer-line";

type Show = "numbers" | "opposites";

/**
 * Two integers on the line, and which is less: the one further left. Showing
 * their opposites instead reflects both in zero, and the order turns round.
 */
export function IntegerOrder({ first = -7, second = -2 }: { first?: number; second?: number }) {
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const [show, setShow] = useState<Show>("numbers");
  const [p, q] = show === "numbers" ? [a, b] : [-a, -b];
  const order = compare(p, q);
  const before = compare(a, b);

  return (
    <Figure
      kind="integer-order"
      title="Order on the line"
      description={
        <>
          An integer number line from −10 to 10 with two numbers marked. The one further to the left
          is the lesser, however large it looks without its sign. Switching to their opposites
          reflects both points in zero: each lands the same distance from zero on the other side,
          and the order between them turns round.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First number" value={a} min={-10} max={10} onChange={setA} />
        <Stepper label="Second number" value={b} min={-10} max={10} onChange={setB} />
      </ControlRow>
      <div className="mt-4">
        <Choice
          label="Show"
          value={show}
          options={[
            { value: "numbers", label: "The numbers" },
            { value: "opposites", label: "Their opposites" },
          ]}
          onChange={setShow}
        />
      </div>
      <div className="mt-5">
        <IntegerLine
          min={-10}
          max={10}
          points={p === q ? [p] : [p, q]}
          label={`The points ${signed(p)} and ${signed(q)} on the number line.`}
        />
      </div>
      <VizStatus verdict={show === "numbers" ? order : order === "equal" ? "equal" : "reversed"}>
        {show === "numbers" ? (
          order === "equal" ? (
            <>Both numbers are {signed(a)}: the same point.</>
          ) : (
            <>
              {signed(order === "less" ? a : b)} lies to the left of{" "}
              {signed(order === "less" ? b : a)}, so{" "}
              <span className="whitespace-nowrap font-mono">
                {signed(a)} {SYMBOL[order]} {signed(b)}
              </span>
              .
            </>
          )
        ) : order === "equal" ? (
          <>The numbers are equal, so their opposites are too: both are {signed(p)}.</>
        ) : (
          <>
            <span className="whitespace-nowrap font-mono">
              {signed(a)} {SYMBOL[before]} {signed(b)}
            </span>
            , and their opposites are in the other order:{" "}
            <span className="whitespace-nowrap font-mono">
              {signed(p)} {SYMBOL[order]} {signed(q)}
            </span>
            .
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
