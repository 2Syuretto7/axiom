import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AnswerBox } from "@/components/practice/answer-box";
import { WrittenSample } from "@/components/practice/written-sample";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ArrowRight, Check } from "@/components/ui/icons";
import { StatusDot, StatusTag } from "@/components/ui/status-tag";
import { TextLink } from "@/components/ui/text-link";
import { toPublicItem } from "@/lib/assess/public-item";
import { SAMPLE_ITEMS } from "@/lib/assess/samples";
import { checkSampleAnswer } from "./actions";
import { writtenSample } from "./written-sample";

export const metadata: Metadata = { title: "Design system" };

/** Grading a written answer can take a minute or two. */
export const maxDuration = 300;

const swatches = [
  ["canvas", "bg-canvas"],
  ["raised", "bg-raised"],
  ["line", "bg-line"],
  ["line-input", "bg-line-input"],
  ["fg-faint", "bg-fg-faint"],
  ["fg-secondary", "bg-fg-secondary"],
  ["fg", "bg-fg"],
  ["accent-800", "bg-accent-800"],
  ["accent-700", "bg-accent-700"],
  ["accent-600", "bg-accent-600"],
  ["accent-500", "bg-accent-500"],
  ["accent-300", "bg-accent-300"],
  ["accent-200", "bg-accent-200"],
  ["accent-100", "bg-accent-100"],
  ["success", "bg-success"],
  ["error", "bg-error"],
  ["warning", "bg-warning"],
  ["idle", "bg-idle"],
] as const;

const typeScale = [
  ["Display 64/64", "text-display"],
  ["H2 small 48/52", "text-h2-small"],
  ["H3 large 40/44", "text-h3-large"],
  ["H3 32/36", "text-h3"],
  ["H4 28/36", "text-h4"],
  ["Page title 28/32", "text-page-title"],
  ["H5 20/24", "text-h5"],
  ["Lead 18/26", "text-lead"],
  ["Body 16/24", "text-body"],
  ["Small 14/20", "text-small"],
  ["Dense 13/18", "text-dense"],
  ["Caption 12/16", "text-caption"],
] as const;

const SAMPLE_LABELS: Record<string, string> = {
  "sample-fraction": "Algebra · a fraction in lowest terms",
  "sample-expand": "Algebra · multiply out",
  "sample-word": "A word or a name",
  "sample-statement": "Choice",
  "sample-truth-table": "Truth table",
  "sample-validity": "Validity, with a counterexample",
  "sample-proof": "Proof · Fitch style",
};

function Section({ label, children, id }: { label: string; children: ReactNode; id?: string }) {
  return (
    // As every page's sections, Settings' and Bedrock's alike: a rule, then 40px either side.
    <section id={id} className="scroll-mt-4 border-t border-line py-10">
      <h2 className="font-mono text-mono-section uppercase text-fg-faint">{label}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function WrittenSampleBox() {
  const item = writtenSample();
  return <WrittenSample item={toPublicItem(item.id, item.prompt, item.answer)} />;
}

export default function DesignPage() {
  return (
    <div className="mx-auto w-full max-w-page px-4 sm:px-8">
      <header className="pt-12 pb-10">
        <Eyebrow>Reference · Tokens and components</Eyebrow>
        <h1 className="mt-3 text-page-title">Design system</h1>
        <p className="mt-3 max-w-measure text-small text-fg-secondary">
          Every colour, size and control in Axiom comes from this page. If something here looks
          wrong, it is wrong everywhere.
        </p>
      </header>

      <Section label="Colour">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {swatches.map(([name, bg]) => (
            <li key={name} className="border border-line">
              <div className={`h-16 ${bg}`} />
              <p className="border-t border-line px-3 py-2 font-mono text-mono-label uppercase text-fg-faint">
                {name}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section label="Type">
        <ul className="space-y-6">
          {typeScale.map(([name, cls]) => (
            <li key={name} className="grid gap-2 sm:grid-cols-[200px_1fr] sm:items-baseline">
              <span className="font-mono text-mono-label uppercase text-fg-faint">{name}</span>
              <span className={`${cls} break-words`}>Every number has a successor</span>
            </li>
          ))}
          <li className="grid gap-2 sm:grid-cols-[200px_1fr] sm:items-baseline">
            <span className="font-mono text-mono-label uppercase text-fg-faint">
              Mono label 12/16
            </span>
            <span className="font-mono text-mono-label uppercase">Lesson 4 · Place value</span>
          </li>
          <li className="grid gap-2 sm:grid-cols-[200px_1fr] sm:items-baseline">
            <span className="font-mono text-mono-label uppercase text-fg-faint">Mono 12/20</span>
            <span className="font-mono text-mono">attempt 3 · hint level 1 · 00:42</span>
          </li>
        </ul>
      </Section>

      <Section label="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Learn</Button>
          <Button variant="secondary">Review</Button>
          <Button variant="compact">Continue</Button>
          <Button variant="tertiary" icon={<ArrowRight />}>
            Skip for now
          </Button>
          <Button disabled>Learn</Button>
        </div>
      </Section>

      <Section label="Links">
        <p className="max-w-measure text-body text-fg-secondary">
          A definition is only as good as its examples. <TextLink href="/">Counting</TextLink> comes
          first, and the rest follows.
        </p>
        <p className="mt-4">
          <TextLink href="/" arrow>
            Map
          </TextLink>
        </p>
      </Section>

      <Section label="Badges and status">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>13 concepts</Badge>
          <Badge tone="accent">Stage 0</Badge>
          <Badge tone="strong" icon={<Check />}>
            Mastered
          </Badge>
          <StatusTag status="success">Correct</StatusTag>
          <StatusTag status="error">Not yet</StatusTag>
          <StatusTag status="warning">Due for review</StatusTag>
          <StatusTag status="idle">Not started</StatusTag>
        </div>
        <div className="mt-6 flex flex-wrap gap-6 text-small text-fg-secondary">
          <StatusDot status="success" label="Mastered" />
          <StatusDot status="warning" label="Shaky" />
          <StatusDot status="error" label="Needs work" />
          <StatusDot status="idle" label="Locked" />
        </div>
      </Section>

      <Section label="Input">
        <label className="block max-w-measure-md">
          <span className="font-mono text-mono-label uppercase text-fg-faint">Your answer</span>
          <input
            className="mt-2 block h-10 w-full rounded-app border border-line-input bg-transparent px-3 text-small text-fg placeholder:text-fg-disabled"
            placeholder="Type a number"
          />
        </label>
      </Section>

      <Section label="Answer boxes" id="answers">
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
          {SAMPLE_ITEMS.map((item) => (
            <div key={item.id} data-testid={item.id} className="min-w-0">
              <p className="mb-4 font-mono text-mono-label uppercase text-fg-faint">
                {SAMPLE_LABELS[item.id]}
              </p>
              <AnswerBox
                item={toPublicItem(item.id, item.prompt, item.answer)}
                check={checkSampleAnswer}
              />
            </div>
          ))}
          <div className="min-w-0 lg:col-span-2" data-testid="sample-written">
            <p className="mb-4 font-mono text-mono-label uppercase text-fg-faint">
              Written proof · graded against a rubric
            </p>
            <WrittenSampleBox />
          </div>
        </div>
      </Section>
    </div>
  );
}
