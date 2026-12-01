"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { VizStatus } from "./controls";
import { Figure } from "./figure";

type Lamp = { name: string; label: string; value: (p: boolean, q: boolean) => boolean };

const LAMPS: Lamp[] = [
  { name: "not-p", label: "not P", value: (p) => !p },
  { name: "p-and-q", label: "P and Q", value: (p, q) => p && q },
  { name: "p-or-q", label: "P or Q", value: (p, q) => p || q },
  { name: "not-p-and-q", label: "not (P and Q)", value: (p, q) => !(p && q) },
];

const word = (b: boolean) => (b ? "true" : "false");

/**
 * Two switches, P and Q, and lamps for the compound statements built from
 * them. Flip the switches and watch which lamps come on; the table below
 * lights the row you are on, so the four possible cases can all be seen.
 */
export function Switchboard() {
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);
  const cases: Array<[boolean, boolean]> = [
    [true, true],
    [true, false],
    [false, true],
    [false, false],
  ];

  const toggle = (name: string, on: boolean, set: (v: boolean) => void) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set(!on)}
      className={cn(
        "inline-flex h-12 min-w-28 items-center justify-between gap-3 rounded-control border px-3 font-mono text-body",
        on ? "border-success text-success" : "border-line text-fg-secondary",
      )}
    >
      <span>{name}</span>
      <span className="text-mono-label uppercase">{word(on)}</span>
    </button>
  );

  return (
    <Figure
      kind="switchboard"
      title="Switchboard"
      description={
        <>
          Two switches set the statements P and Q to true or false. Four lamps show the compound
          statements not P, P and Q, P or Q, and not (P and Q), lit when true. Below, a table lists
          all four ways P and Q can be set, with the current one highlighted.
        </>
      }
    >
      <div className="flex flex-wrap gap-3" role="group" aria-label="Switches">
        {toggle("P", p, setP)}
        {toggle("Q", q, setQ)}
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-2" aria-label="Lamps">
        {LAMPS.map((l) => {
          const on = l.value(p, q);
          return (
            <li
              key={l.name}
              data-lamp={l.name}
              data-on={on}
              className={cn(
                "flex items-center justify-between gap-2 border p-2.5 font-mono text-small",
                on ? "border-success bg-success-fill text-fg" : "border-line text-fg-secondary",
              )}
            >
              <span>{l.label}</span>
              <span className="text-mono-label uppercase">{word(on)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Every case for P and Q</caption>
          <thead>
            <tr>
              {["P", "Q", ...LAMPS.map((l) => l.label)].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="border-b border-line px-1.5 py-1.5 text-left font-normal text-fg-faint"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cases.map(([cp, cq]) => {
              const here = cp === p && cq === q;
              return (
                <tr
                  key={`${cp}${cq}`}
                  aria-current={here ? "true" : undefined}
                  className={here ? "bg-active-fill text-fg" : "text-fg-secondary"}
                >
                  {[cp, cq, ...LAMPS.map((l) => l.value(cp, cq))].map((v, i) => (
                    <td key={i} className="border-b border-line px-1.5 py-1.5">
                      {v ? "T" : "F"}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={`${word(p)}-${word(q)}`}>
        P is {word(p)} and Q is {word(q)}:{" "}
        {LAMPS.map((l) => `${l.label} is ${word(l.value(p, q))}`).join(", ")}.
      </VizStatus>
    </Figure>
  );
}
