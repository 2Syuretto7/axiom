"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const FACTS = [
  "The lights went out",
  "The fan stopped",
  "The fridge fell silent",
  "The neighbours' houses are dark",
  "The streetlights are dark",
];

type Rival = {
  id: string;
  label: string;
  /** Which facts, by index, it explains. */
  explains: number[];
  /** The new things it asks you to assume. */
  assumes: string;
  extra: number;
};

const RIVALS: Rival[] = [
  { id: "bulb", label: "A bulb blew", explains: [0], assumes: "one bulb failed", extra: 1 },
  {
    id: "fuse",
    label: "A fuse in the house went",
    explains: [0, 1, 2],
    assumes: "one fuse failed",
    extra: 1,
  },
  {
    id: "cut",
    label: "A power cut in the area",
    explains: [0, 1, 2, 3, 4],
    assumes: "the supply to the area stopped",
    extra: 1,
  },
  {
    id: "coincidence",
    label: "Everything failed at once",
    explains: [0, 1, 2, 3, 4],
    assumes: "dozens of separate failures, all at the same moment",
    extra: 40,
  },
];

/**
 * Compare rival explanations of the same facts: which facts each explains,
 * and how much each asks you to assume. The best explains the most and
 * assumes the least.
 */
export function ExplanationBoard() {
  const [which, setWhich] = useState("bulb");
  const rival = RIVALS.find((r) => r.id === which)!;
  const count = rival.explains.length;
  const best = which === "cut";

  return (
    <Figure
      kind="explanation-board"
      title="Explanation board"
      description={
        <>
          Five facts about an evening at home: the lights went out, the fan stopped, the fridge fell
          silent, the neighbours&apos; houses are dark, and the streetlights are dark. Four rival
          explanations can be chosen in turn: a bulb blew, a fuse in the house went, a power cut in
          the area, or everything failed separately at once. For each, the board marks which facts
          it explains and says what it asks you to assume. A bulb explains one fact and a fuse
          three. A power cut explains all five with one assumption. Everything failing at once also
          explains all five, but only by assuming dozens of coincidences.
        </>
      }
    >
      <Choice
        label="Explanation"
        value={which}
        options={RIVALS.map((r) => ({ value: r.id, label: r.label }))}
        onChange={setWhich}
      />
      <ul className="mt-5 space-y-1.5" aria-label="Facts" data-testid="facts">
        {FACTS.map((f, i) => {
          const yes = rival.explains.includes(i);
          return (
            <li
              key={f}
              data-explained={yes}
              className={cn(
                "flex items-center gap-2 border p-2 text-small",
                yes ? "border-success text-fg" : "border-line text-fg-faint",
              )}
            >
              {yes ? (
                <Check className="shrink-0 text-success" title="Explained" />
              ) : (
                <Cross className="shrink-0" title="Not explained" />
              )}
              <span>{f}</span>
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={best ? "best" : rival.id}>
        {rival.label} explains {count} of {FACTS.length} facts, and assumes {rival.assumes}.{" "}
        {best
          ? "It explains everything and assumes the least: the best explanation here."
          : count < FACTS.length
            ? "Some facts are left unexplained."
            : "It explains everything, but only by piling up coincidences."}
      </VizStatus>
    </Figure>
  );
}
