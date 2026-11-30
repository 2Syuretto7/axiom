"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const parity = (n: number) => (n % 2 === 0 ? "even" : "odd");

/**
 * Even and odd as pairing: tiles laid out two by two. A number is even when
 * its tiles pair off with none left over. Put two collections together and
 * watch what happens to the odd tiles out: two of them make a pair.
 */
export function PairingTiles({ first = 5, second = 3 }: { first?: number; second?: number }) {
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const n = a + b;
  const pairs = Math.floor(n / 2);

  // Tiles fill columns of two, top then bottom, so a pair is one column.
  const tiles = Array.from({ length: n }, (_, i) => ({ i, mine: i < a ? "a" : "b" }));
  const columns = Math.ceil(n / 2);

  return (
    <Figure
      kind="pairing-tiles"
      title="Pairing tiles"
      description={
        <>
          Two collections of tiles, one solid and one outlined, laid out together in columns of two.
          Each full column is a pair. A number is even when its tiles pair off with none left over,
          and odd when exactly one is left over. When both collections are odd, the odd tile from
          each meets the other and they make a pair, so the total is even.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Solid tiles" value={a} min={0} max={12} onChange={setA} />
        <Stepper label="Outlined tiles" value={b} min={0} max={12} onChange={setB} />
      </ControlRow>
      <div
        aria-hidden="true"
        data-testid="tiles"
        className="mt-5 grid grid-flow-col grid-rows-2 justify-start gap-1"
        style={{ gridTemplateColumns: `repeat(${columns}, 1.125rem)` }}
      >
        {tiles.map((t) => {
          const alone = n % 2 === 1 && t.i === n - 1;
          return (
            <span
              key={t.i}
              data-alone={alone ? "true" : undefined}
              className={cn(
                "size-[1.125rem] border",
                t.mine === "a" ? "border-fg-secondary bg-fg-secondary" : "border-fg-secondary",
                alone && "border-warning bg-transparent outline-2 outline-offset-1 outline-warning",
              )}
            />
          );
        })}
      </div>
      <VizStatus verdict={parity(n)}>
        {a} is {parity(a)} and {b} is {parity(b)}. Together they make {n}: {pairs}{" "}
        {pairs === 1 ? "pair" : "pairs"}
        {n % 2 === 1 ? " with one tile left over" : " and nothing left over"}, so {n} is {parity(n)}
        .
      </VizStatus>
    </Figure>
  );
}
