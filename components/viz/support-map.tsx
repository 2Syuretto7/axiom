"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { liveReasons, stands, supportKind, type Claim } from "@/lib/viz/reading";
import { Check, Cross } from "@/components/ui/icons";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type MapKey = "school" | "cases";

const MAPS: Record<MapKey, { label: string; claims: Claim[] }> = {
  school: {
    label: "School start",
    claims: [
      {
        id: 1,
        text: "Teenagers' body clocks run late, so an eight o'clock start cuts their sleep.",
        reasons: [],
      },
      { id: 2, text: "Pupils who are short of sleep learn less.", reasons: [] },
      { id: 3, text: "An eight o'clock start makes pupils learn less.", reasons: [[1, 2]] },
      { id: 4, text: "Schools that moved their start to nine saw attendance rise.", reasons: [] },
      { id: 5, text: "Our school should start at nine.", reasons: [[3], [4]] },
    ],
  },
  cases: {
    label: "Proof by cases",
    claims: [
      { id: 1, text: "The inequality holds when a and b are both at least 0.", reasons: [] },
      { id: 2, text: "It holds when a and b are both less than 0.", reasons: [] },
      { id: 3, text: "It holds when a is at least 0 and b is less than 0.", reasons: [] },
      { id: 4, text: "It holds when a is less than 0 and b is at least 0.", reasons: [] },
      { id: 5, text: "These four cases cover every pair of integers.", reasons: [] },
      {
        id: 6,
        text: "|a + b| ≤ |a| + |b| for all integers a and b.",
        reasons: [[1, 2, 3, 4, 5]],
      },
    ],
  },
};

const and = (ids: number[]) =>
  ids.length === 1 ? `${ids[0]}` : `${ids.slice(0, -1).join(", ")} and ${ids.at(-1)}`;

/** How a derived claim is supported, in words. */
function from(claim: Claim): string {
  const kind = supportKind(claim);
  if (kind === "convergent")
    return `From ${claim.reasons.map((g) => and(g)).join("; from ")}: convergent`;
  return `From ${and(claim.reasons[0])}${kind === "linked" ? ", linked" : ""}`;
}

/**
 * An argument map. Withdraw premises and see what still stands: a linked
 * reason falls with any one of its premises, and a conclusion with
 * convergent reasons keeps whichever of them still stand.
 */
export function SupportMap() {
  const [key, setKey] = useState<MapKey>("school");
  const [withdrawn, setWithdrawn] = useState<Set<number>>(() => new Set());
  const { claims } = MAPS[key];
  const main = claims.at(-1)!;
  const live = liveReasons(claims, withdrawn, main.id).length;
  const total = main.reasons.length;
  const verdict = live === total ? "supported" : live > 0 ? "weakened" : "unsupported";

  const toggle = (id: number) =>
    setWithdrawn((w) => {
      const next = new Set(w);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Figure
      kind="support-map"
      title="Support map"
      description={
        <>
          An argument map as a numbered list of claims, the main conclusion last. Each derived claim
          says which claims support it, and whether they are linked, supporting it only together, or
          convergent, each a separate reason. Withdrawing a premise shows which claims still stand:
          a linked reason falls with any one of its premises, while a conclusion keeps whichever
          convergent reasons are left.
        </>
      }
    >
      <Choice
        label="Argument"
        value={key}
        options={(Object.keys(MAPS) as MapKey[]).map((k) => ({ value: k, label: MAPS[k].label }))}
        onChange={(k) => {
          setKey(k);
          setWithdrawn(new Set());
        }}
      />
      <ol className="mt-5 space-y-3" data-testid="claims">
        {claims.map((c) => {
          const up = stands(claims, withdrawn, c.id);
          const basic = c.reasons.length === 0;
          return (
            <li
              key={`${key}-${c.id}`}
              data-claim={c.id}
              data-stands={String(up)}
              className="border-t border-line pt-3"
            >
              <p className={cn("text-body", up ? "text-fg" : "text-fg-faint")}>
                <span className="mr-2 font-mono text-small text-fg-faint">{c.id}</span>
                {c.text}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-mono text-mono-label uppercase",
                    up ? "text-fg-secondary" : "text-warning",
                  )}
                >
                  {up ? <Check /> : <Cross />}
                  {up ? "Stands" : "Falls"}
                </span>
                {basic ? (
                  <button
                    type="button"
                    aria-pressed={withdrawn.has(c.id)}
                    aria-label={`Withdraw premise ${c.id}`}
                    onClick={() => toggle(c.id)}
                    className={cn(
                      "inline-flex h-10 items-center rounded-control border px-3 text-small",
                      withdrawn.has(c.id)
                        ? "border-focus bg-active-fill text-active"
                        : "border-line bg-canvas text-fg-secondary hover:border-fg-faint hover:text-fg",
                    )}
                  >
                    Withdraw
                  </button>
                ) : (
                  <span className="text-small text-fg-secondary">{from(c)}</span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={verdict}>
        {verdict === "supported"
          ? total === 1
            ? `The conclusion stands on its one reason, with every premise in place.`
            : `The conclusion stands on all ${total} of its reasons.`
          : verdict === "weakened"
            ? `The conclusion still stands, on ${live} of its ${total} reasons: convergent reasons stand or fall separately.`
            : total === 1
              ? "The conclusion has lost all its support: its premises are linked, so one withdrawn premise brings the whole reason down."
              : "The conclusion has lost all its support: every one of its reasons has fallen."}
      </VizStatus>
      <ControlRow>
        <Control disabled={withdrawn.size === 0} onClick={() => setWithdrawn(new Set())}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
