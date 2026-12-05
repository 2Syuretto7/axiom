"use client";

import { NEGATIONS } from "@/lib/viz/logic";
import { Pusher } from "./pusher";

/**
 * A negation pushed into a sentence one rule at a time: the negation of a
 * conditional, De Morgan's laws, double negation, and the negation of an
 * inequality, until every negation sits on a letter or a simple condition.
 * Each line is equivalent to the one before.
 */
export function NegationPusher() {
  return (
    <Pusher
      kind="negation-pusher"
      title="Pushing a negation in"
      description={
        <>
          The negation of a sentence, rewritten one rule at a time. Each press applies the rule for
          the connective the outermost negation sits on: the negation of a conditional, one of De
          Morgan&apos;s laws, double negation, or the negation of an inequality. The lines so far
          are listed, each equivalent to the one before, and the status names the rule just used. It
          ends when every negation sits on a letter or a simple condition.
        </>
      }
      items={NEGATIONS}
      start="The negation sits outside the whole sentence."
      done="Every negation now sits on a letter or a simple condition, so the sentence says plainly when the original fails."
    />
  );
}
