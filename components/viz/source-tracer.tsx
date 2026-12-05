"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { holds, independent, reports, trace, type Source } from "@/lib/viz/reading";
import { Check, Cross } from "@/components/ui/icons";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type StoryKey = "retire" | "flood";

const STORIES: Record<StoryKey, { label: string; claim: string; sources: Source[] }> = {
  retire: {
    label: "The retirement",
    claim: "A famous cricketer will retire after the series.",
    sources: [
      { id: "insider", label: "one unnamed person close to the team", from: null },
      { id: "agency", label: "a news agency", from: "insider" },
      { id: "courier", label: "The Daily Courier", from: "agency" },
      { id: "star", label: "The Morning Star", from: "agency" },
      { id: "times", label: "City Times", from: "agency" },
      { id: "post", label: "The Evening Post", from: "agency" },
      { id: "weekly", label: "Sports Weekly", from: "agency" },
    ],
  },
  flood: {
    label: "The flood",
    claim: "The river burst its banks above the village on Monday night.",
    sources: [
      { id: "villager", label: "a villager who saw it", from: null },
      { id: "farmer", label: "a farmer on the far bank", from: null },
      { id: "gauge", label: "the district's river gauge", from: null },
      { id: "agency", label: "a news agency", from: "villager" },
      { id: "courier", label: "The Daily Courier", from: "agency" },
      { id: "times", label: "City Times", from: "agency" },
      { id: "radio", label: "a local radio report", from: "farmer" },
      { id: "bulletin", label: "the state flood bulletin", from: "gauge" },
    ],
  },
};

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Reports of one claim, each traced back to where it started. Copies of one
 * report rest on one source, however many there are: rule that source out
 * and they all fall together. Independent sources fall separately.
 */
export function SourceTracer() {
  const [key, setKey] = useState<StoryKey>("retire");
  const [ruledOut, setRuledOut] = useState<Set<string>>(() => new Set());
  const { sources, claim } = STORIES[key];
  const published = reports(sources);
  const behind = sources.filter((s) => !published.includes(s));
  const standing = published.filter((r) => holds(sources, ruledOut, r.id));
  const sourcesLeft = standing.length
    ? independent(
        sources,
        standing.map((r) => r.id),
      )
    : 0;
  const allSources = independent(
    sources,
    published.map((r) => r.id),
  );
  const verdict =
    ruledOut.size === 0
      ? allSources === 1
        ? "one-source"
        : "independent"
      : standing.length === 0
        ? "all-fall"
        : "some-stand";
  const name = (id: string) => sources.find((s) => s.id === id)!.label;

  const toggle = (id: string) =>
    setRuledOut((r) => {
      const next = new Set(r);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Figure
      kind="source-tracer"
      title="Source tracer"
      description={
        <>
          Several published reports of one claim, each traced back through whatever it copied to
          where the information started. However many reports there are, the number of independent
          sources is the number of separate starting points. Ruling out a source shows which reports
          fall with it: copies of one source all fall together, while independent ones stand or fall
          separately.
        </>
      }
    >
      <Choice
        label="Story"
        value={key}
        options={(Object.keys(STORIES) as StoryKey[]).map((k) => ({
          value: k,
          label: STORIES[k].label,
        }))}
        onChange={(k) => {
          setKey(k);
          setRuledOut(new Set());
        }}
      />
      <p className="mt-5 text-body text-fg">Claim: {claim}</p>
      <ol className="mt-4 space-y-3" data-testid="reports">
        {published.map((r) => {
          const up = holds(sources, ruledOut, r.id);
          return (
            <li
              key={`${key}-${r.id}`}
              data-report={r.id}
              data-stands={String(up)}
              className="border-t border-line pt-3"
            >
              <p className={cn("text-body", up ? "text-fg" : "text-fg-faint")}>
                {trace(sources, r.id)
                  .map((id, i) => (i === 0 ? name(id) : `from ${name(id)}`))
                  .join(", ")}
              </p>
              <span
                className={cn(
                  "mt-1 inline-flex items-center gap-1.5 font-mono text-mono-label uppercase",
                  up ? "text-fg-secondary" : "text-warning",
                )}
              >
                {up ? <Check /> : <Cross />}
                {up ? "Stands" : "Falls"}
              </span>
            </li>
          );
        })}
      </ol>
      <div role="group" aria-label="Rule out" className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-small text-fg-secondary">Rule out</span>
        {behind.map((s) => (
          <button
            key={`${key}-${s.id}`}
            type="button"
            aria-pressed={ruledOut.has(s.id)}
            onClick={() => toggle(s.id)}
            className={cn(
              "inline-flex h-10 items-center rounded-control border px-3 text-small",
              ruledOut.has(s.id)
                ? "border-focus bg-active-fill text-active"
                : "border-line bg-canvas text-fg-secondary hover:border-fg-faint hover:text-fg",
            )}
          >
            {s.label.charAt(0).toUpperCase() + s.label.slice(1)}
          </button>
        ))}
      </div>
      <VizStatus verdict={verdict}>
        {ruledOut.size === 0
          ? allSources === 1
            ? `${count(published.length, "report")}, and every one traces back to a single source: ${name(sources.find((s) => s.from === null)!.id)}.`
            : `${count(published.length, "report")}, from ${count(allSources, "independent source")}.`
          : standing.length === 0
            ? `All ${published.length} reports fall: they rested on what was ruled out.`
            : `${published.length - standing.length} of ${published.length} reports fall; ${count(standing.length, "report")} still ${standing.length === 1 ? "stands" : "stand"}, on ${count(sourcesLeft, "independent source")}.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={ruledOut.size === 0} onClick={() => setRuledOut(new Set())}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
