"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type World = { p: boolean; q: boolean };
type Form = {
  name: string;
  premises: Array<{ text: string; value: (w: World) => boolean }>;
  conclusion: { text: string; value: (w: World) => boolean };
};

const CONNECTIVES: Form[] = [
  {
    name: "Either, not this",
    premises: [
      { text: "P or Q", value: (w) => w.p || w.q },
      { text: "not P", value: (w) => !w.p },
    ],
    conclusion: { text: "Q", value: (w) => w.q },
  },
  {
    name: "Either, this",
    premises: [
      { text: "P or Q", value: (w) => w.p || w.q },
      { text: "P", value: (w) => w.p },
    ],
    conclusion: { text: "not Q", value: (w) => !w.q },
  },
  {
    name: "Both",
    premises: [{ text: "P and Q", value: (w) => w.p && w.q }],
    conclusion: { text: "P", value: (w) => w.p },
  },
  {
    name: "Not both",
    premises: [
      { text: "not (P and Q)", value: (w) => !(w.p && w.q) },
      { text: "not P", value: (w) => !w.p },
    ],
    conclusion: { text: "Q", value: (w) => w.q },
  },
];

const ifThen = (p: boolean, q: boolean) => !p || q;

/** The four forms with "if": two valid, and two that only look it. */
const CONDITIONALS: Form[] = [
  {
    name: "Affirming the antecedent",
    premises: [
      { text: "if P then Q", value: (w) => ifThen(w.p, w.q) },
      { text: "P", value: (w) => w.p },
    ],
    conclusion: { text: "Q", value: (w) => w.q },
  },
  {
    name: "Denying the consequent",
    premises: [
      { text: "if P then Q", value: (w) => ifThen(w.p, w.q) },
      { text: "not Q", value: (w) => !w.q },
    ],
    conclusion: { text: "not P", value: (w) => !w.p },
  },
  {
    name: "Affirming the consequent",
    premises: [
      { text: "if P then Q", value: (w) => ifThen(w.p, w.q) },
      { text: "Q", value: (w) => w.q },
    ],
    conclusion: { text: "P", value: (w) => w.p },
  },
  {
    name: "Denying the antecedent",
    premises: [
      { text: "if P then Q", value: (w) => ifThen(w.p, w.q) },
      { text: "not P", value: (w) => !w.p },
    ],
    conclusion: { text: "not Q", value: (w) => !w.q },
  },
];

export const FORM_SETS = { connectives: CONNECTIVES, conditionals: CONDITIONALS };

const WORLDS: World[] = [
  { p: true, q: true },
  { p: true, q: false },
  { p: false, q: true },
  { p: false, q: false },
];

const tf = (b: boolean) => (b ? "true" : "false");

/** A world where every premise is true and the conclusion false: what an invalid argument has. */
export function isCounterexample(form: Form, w: World) {
  return form.premises.every((p) => p.value(w)) && !form.conclusion.value(w);
}

/**
 * Validity as a hunt: an argument is valid when no possible world makes all
 * its premises true and its conclusion false. Open the worlds one by one and
 * look for such a world. Finding one shows the argument is invalid; opening
 * all four and finding none shows it is valid. The forms are those built with
 * not, and and or, or (with forms="conditionals") the four forms with "if".
 */
export function WorldGrid({ forms = "connectives" }: { forms?: keyof typeof FORM_SETS }) {
  const FORMS = FORM_SETS[forms];
  const [which, setWhich] = useState(0);
  const [open, setOpen] = useState<boolean[]>(() => WORLDS.map(() => false));
  const form = FORMS[which];
  const found = WORLDS.findIndex((w, i) => open[i] && isCounterexample(form, w));
  const all = open.every(Boolean);
  const verdict = found !== -1 ? "invalid" : all ? "valid" : "hunting";

  const choose = (i: number) => {
    setWhich(i);
    setOpen(WORLDS.map(() => false));
  };

  return (
    <Figure
      kind="world-grid"
      title="World grid"
      description={
        <>
          An argument written with the letters P and Q, and four possible worlds, one for each way P
          and Q can be true or false. Opening a world shows whether each premise and the conclusion
          is true there. A world with every premise true and the conclusion false is a
          counterexample, and one is enough to show the argument is invalid. If none of the four is,
          the argument is valid.
        </>
      }
    >
      <Choice
        label="Argument"
        value={which}
        options={FORMS.map((f, i) => ({ value: i, label: f.name }))}
        onChange={choose}
      />
      <div className="mt-4 border border-line p-3 font-mono text-small" data-testid="argument">
        <ol className="list-decimal space-y-1 pl-6">
          {form.premises.map((p) => (
            <li key={p.text}>{p.text}</li>
          ))}
        </ol>
        <p className="mt-2 border-t border-fg-faint pt-2">So: {form.conclusion.text}</p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2" aria-label="Worlds">
        {WORLDS.map((w, i) => {
          const counter = open[i] && isCounterexample(form, w);
          return (
            <li key={i}>
              <button
                type="button"
                aria-expanded={open[i]}
                data-world={i}
                data-counterexample={counter ? "true" : undefined}
                onClick={() => setOpen((o) => o.map((v, j) => (j === i ? true : v)))}
                className={cn(
                  "flex min-h-24 w-full flex-col items-start gap-1 rounded-control border p-2.5 text-left font-mono text-small",
                  counter
                    ? "border-warning"
                    : open[i]
                      ? "border-fg-faint"
                      : "border-line hover:border-fg-faint",
                )}
              >
                <span className="text-fg">
                  World {i + 1}: P {tf(w.p)}, Q {tf(w.q)}
                </span>
                {open[i] ? (
                  <>
                    {form.premises.map((p) => (
                      <span key={p.text} className="text-fg-secondary">
                        {p.text}: {tf(p.value(w))}
                      </span>
                    ))}
                    <span className={counter ? "text-warning" : "text-fg-secondary"}>
                      So {form.conclusion.text}: {tf(form.conclusion.value(w))}
                    </span>
                  </>
                ) : (
                  <span className="text-fg-faint">Tap to open</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={verdict}>
        {verdict === "invalid"
          ? `World ${found + 1} makes every premise true and the conclusion false. One such world is enough: this argument is invalid.`
          : verdict === "valid"
            ? "In no world are the premises all true and the conclusion false. This argument is valid."
            : `${open.filter(Boolean).length} of 4 worlds opened, and no counterexample yet.`}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setOpen(WORLDS.map(() => true))} disabled={all}>
          Open every world
        </Control>
        <Control onClick={() => setOpen(WORLDS.map(() => false))} disabled={!open.some(Boolean)}>
          Close them
        </Control>
      </ControlRow>
    </Figure>
  );
}
