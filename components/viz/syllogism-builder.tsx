"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import {
  FIGURES,
  FORMS,
  IMPORT_NAMES,
  RULES,
  VALID_NAMES,
  formName,
  rulesKept,
  sentence,
  syllogism,
  type Figure as FigureNumber,
  type Form,
} from "@/lib/assess/logic/categorical";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const NAMES = { S: "S", P: "P", M: "M" };

/**
 * Any of the 256 forms of syllogism, built from a mood and a figure,
 * written out in S, P and M, and tested against the five rules. A form
 * that keeps them all is valid; one that breaks only the last is valid when
 * every class has members.
 */
export function SyllogismBuilder() {
  const [major, setMajor] = useState<Form>("A");
  const [minor, setMinor] = useState<Form>("A");
  const [conclusion, setConclusion] = useState<Form>("A");
  const [figure, setFigure] = useState<FigureNumber>(1);
  const s = syllogism([major, minor, conclusion], figure);
  const kept = rulesKept(s);
  const name = formName([major, minor, conclusion], figure);
  const verdict = kept.every(Boolean)
    ? "valid"
    : kept.slice(0, 4).every(Boolean) && IMPORT_NAMES[name]
      ? "import"
      : "invalid";
  const broken = RULES.filter((_, i) => !kept[i]).length;
  const status =
    verdict === "valid"
      ? `${name}, ${VALID_NAMES[name]}, keeps all five rules: it is valid.`
      : verdict === "import"
        ? `${name} breaks only rule 5, so it is invalid as it stands, but valid if every class has members: the traditional ${IMPORT_NAMES[name]}.`
        : `${name} breaks ${broken} of the five rules, so it is invalid.`;

  const choose = (label: string, value: Form, set: (f: Form) => void) => (
    <Choice
      label={label}
      options={FORMS.map((f) => ({ value: f, label: f }))}
      value={value}
      onChange={set}
    />
  );

  return (
    <Figure
      kind="syllogism-builder"
      title="Syllogism builder"
      description={
        <>
          Choose the form of the major premise, the minor premise and the conclusion, and the
          figure, which says where the middle term M stands. The syllogism is written out in S, P
          and M, with its name if it has one, and checked against the five rules, each marked kept
          or broken.
        </>
      }
    >
      <div className="space-y-3">
        {choose("Major premise", major, setMajor)}
        {choose("Minor premise", minor, setMinor)}
        {choose("Conclusion", conclusion, setConclusion)}
        <Choice
          label="Figure"
          options={FIGURES.map((f) => ({ value: f, label: String(f) }))}
          value={figure}
          onChange={setFigure}
        />
      </div>
      <ol
        className="mt-4 space-y-1 border-l border-line pl-4 font-mono text-small text-fg"
        data-testid="form"
        data-form={name}
        aria-label={`The syllogism ${name}`}
      >
        <li>{sentence(s.major, NAMES)}.</li>
        <li>{sentence(s.minor, NAMES)}.</li>
        <li>So {sentence(s.conclusion, NAMES).replace(/^./, (c) => c.toLowerCase())}.</li>
      </ol>
      <ol className="mt-4 space-y-2" aria-label="The five rules" data-testid="rules">
        {RULES.map((rule, i) => (
          <li
            key={rule}
            data-rule={i + 1}
            data-kept={kept[i] ? "true" : "false"}
            className="flex items-start gap-2 text-small"
          >
            <span
              aria-hidden="true"
              className={cn("mt-0.5 shrink-0", kept[i] ? "text-fg-secondary" : "text-error")}
            >
              {kept[i] ? <Check width={14} height={14} /> : <Cross width={14} height={14} />}
            </span>
            <span className={kept[i] ? "text-fg-secondary" : "text-fg"}>
              {i + 1}. {rule}:{" "}
              <span className="font-mono uppercase">{kept[i] ? "kept" : "broken"}</span>
            </span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>{status}</VizStatus>
    </Figure>
  );
}
