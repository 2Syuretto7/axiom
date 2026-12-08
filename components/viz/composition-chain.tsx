"use client";

import { useState } from "react";
import { STEPS, agreements, signed } from "@/lib/viz/functions";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Two rules, f and g, chosen from a list, run on one input in both orders:
 * f then g, which is g ∘ f, and g then f, which is f ∘ g. The two chains
 * usually end in different places, and the status says whether the orders
 * agree at every input from −5 to 5.
 */
export function CompositionChain() {
  const [fKey, setFKey] = useState(STEPS[0].key);
  const [gKey, setGKey] = useState(STEPS[2].key);
  const [x, setX] = useState(2);
  const f = STEPS.find((s) => s.key === fKey)!;
  const g = STEPS.find((s) => s.key === gKey)!;
  const gf = g.f(f.f(x));
  const fg = f.f(g.f(x));
  const agree = agreements(f, g);
  const always = agree.length === 11;

  const status = `(g ∘ f)(${signed(x)}) = ${signed(gf)} and (f ∘ g)(${signed(x)}) = ${signed(fg)}. ${
    always
      ? "These two rules give the same result in either order at every input from −5 to 5."
      : gf === fg
        ? `They agree here, but not everywhere: from −5 to 5 they agree only at ${agree.length} ${agree.length === 1 ? "input" : "inputs"}, so order matters.`
        : "Order matters."
  }`;

  const chain = (first: string, mid: number, second: string, end: number) =>
    `${signed(x)} → ${first} → ${signed(mid)} → ${second} → ${signed(end)}`;

  return (
    <Figure
      kind="composition-chain"
      title="Both orders"
      description={
        <>
          Two rules, f and g, each chosen from a list: add 1, double, square, take away 3, or change
          the sign. An input from −5 to 5 is run through f and then g, which is g after f, and
          through g and then f, which is f after g. Both chains are written out, and the two ends
          are compared. The status says whether the two orders agree at every input from −5 to 5.
        </>
      }
    >
      <Choice
        label="f is"
        options={STEPS.map((s) => ({ value: s.key, label: s.label }))}
        value={fKey}
        onChange={setFKey}
      />
      <div className="mt-3">
        <Choice
          label="g is"
          options={STEPS.map((s) => ({ value: s.key, label: s.label }))}
          value={gKey}
          onChange={setGKey}
        />
      </div>
      <ControlRow>
        <Stepper label="Input" value={x} min={-5} max={5} onChange={setX} />
      </ControlRow>
      <dl
        className="mt-4 grid gap-2 font-mono text-small"
        data-testid="chains"
        data-gf={gf}
        data-fg={fg}
        data-agree={agree.length}
      >
        <div className="border border-line px-2 py-1.5">
          <dt className="text-fg-faint">{`g ∘ f, with f(x) = ${f.label} first`}</dt>
          <dd className="text-fg">{chain("f", f.f(x), "g", gf)}</dd>
        </div>
        <div className="border border-line px-2 py-1.5">
          <dt className="text-fg-faint">{`f ∘ g, with g(x) = ${g.label} first`}</dt>
          <dd className="text-fg">{chain("g", g.f(x), "f", fg)}</dd>
        </div>
      </dl>
      <VizStatus verdict={always ? "always" : gf === fg ? "here" : "differ"}>{status}</VizStatus>
    </Figure>
  );
}
