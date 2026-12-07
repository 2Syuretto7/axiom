"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { RESIDUE_RANGE, remainder, residueRows } from "@/lib/viz/relations";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/** A number as the lessons print it, with a true minus sign. */
const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));

/**
 * The integers from −10 to 20 sorted into rows by their remainder on
 * division by a chosen modulus: the residue classes. A chosen number is
 * marked in its row, with the division that puts it there.
 */
export function ResidueRows() {
  const [n, setN] = useState(3);
  const [x, setX] = useState(7);
  const r = remainder(x, n);
  const q = (x - r) / n;
  const rows = residueRows(n);

  const status = `${signed(x)} = ${signed(q)} × ${n} + ${r}, so ${signed(x)} ≡ ${r} (mod ${n}). Every integer from −10 to 20 lands in exactly one of the ${n} rows: the residue classes modulo ${n}.`;

  return (
    <Figure
      kind="residue-rows"
      title="The residue classes"
      description={
        <>
          The integers from −10 to 20 sorted into rows by their remainder on division by a modulus
          n, chosen from 2 to 9: a row for each remainder from 0 to n − 1. Each row is one residue
          class, and every integer is in exactly one row. A chosen number is marked in its row, and
          the division that puts it there is written out, negative numbers included.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Modulus" value={n} min={2} max={9} onChange={setN} />
        <Stepper
          label="Number"
          value={x}
          min={RESIDUE_RANGE[0]}
          max={RESIDUE_RANGE.at(-1)!}
          onChange={setX}
        />
      </ControlRow>
      <ol
        className="mt-4 grid gap-1.5"
        aria-label={`The residue classes modulo ${n}`}
        data-testid="rows"
        data-n={n}
      >
        {rows.map((row, i) => (
          <li
            key={i}
            data-r={i}
            data-active={i === r ? "true" : "false"}
            data-members={row.join(",")}
            className={cn(
              "flex flex-wrap items-baseline gap-x-2 gap-y-1 border px-2 py-1.5",
              i === r ? "border-focus" : "border-line",
            )}
          >
            <span className="w-24 shrink-0 font-mono text-mono-label uppercase text-fg-faint">
              {`Remainder ${i}`}
            </span>
            {row.map((m) => (
              <span
                key={m}
                className={cn(
                  "font-mono text-small tabular-nums",
                  m === x ? "bg-active-fill px-1 text-active" : "text-fg-secondary",
                )}
              >
                {m === x ? `[${signed(m)}]` : signed(m)}
              </span>
            ))}
          </li>
        ))}
      </ol>
      <VizStatus verdict="class">{status}</VizStatus>
    </Figure>
  );
}
