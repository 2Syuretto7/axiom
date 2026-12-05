"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { bracketed, pattern, signed } from "@/lib/viz/integers";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A times table for one number, carried down past zero. The products change
 * by the same amount at every step, so the pattern says what a product with
 * a negative multiplier must be; the theorem in the lesson says why.
 */
export function SignPattern({ number = -2 }: { number?: number }) {
  const [m, setM] = useState(number);
  const rows = pattern(m);
  const step = -m;
  const below = rows.filter((r) => r.k < 0);
  const verdict = m === 0 ? "flat" : m < 0 ? "rises" : "falls";

  return (
    <Figure
      kind="sign-pattern"
      title="Sign pattern"
      description={
        <>
          A column of products, one number times 3, 2, 1, 0, −1, −2 and −3 in turn. Each time the
          multiplier falls by one, the product changes by the same amount, so the rows below zero
          continue the pattern of the rows above it. When the number is negative, the products rise
          as the multiplier falls, and past zero they are positive: a negative times a negative.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Number" value={m} min={-5} max={5} onChange={setM} />
      </ControlRow>
      <ol data-testid="rows" className="mt-5 font-mono text-body tabular-nums">
        {rows.map((r) => (
          <li
            key={r.k}
            data-k={r.k}
            data-product={r.product}
            className={cn(
              "flex justify-between border-t border-line py-1.5",
              r.k < 0 ? "text-fg" : "text-fg-secondary",
            )}
          >
            <span>
              {bracketed(m)} × {bracketed(r.k)}
            </span>
            <span>= {signed(r.product)}</span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>
        {m === 0 ? (
          <>Zero times anything is zero, so every product is 0 and the pattern is flat.</>
        ) : (
          <>
            Each time the multiplier falls by 1, the product {step > 0 ? "rises" : "falls"} by{" "}
            {Math.abs(step)}. Carried past zero, the pattern gives{" "}
            <span className="whitespace-nowrap font-mono">
              {bracketed(m)} × {bracketed(below.at(-1)!.k)} = {signed(below.at(-1)!.product)}
            </span>
            {m < 0
              ? ": a negative times a negative is positive."
              : ": a positive times a negative is negative."}
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
