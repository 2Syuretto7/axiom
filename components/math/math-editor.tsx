"use client";

import "katex/dist/katex.min.css";
import { useDeferredValue, useLayoutEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/cn";
import { numberLines } from "@/lib/assess/rubric";
import {
  MATH_SHORTCUTS,
  applyMathShortcut,
  renderInline as inline,
  renderMarkdown,
} from "@/lib/math/markdown";

/**
 * Written answers: Markdown with formulas between dollar signs, and a live
 * preview underneath. Inside a formula, shortcuts turn typing into LaTeX:
 * "forall" becomes \forall, "->" becomes \to, "sqrt" becomes \sqrt{}.
 */
export function MathEditor({
  id,
  label,
  value,
  onChange,
  rows = 6,
  describedBy,
  readOnly = false,
  numbered = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  describedBy?: string;
  readOnly?: boolean;
  /** Preview line by line, numbered as a grader will see them. */
  numbered?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const deferred = useDeferredValue(value);
  const html = useMemo(() => (numbered ? "" : renderMarkdown(deferred)), [deferred, numbered]);
  const lines = useMemo(
    () => (numbered ? numberLines(deferred).map(inline) : []),
    [deferred, numbered],
  );

  useLayoutEffect(() => {
    if (caret.current !== null && ref.current) {
      ref.current.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
  }, [value]);

  const hintId = `${id}-shortcuts`;
  return (
    <div className="space-y-3">
      <textarea
        ref={ref}
        id={id}
        aria-label={label}
        aria-describedby={[hintId, describedBy].filter(Boolean).join(" ")}
        rows={rows}
        value={value}
        readOnly={readOnly}
        spellCheck
        onChange={(e) => {
          const t = e.currentTarget;
          const shortcut = applyMathShortcut(t.value, t.selectionStart);
          if (shortcut) {
            caret.current = shortcut.caret;
            onChange(shortcut.text);
          } else {
            onChange(t.value);
          }
        }}
        className={cn(
          "block w-full resize-y rounded-app border border-line-input bg-transparent px-3 py-2.5 font-mono text-small text-fg",
          "placeholder:text-fg-disabled focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-focus",
        )}
        placeholder="Write in words, with maths between dollar signs: $x^2 \ge 0$"
      />
      <p id={hintId} className="text-caption text-fg-faint">
        Inside $…$:{" "}
        {MATH_SHORTCUTS.slice(2, 10).map((s, i) => (
          <span key={s.typed}>
            {i > 0 ? " · " : ""}
            <span className="font-mono">{s.typed}</span> {s.shows}
          </span>
        ))}
      </p>
      <section aria-label="Preview" className="border-t border-line pt-3">
        <p className="font-mono text-mono-label uppercase text-fg-faint">Preview</p>
        {numbered ? (
          <ol className="math-preview mt-2 min-h-6 space-y-1">
            {lines.map((line, i) => (
              <li
                key={i}
                className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 text-body text-fg"
              >
                <span className="pt-0.5 font-mono text-small text-fg-faint">{i + 1}</span>
                {/* renderMarkdown escapes raw HTML and runs KaTeX without trust. */}
                <span className="min-w-0 break-words" dangerouslySetInnerHTML={{ __html: line }} />
              </li>
            ))}
          </ol>
        ) : (
          <div
            className="math-preview mt-2 min-h-6 text-body text-fg [&_p]:my-2"
            // renderMarkdown escapes raw HTML and runs KaTeX without trust.
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </section>
    </div>
  );
}
