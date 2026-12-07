"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross, Dashes } from "@/components/ui/icons";
import {
  FORMS,
  sentence,
  squareFrom,
  squareReason,
  type Form,
} from "@/lib/assess/logic/categorical";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const NAMES = { S: "S", P: "P", M: "M" };
const VALUE_WORD = { true: "True", false: "False", undetermined: "Undetermined" };

/** The reason for a corner's value, as a sentence: "As the contradictory of a false A." */
function reasonFor(given: Form, value: boolean, f: Form, traditional: boolean) {
  const why = squareReason(given, value, f, traditional).replace(/^[a-z]+(: |, )/, "");
  return `${why.charAt(0).toUpperCase()}${why.slice(1)}.`;
}

/**
 * The square of opposition, worked out from one corner. Choose a form and
 * whether it is true or false, and the square gives each other corner its
 * value with the relation that settles it, on the traditional reading or the
 * modern one, where only the contradictories survive.
 */
export function OppositionSquare() {
  const [given, setGiven] = useState<Form>("A");
  const [value, setValue] = useState(true);
  const [traditional, setTraditional] = useState(true);
  const values = squareFrom(given, value, traditional);
  const settled = FORMS.filter((f) => f !== given && values[f] !== "undetermined");
  const status =
    settled.length === 3
      ? `A ${value ? "true" : "false"} ${given} settles all three other corners.`
      : settled.length === 1
        ? `A ${value ? "true" : "false"} ${given} settles only its contradictory, the ${settled[0]}. The other two are undetermined${traditional ? "" : ", since without existential import only the diagonals hold"}.`
        : `A ${value ? "true" : "false"} ${given} settles ${settled.length} of the other three corners.`;

  return (
    <Figure
      kind="opposition-square"
      title="The square of opposition"
      description={
        <>
          The four forms at the corners of a square: A and E along the top, I and O along the
          bottom, with A above I and E above O. Choose one corner and whether it is true or false,
          and each other corner shows its value, true, false or undetermined, with the relation that
          settles it. Switch to the modern reading to drop existential import.
        </>
      }
    >
      <div className="space-y-3">
        <Choice
          label="Given"
          options={FORMS.map((f) => ({ value: f, label: f }))}
          value={given}
          onChange={setGiven}
        />
        <Choice
          label="It is"
          options={[
            { value: "true", label: "True" },
            { value: "false", label: "False" },
          ]}
          value={value ? "true" : "false"}
          onChange={(v) => setValue(v === "true")}
        />
        <Choice
          label="Reading"
          options={[
            { value: "traditional", label: "Traditional" },
            { value: "modern", label: "Modern" },
          ]}
          value={traditional ? "traditional" : "modern"}
          onChange={(v) => setTraditional(v === "traditional")}
        />
      </div>
      <ul
        className="mt-4 grid grid-cols-2 gap-px border border-line bg-line"
        aria-label="The four corners"
        data-testid="square"
        data-settled={settled.length}
      >
        {FORMS.map((f) => {
          const v = values[f];
          const isGiven = f === given;
          return (
            <li
              key={f}
              data-corner={f}
              data-value={v}
              className={cn("min-h-32 bg-canvas p-3", isGiven && "bg-active-fill")}
            >
              <p className="font-mono text-small text-fg">
                {f}
                <span className="text-fg-secondary">
                  {" "}
                  · {sentence({ form: f, subject: "S", predicate: "P" }, NAMES)}
                </span>
              </p>
              <p
                className={cn(
                  "mt-2 inline-flex items-center gap-1.5 text-small",
                  v === "undetermined" ? "text-fg-secondary" : "text-fg",
                )}
              >
                <span aria-hidden="true">
                  {v === "true" ? (
                    <Check width={14} height={14} />
                  ) : v === "false" ? (
                    <Cross width={14} height={14} />
                  ) : (
                    <Dashes width={14} height={14} />
                  )}
                </span>
                {VALUE_WORD[v]}
              </p>
              <p className="mt-1 text-small text-fg-secondary">
                {isGiven ? "Given." : reasonFor(given, value, f, traditional)}
              </p>
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={settled.length === 3 ? "all" : settled.length === 1 ? "one" : "some"}>
        {status}
      </VizStatus>
    </Figure>
  );
}
