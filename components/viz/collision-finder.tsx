"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  COLLISION_DOMAINS,
  COLLISION_RULES,
  collisions,
  listed,
  preimagesOf,
  signed,
} from "@/lib/viz/functions";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A rule on a small domain, with its outputs listed beside the inputs that
 * give them. An output with two or more inputs is a collision, and any
 * collision shows the function is not injective; changing the domain can
 * remove them.
 */
export function CollisionFinder() {
  const [ruleKey, setRuleKey] = useState(COLLISION_RULES[0].key);
  const [domainKey, setDomainKey] = useState(COLLISION_DOMAINS[0].key);
  const rule = COLLISION_RULES.find((r) => r.key === ruleKey)!;
  const domain = COLLISION_DOMAINS.find((d) => d.key === domainKey)!.members;
  const groups = preimagesOf(rule, domain);
  const shared = collisions(rule, domain);
  const injective = shared.length === 0;

  const first = shared[0];
  const status = injective
    ? `Injective: the ${domain.length} inputs give ${groups.length} different outputs, so no two inputs share one.`
    : `Not injective: f(${signed(first.inputs[0])}) = f(${signed(first.inputs[1])}) = ${signed(first.output)}. ${shared.length} ${shared.length === 1 ? "output is" : "outputs are"} shared, and the ${domain.length} inputs give only ${groups.length} different outputs.`;

  return (
    <Figure
      kind="collision-finder"
      title="Inputs that share an output"
      description={
        <>
          A rule chosen from a list, such as x squared or 2x + 1, on a domain of integers, either −3
          to 3 or 0 to 3. Each output is listed with the inputs that give it. An output with two or
          more inputs is marked: it shows the function is not injective. Changing the domain can
          take the shared outputs away, as it does for x squared on 0 to 3.
        </>
      }
    >
      <Choice
        label="Rule"
        options={COLLISION_RULES.map((r) => ({ value: r.key, label: r.label }))}
        value={ruleKey}
        onChange={setRuleKey}
      />
      <div className="mt-3">
        <Choice
          label="Domain"
          options={COLLISION_DOMAINS.map((d) => ({ value: d.key, label: d.label }))}
          value={domainKey}
          onChange={setDomainKey}
        />
      </div>
      <ul
        className="mt-4 grid gap-1.5"
        aria-label="Each output with the inputs that give it"
        data-testid="outputs"
        data-shared={shared.length}
        data-count={groups.length}
      >
        {groups.map((g) => {
          const many = g.inputs.length > 1;
          return (
            <li
              key={g.output}
              data-output={g.output}
              data-inputs={g.inputs.join(",")}
              className={cn(
                "flex flex-wrap items-baseline gap-x-3 border px-2 py-1.5 font-mono text-small",
                many ? "border-focus text-fg" : "border-line text-fg-secondary",
              )}
            >
              <span className="w-24 shrink-0">{`Output ${signed(g.output)}`}</span>
              <span>{`from ${listed(g.inputs)}`}</span>
              {many && <span className="text-active">shared</span>}
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={injective ? "injective" : "shared"}>{status}</VizStatus>
    </Figure>
  );
}
