"use client";

import { cn } from "@/lib/cn";

/** One answer from several, or every true one when `multiple` is set. */
export function ChoiceInput({
  name,
  optionsHtml,
  optionsLabel,
  multiple,
  value,
  onChange,
}: {
  name: string;
  optionsHtml: string[];
  /** Plain names for options that hold formulas, which typeset maths alone cannot give. */
  optionsLabel?: Array<string | null>;
  multiple: boolean;
  value: number[];
  onChange: (value: number[]) => void;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="sr-only">
        {multiple ? "Choose every true option" : "Choose one option"}
      </legend>
      {multiple ? (
        <p className="text-small text-fg-secondary">Choose every option that is true.</p>
      ) : null}
      {optionsHtml.map((html, i) => {
        const checked = value.includes(i);
        return (
          <label
            key={i}
            className={cn(
              "flex cursor-pointer items-start gap-3 border border-line px-3 py-2.5 text-body",
              checked ? "border-focus bg-active-fill" : "hover:border-line-input",
            )}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              aria-label={optionsLabel?.[i] ?? undefined}
              checked={checked}
              onChange={() =>
                onChange(multiple ? (checked ? value.filter((x) => x !== i) : [...value, i]) : [i])
              }
              className={cn(
                "mt-1 size-4 shrink-0 cursor-pointer appearance-none rounded-control border border-line-input bg-clip-content p-[3px]",
                "checked:border-focus checked:bg-focus",
              )}
            />
            {/* Rendered on the server by renderMarkdown, which escapes raw HTML. */}
            <span dangerouslySetInnerHTML={{ __html: html }} />
          </label>
        );
      })}
    </fieldset>
  );
}
