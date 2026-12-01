/**
 * What the browser is told about an item: the prompt and what the input needs,
 * never the expected answer.
 */
import type { AnswerSpec } from "./answers";
import type { Form } from "./expression-forms";
import type { Rule } from "./logic/fitch";
import { CRITERIA, type Genre } from "./rubric";
import { renderInline as inline, renderMarkdown } from "@/lib/math/markdown";

export type PublicItem = { id: string; promptHtml: string } & (
  | { kind: "expression"; form: Form }
  | { kind: "choice"; optionsHtml: string[]; multiple: boolean }
  | { kind: "truth-table"; formula: string }
  | { kind: "validity"; premises: string[]; conclusion: string }
  | { kind: "fitch"; premises: string[]; goal: string; rules?: readonly Rule[] }
  | {
      kind: "written";
      genre: Genre;
      /** What the answer is marked on: the criteria's names, never the item's guides or anchors. */
      criteria: string[];
    }
);

export function toPublicItem(id: string, prompt: string, spec: AnswerSpec): PublicItem {
  const promptHtml = renderMarkdown(prompt);
  switch (spec.kind) {
    case "expression":
      return { id, promptHtml, kind: "expression", form: spec.form };
    case "choice":
      return {
        id,
        promptHtml,
        kind: "choice",
        optionsHtml: spec.options.map(inline),
        multiple: spec.correct.length > 1,
      };
    case "truth-table":
      return { id, promptHtml, kind: "truth-table", formula: spec.formula };
    case "validity":
      return {
        id,
        promptHtml,
        kind: "validity",
        premises: spec.premises,
        conclusion: spec.conclusion,
      };
    case "fitch":
      return {
        id,
        promptHtml,
        kind: "fitch",
        premises: spec.premises,
        goal: spec.goal,
        rules: spec.rules,
      };
    case "written":
      return {
        id,
        promptHtml,
        kind: "written",
        genre: spec.genre,
        criteria: spec.rubric.map((r) => CRITERIA[spec.genre][r.criterion]?.label ?? r.criterion),
      };
  }
}
