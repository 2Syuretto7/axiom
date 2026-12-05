"use client";

import { QUANTIFIER_NEGATIONS } from "@/lib/viz/quantifiers";
import { Pusher } from "./pusher";

/**
 * A negation pushed through quantifiers one at a time: each ∀ it passes
 * becomes ∃ and each ∃ becomes ∀, and then it lands on the predicate, where
 * the rules for the connectives and inequalities finish the job.
 */
export function QuantifierPusher() {
  return (
    <Pusher
      kind="quantifier-pusher"
      title="Pushing a negation through quantifiers"
      description={
        <>
          The negation of a statement with quantifiers, rewritten one rule at a time. Each press
          moves the negation one place in: past a for all, which becomes there exists; past a there
          exists, which becomes for all; or onto the predicate, where it negates a conditional or an
          inequality. The lines so far are listed, each equivalent to the one before, and the status
          names the rule just used.
        </>
      }
      items={QUANTIFIER_NEGATIONS}
      start="The negation sits outside every quantifier."
      done="The negation now sits on the predicate, so the statement says plainly what would make the original false."
    />
  );
}
