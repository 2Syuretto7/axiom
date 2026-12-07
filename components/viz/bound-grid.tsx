"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Cross } from "@/components/ui/icons";
import { boundCheck } from "@/lib/viz/proof";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * "If a + b ≥ s, then a ≥ t or b ≥ t", read through its contrapositive: "if
 * a < t and b < t, then a + b < s". The grid holds every pair with both parts
 * small, each with its sum; a pair whose sum still reaches s is a
 * counterexample. The claim holds exactly when s is more than 2t − 2.
 */
export function BoundGrid() {
  const [t, setT] = useState(5);
  const [s, setS] = useState(8);
  const check = boundCheck(t, s);
  const values = Array.from({ length: t }, (_, i) => i);
  const [ca, cb] = check.counterexamples[0] ?? [0, 0];
  const status = check.holds
    ? `Both parts below ${t} keep the sum at most ${check.largestSmall}, which is below ${s}. So if a + b ≥ ${s}, then a ≥ ${t} or b ≥ ${t}: the claim holds.`
    : `a = ${ca} and b = ${cb} are both below ${t}, yet a + b = ${ca + cb}, which is at least ${s}: a counterexample, so the claim fails. It holds from a sum bound of ${check.largestSmall + 1}.`;

  return (
    <Figure
      kind="bound-grid"
      title="Where a big sum forces a big part"
      description={
        <>
          The claim: for whole numbers a and b, if a + b is at least the sum bound, then a or b is
          at least the part bound. Its contrapositive says that if both are below the part bound,
          the sum is below the sum bound. The grid shows every pair with both parts below the part
          bound, each with its sum, and marks with a cross any pair whose sum still reaches the sum
          bound: a counterexample. The largest sum in the grid is twice the part bound less two, so
          the claim holds exactly when the sum bound is above that.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Part bound t" value={t} min={2} max={8} onChange={setT} />
        <Stepper label="Sum bound s" value={s} min={1} max={16} onChange={setS} />
      </ControlRow>
      <p className="mt-4 border border-line p-3 font-mono text-small text-fg" data-testid="claim">
        If a + b ≥ {s}, then a ≥ {t} or b ≥ {t}.
      </p>
      <div className="mt-4 overflow-x-auto" data-testid="grid">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            {`Sums a + b for a and b from 0 to ${t - 1}: a row for each a, a column for each b`}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="h-9 w-10 border-b border-line px-1 text-left font-normal text-fg-faint"
              >
                a \ b
              </th>
              {values.map((b) => (
                <th
                  key={b}
                  scope="col"
                  className="h-9 w-9 border-b border-line text-center font-normal text-fg-faint"
                >
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((a) => (
              <tr key={a}>
                <th
                  scope="row"
                  className="h-9 border-b border-line px-1 text-left font-normal text-fg-faint"
                >
                  {a}
                </th>
                {values.map((b) => {
                  const bad = a + b >= s;
                  return (
                    <td
                      key={b}
                      data-a={a}
                      data-b={b}
                      data-mark={bad ? "counterexample" : "safe"}
                      aria-label={`a = ${a}, b = ${b}: sum ${a + b}, ${bad ? "a counterexample" : "below the bound"}`}
                      className={cn(
                        "h-9 w-9 border text-center tabular-nums",
                        bad ? "border-warning text-warning" : "border-line text-fg-secondary",
                      )}
                    >
                      <span className="inline-flex items-center gap-0.5">
                        {a + b}
                        {bad ? (
                          <span aria-hidden="true" className="inline-flex">
                            <Cross width={12} height={12} />
                          </span>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={check.holds ? "holds" : "fails"}>{status}</VizStatus>
    </Figure>
  );
}
