"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { checkShuffle, gcd, listed, range, shuffle } from "@/lib/viz/functions";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * The function sending x to the remainder of ax + b on division by n, from
 * {0, ..., n − 1} to itself. Each remainder shows how many inputs reach
 * it: all once, a bijection, or some twice and some never, neither
 * injective nor surjective, but never one without the other.
 */
export function ModularShuffle() {
  const [n, setN] = useState(10);
  const [a, setA] = useState(3);
  const [b, setB] = useState(1);
  const outputs = shuffle(n, a, b);
  const check = checkShuffle(outputs);
  const reached = range(0, n - 1).map((v) => outputs.filter((o) => o === v).length);

  const resize = (next: number) => {
    setN(next);
    setA((x) => Math.min(x, next - 1));
    setB((x) => Math.min(x, next - 1));
  };

  const g = gcd(a, n);
  const status = check.bijective
    ? `Every remainder from 0 to ${n - 1} is reached exactly once, so f is a bijection. ${a} and ${n} have no common factor but 1.`
    : `f(${check.shared![0]}) = f(${check.shared![1]}) = ${outputs[check.shared![0]]}, so f is not injective, and so it is not surjective either: ${listed(check.unreached)} ${check.unreached.length === 1 ? "is" : "are"} never reached. ${a} and ${n} share the factor ${g}.`;

  return (
    <Figure
      kind="mod-shuffle"
      title="Shuffling the remainders"
      description={
        <>
          The function that sends x to the remainder of a times x plus b on division by n, from the
          remainders 0 up to n − 1 to themselves, with n from 2 to 12 and a and b below n. Each
          input is listed with its output, and each remainder shows how many inputs reach it. When
          every remainder is reached exactly once, the function is a bijection; otherwise some are
          reached twice and some never, so it is neither injective nor surjective.
        </>
      }
    >
      <ControlRow>
        <Stepper label="n" value={n} min={2} max={12} onChange={resize} />
        <Stepper label="a" value={a} min={0} max={n - 1} onChange={setA} />
        <Stepper label="b" value={b} min={0} max={n - 1} onChange={setB} />
      </ControlRow>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-small text-fg-secondary">
        {outputs.map((o, x) => (
          <li key={x}>{`f(${x}) = ${o}`}</li>
        ))}
      </ul>
      <ol
        className="mt-4 flex flex-wrap gap-1"
        aria-label="How many inputs reach each remainder"
        data-testid="remainders"
        data-outputs={outputs.join(",")}
        data-unreached={check.unreached.length}
      >
        {reached.map((count, v) => (
          <li
            key={v}
            data-r={v}
            data-count={count}
            className={cn(
              "flex h-12 w-10 flex-col items-center justify-center border font-mono tabular-nums",
              count === 1 ? "border-line text-fg-secondary" : "border-focus text-fg",
            )}
          >
            <span className="text-small">{v}</span>
            <span className="text-mono-label">{`×${count}`}</span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={check.bijective ? "bijection" : "neither"}>{status}</VizStatus>
    </Figure>
  );
}
