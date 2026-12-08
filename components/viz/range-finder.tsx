"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  RANGE_DOMAINS,
  RANGE_RULES,
  RANGE_STRIP,
  rangeOf,
  roster,
  signed,
} from "@/lib/viz/functions";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A rule on a small domain of integers, with the codomain the integers. Each
 * input's output is listed, and the outputs are marked on a stretch of the
 * codomain: the marked numbers are the range, and the rest of the
 * codomain is never reached.
 */
export function RangeFinder() {
  const [ruleKey, setRuleKey] = useState(RANGE_RULES[0].key);
  const [domainKey, setDomainKey] = useState(RANGE_DOMAINS[0].key);
  const rule = RANGE_RULES.find((r) => r.key === ruleKey)!;
  const domain = RANGE_DOMAINS.find((d) => d.key === domainKey)!.members;
  const values = rangeOf(rule, domain);

  const status = `f(x) = ${rule.label} on {${signed(domain[0])}, …, ${signed(domain.at(-1)!)}} has range ${roster(values)}: ${values.length} ${values.length === 1 ? "value" : "values"} from ${domain.length} inputs. The range is a subset of the codomain, and every other integer is in the codomain but never reached.`;

  return (
    <Figure
      kind="range-finder"
      title="Finding the range"
      description={
        <>
          A rule chosen from a list, such as x squared or 2x, on a domain of integers, either −3 to
          3 or 0 to 3, with the integers as its codomain. Each input is listed with its output.
          Below, the integers from −6 to 9 stand for part of the codomain, and the outputs are
          marked on them: the marked numbers are the range. Changing the domain changes the range,
          though the rule stays the same.
        </>
      }
    >
      <Choice
        label="Rule"
        options={RANGE_RULES.map((r) => ({ value: r.key, label: r.label }))}
        value={ruleKey}
        onChange={setRuleKey}
      />
      <div className="mt-3">
        <Choice
          label="Domain"
          options={RANGE_DOMAINS.map((d) => ({ value: d.key, label: d.label }))}
          value={domainKey}
          onChange={setDomainKey}
        />
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-small text-fg-secondary">
        {domain.map((x) => (
          <li key={x}>{`f(${signed(x)}) = ${signed(rule.f(x))}`}</li>
        ))}
      </ul>
      <ol
        className="mt-4 flex flex-wrap gap-1"
        aria-label="The integers from −6 to 9, with the range marked"
        data-testid="strip"
        data-range={values.join(",")}
      >
        {RANGE_STRIP.map((n) => {
          const hit = values.includes(n);
          return (
            <li
              key={n}
              data-n={n}
              data-hit={hit ? "true" : "false"}
              className={cn(
                "flex h-9 w-9 items-center justify-center border font-mono text-mono-label tabular-nums",
                hit ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              {signed(n)}
              <span className="sr-only">{hit ? ", in the range" : ", not reached"}</span>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={ruleKey}>{status}</VizStatus>
    </Figure>
  );
}
