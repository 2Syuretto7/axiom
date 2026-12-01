"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import { Control, ControlRow, VizStatus } from "./controls";

export type SortCard<K extends string> = { text: string; answer: K; why: string };

/**
 * Put each card in one of a few bins, then check. Shared by the sorting tray
 * and the argument mapper. Each card's bins are toggle buttons, so it works
 * the same by tap and by keyboard; checking says which are right and why.
 */
export function Sorter<K extends string>({
  bins,
  cards,
  after,
  retry,
}: {
  bins: Array<{ key: K; label: string }>;
  cards: SortCard<K>[];
  /** Said beside a card in the wrong bin: a nudge, never the answer. */
  retry: string;
  /** Shown once every card is right, such as the argument in standard form. */
  after?: ReactNode;
}) {
  const [placed, setPlaced] = useState<Array<K | null>>(() => cards.map(() => null));
  const [checked, setChecked] = useState(false);
  const right = placed.filter((p, i) => p === cards[i].answer).length;
  const all = placed.every((p) => p !== null);

  const choose = (i: number, k: K) => {
    setPlaced((ps) => ps.map((p, j) => (j === i ? k : p)));
    setChecked(false);
  };

  return (
    <>
      <ol className="space-y-4" data-testid="cards">
        {cards.map((card, i) => {
          const mark = checked && placed[i] !== null ? placed[i] === card.answer : null;
          return (
            <li
              key={i}
              className="border-t border-line pt-3"
              data-card={i}
              data-right={mark === null ? undefined : String(mark)}
            >
              <p className="text-body text-fg">{card.text}</p>
              <div
                role="group"
                aria-label={`Sort: ${card.text}`}
                className="mt-2 flex flex-wrap gap-2"
              >
                {bins.map((b) => {
                  const on = placed[i] === b.key;
                  return (
                    <button
                      key={b.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => choose(i, b.key)}
                      className={cn(
                        "inline-flex h-10 items-center rounded-control border px-3 text-small",
                        on
                          ? "border-focus bg-active-fill text-active"
                          : "border-line bg-canvas text-fg-secondary hover:border-fg-faint hover:text-fg",
                      )}
                    >
                      {b.label}
                    </button>
                  );
                })}
              </div>
              {mark !== null ? (
                <p
                  className={cn(
                    "mt-2 flex gap-2 text-small",
                    mark ? "text-success" : "text-warning",
                  )}
                >
                  {mark ? (
                    <Check className="mt-0.5 shrink-0" />
                  ) : (
                    <Cross className="mt-0.5 shrink-0" />
                  )}
                  <span>
                    {mark ? "Right. " : "Not quite. "}
                    {mark ? card.why : retry}
                  </span>
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      <VizStatus
        verdict={checked ? (right === cards.length ? "all-right" : "some-wrong") : "sorting"}
      >
        {checked
          ? right === cards.length
            ? `All ${cards.length} are right.`
            : `${right} of ${cards.length} are right. Change the others and check again.`
          : all
            ? "Every card is placed. Check them when you are ready."
            : `${placed.filter((p) => p !== null).length} of ${cards.length} placed.`}
      </VizStatus>
      {checked && right === cards.length && after ? <div className="mt-2">{after}</div> : null}
      <ControlRow>
        <Control disabled={!all} onClick={() => setChecked(true)}>
          Check
        </Control>
        <Control
          disabled={placed.every((p) => p === null)}
          onClick={() => {
            setPlaced(cards.map(() => null));
            setChecked(false);
          }}
        >
          Start again
        </Control>
      </ControlRow>
    </>
  );
}
