"use client";

import { useId, type ReactNode } from "react";
import { Alert } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  BASIC_RULES,
  DERIVED_RULES,
  RULE_NAMES,
  type ProofLine,
  type Rule,
} from "@/lib/assess/logic/fitch";
import { applyLogicShortcuts } from "@/lib/math/markdown";

/**
 * Proof mode for formal logic: numbered lines, each with a sentence, a rule
 * and what it cites. Subproofs are indented with a rule down their left side,
 * as in a Fitch proof. Typing "->" gives →, "&" gives ∧, "|" gives ∨, "~" ¬.
 */
export function ProofEditor({
  lines,
  onChange,
  issues = [],
  rules,
}: {
  lines: ProofLine[];
  onChange: (lines: ProofLine[]) => void;
  issues?: Array<{ line: number; message: string }>;
  rules?: readonly Rule[];
}) {
  const base = useId();
  const allowed = new Set<Rule>(rules ?? [...BASIC_RULES, ...DERIVED_RULES]);
  const lastDepth = lines.at(-1)?.depth ?? 0;

  const update = (i: number, patch: Partial<ProofLine>) =>
    onChange(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const add = (line: ProofLine) => onChange([...lines, line]);

  return (
    <div className="space-y-4">
      <ol className="space-y-2">
        {lines.map((line, i) => {
          const n = i + 1;
          const lineIssues = issues.filter((x) => x.line === n);
          const errorId = `${base}-error-${n}`;
          const invalid = lineIssues.length > 0;
          return (
            <li key={i} className="flex items-start gap-2">
              <span className="w-6 shrink-0 pt-2.5 text-right font-mono text-small text-fg-faint">
                {n}
              </span>
              <span aria-hidden="true" className="flex shrink-0 self-stretch">
                {Array.from({ length: line.depth }, (_, d) => (
                  <span key={d} className="ml-1 w-2 border-l border-line-input" />
                ))}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-start gap-2">
                <input
                  aria-label={`Line ${n} sentence`}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? errorId : undefined}
                  value={line.formula}
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => {
                    const t = e.currentTarget;
                    const r = applyLogicShortcuts(t.value, t.selectionStart ?? t.value.length);
                    update(i, { formula: r.text });
                    requestAnimationFrame(() => t.setSelectionRange(r.caret, r.caret));
                  }}
                  className={cn(
                    "h-10 min-w-40 flex-[3_1_10rem] rounded-app border border-line-input bg-transparent px-3 font-mono text-small text-fg",
                    line.rule === "AS" && "border-t-2 border-t-fg-faint",
                    "focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-focus aria-invalid:border-error",
                  )}
                />
                <select
                  aria-label={`Line ${n} rule`}
                  aria-invalid={invalid || undefined}
                  value={line.rule}
                  onChange={(e) => update(i, { rule: e.currentTarget.value })}
                  className="h-10 w-20 shrink-0 rounded-app border border-line-input bg-canvas px-2 font-mono text-small text-fg focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <option value="">Rule</option>
                  <optgroup label="Basic">
                    {BASIC_RULES.filter((r) => allowed.has(r)).map((r) => (
                      <option key={r} value={r} title={RULE_NAMES[r]}>
                        {r}
                      </option>
                    ))}
                  </optgroup>
                  {DERIVED_RULES.some((r) => allowed.has(r)) ? (
                    <optgroup label="Derived">
                      {DERIVED_RULES.filter((r) => allowed.has(r)).map((r) => (
                        <option key={r} value={r} title={RULE_NAMES[r]}>
                          {r}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                </select>
                <input
                  aria-label={`Line ${n} cites`}
                  aria-invalid={invalid || undefined}
                  value={line.cites}
                  inputMode="numeric"
                  placeholder="1, 2-4"
                  onChange={(e) => update(i, { cites: e.currentTarget.value })}
                  className="h-10 w-20 shrink-0 rounded-app border border-line-input bg-transparent px-2 font-mono text-small text-fg placeholder:text-fg-disabled focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-focus"
                />
                <button
                  type="button"
                  aria-label={`Remove line ${n}`}
                  onClick={() => onChange(lines.filter((_, j) => j !== i))}
                  className="h-10 shrink-0 px-2 text-small text-fg-faint hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
                >
                  Remove
                </button>
                {invalid ? (
                  <p
                    id={errorId}
                    className="flex basis-full items-start gap-1.5 text-small text-error"
                  >
                    <Alert className="mt-0.5 shrink-0" />
                    <span>{lineIssues.map((x) => x.message).join(" ")}</span>
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="flex flex-wrap gap-2">
        <ToolButton onClick={() => add({ depth: lastDepth, formula: "", rule: "", cites: "" })}>
          Add line
        </ToolButton>
        <ToolButton
          onClick={() => add({ depth: lastDepth + 1, formula: "", rule: "AS", cites: "" })}
        >
          Open subproof
        </ToolButton>
        <ToolButton
          disabled={lastDepth === 0}
          onClick={() =>
            add({ depth: Math.max(0, lastDepth - 1), formula: "", rule: "", cites: "" })
          }
        >
          Close subproof
        </ToolButton>
      </div>
      <p className="text-caption text-fg-faint">
        Type <span className="font-mono">-&gt;</span> for →,{" "}
        <span className="font-mono">&amp;</span> for ∧, <span className="font-mono">|</span> for ∨,{" "}
        <span className="font-mono">~</span> for ¬, <span className="font-mono">&lt;-&gt;</span> for
        ↔ and <span className="font-mono">_|_</span> for ⊥. Cite subproofs as ranges, such as 3-5.
      </p>
    </div>
  );
}

function ToolButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="h-8 rounded-control border border-line-input px-3 text-dense text-fg-secondary hover:text-fg disabled:text-fg-disabled focus-visible:outline-2 focus-visible:outline-focus"
    >
      {children}
    </button>
  );
}
