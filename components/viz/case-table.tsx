"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { EXPRESSIONS, caseRows, remaindersLeft } from "@/lib/viz/proof";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const list = (ns: number[], last = "or") =>
  ns.length === 1 ? String(ns[0]) : `${ns.slice(0, -1).join(", ")} ${last} ${ns[ns.length - 1]}`;

/**
 * A proof by cases on the remainder of n on division by m: one row for each
 * remainder, which covers every whole number, and in each row the remainder
 * the expression leaves. Only the remainder of n matters, since every other
 * term is a multiple of m.
 */
export function CaseTable() {
  const [which, setWhich] = useState(0);
  const [m, setM] = useState(3);
  const e = EXPRESSIONS[which];
  const rows = caseRows(e, m);
  const left = remaindersLeft(e, m);
  const never = Array.from({ length: m }, (_, r) => r).filter((r) => !left.includes(r));
  const always = left.length === 1 && left[0] === 0;
  const status = always
    ? `In every case ${e.label} leaves remainder 0, so ${e.label} is a multiple of ${m} for every whole number n.`
    : `${e.label} leaves remainder ${list(left)} on division by ${m}${
        never.length ? `, never ${list(never)}` : ", and every remainder comes up"
      }. The ${m} cases cover every whole number, so this holds for every n.`;

  return (
    <Figure
      kind="case-table"
      title="Cases by remainder"
      description={
        <>
          A proof by cases. Every whole number n leaves one of the remainders from 0 up to one less
          than the divisor, so one row for each remainder covers every n. In each row, n is written
          as the divisor times k, plus the remainder, and the table gives the remainder the chosen
          expression then leaves. The status says which remainders the expression can leave and
          which it never does.
        </>
      }
    >
      <Choice
        label="Expression"
        options={EXPRESSIONS.map((x, i) => ({ value: i, label: x.label }))}
        value={which}
        onChange={setWhich}
      />
      <ControlRow>
        <Stepper label="Divide by" value={m} min={2} max={6} onChange={setM} />
      </ControlRow>
      <table
        className="mt-4 w-full border-collapse font-mono text-small"
        data-testid="cases"
        data-left={left.join(",")}
      >
        <caption className="sr-only">{`The remainder of ${e.label} on division by ${m}, for each case of n`}</caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-9 border-b border-line text-left font-normal text-fg-faint"
            >
              Case
            </th>
            <th
              scope="col"
              className="h-9 border-b border-line text-left font-normal text-fg-faint"
            >
              {e.label} leaves
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.r} data-r={row.r} data-left={row.left}>
              <th
                scope="row"
                className="h-9 border-b border-line text-left font-normal text-fg-secondary"
              >
                n = {m}k{row.r ? ` + ${row.r}` : ""}
              </th>
              <td
                className={cn("h-9 border-b border-line text-fg", row.left === 0 && "text-active")}
              >
                remainder {row.left}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <VizStatus verdict={always ? "always" : "some"}>{status}</VizStatus>
    </Figure>
  );
}
