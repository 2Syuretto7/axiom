import type { CSSProperties } from "react";
import { cache, Suspense } from "react";
import { learn } from "@/app/actions/learn";
import { SessionCheck } from "@/components/auth/session-check";
import { Frame } from "@/components/layout/frame";
import { TimeZoneField } from "@/components/learn/time-zone-field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { batchTitle, findLesson } from "@/lib/content/lessons";
import { SPEND } from "@/lib/ai/budget";
import { currentSpend } from "@/lib/ai/usage";
import { db } from "@/lib/db/client";
import { learning } from "@/lib/learn/app";
import { decide } from "@/lib/learn/engine";
import { loadSnapshot, masteredCount } from "@/lib/learn/store";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/** What a press of Learn would do now, worked out once per request. */
const nextStep = cache(async () => {
  const learnerId = await getCurrentLearnerId();
  if (!learnerId) return null;
  return decide(learning().graph, await loadSnapshot(db(), learnerId));
});

function LearnForm() {
  return (
    <form action={learn}>
      <TimeZoneField />
      <SubmitButton busy="Opening">Learn</SubmitButton>
    </form>
  );
}

/**
 * Learn works from the first paint, before the learner's state has loaded:
 * the button decides on the server when it is pressed. Only when there is
 * nothing to do now is it set aside.
 */
async function LearnControl() {
  const step = await nextStep();
  return step && step.action !== "rest" ? <LearnForm /> : <Button disabled>Learn</Button>;
}

async function LearnLine() {
  return (await nextStep())?.line ?? "\u00a0";
}

/**
 * Learn, and one quiet line saying what it will do and why. The two arrive
 * once, and only what is inside them streams in, so nothing on the page
 * vanishes and fades in again when the learner's state arrives.
 */
function LearnRow() {
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={delay(520)}>
        <Suspense fallback={<LearnForm />}>
          <LearnControl />
        </Suspense>
      </div>
      {/* A no-break space holds the line's height while it loads. */}
      <p
        className="follow-in mt-4 text-small text-fg-faint"
        style={delay(620)}
        data-testid="learn-line"
      >
        <Suspense fallback={"\u00a0"}>
          <LearnLine />
        </Suspense>
      </p>
    </>
  );
}

/** Before the first batch is written: Learn, set aside, and why. */
function NothingYet() {
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={delay(520)}>
        <Button disabled>Learn</Button>
      </div>
      <p
        className="follow-in mt-4 text-small text-fg-faint"
        style={delay(620)}
        data-testid="learn-line"
      >
        Your first lesson opens once Foundations 1 is written.
      </p>
    </>
  );
}

async function Mastered({ total }: { total: number }) {
  const learnerId = await getCurrentLearnerId();
  if (!learnerId) return <Eyebrow as="span">{total} concepts</Eyebrow>;
  const [n, spend] = await Promise.all([masteredCount(db(), learnerId), currentSpend(db())]);
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <Eyebrow as="span">
        {total} concepts · {n} mastered
      </Eyebrow>
      {/* The quiet notice: from 80 per cent of the monthly AI cap. */}
      {spend.state === "ok" ? null : (
        <TextLink href="/settings" className="text-small">
          AI spending: USD {spend.spentUsd.toFixed(2)} of USD {SPEND.softCapUsd} this month
        </TextLink>
      )}
    </span>
  );
}

export default function Home() {
  const { graph } = learning();
  const total = graph.concepts.size;
  const first = graph.lessons[0] ? findLesson(graph.lessons[0].id) : undefined;

  return (
    <Frame
      headerRight={
        <nav aria-label="Pages" className="flex items-center gap-6">
          <TextLink href="/map" className="text-small">
            Concept map
          </TextLink>
          <TextLink href="/portfolio" className="text-small">
            Portfolio
          </TextLink>
          <TextLink href="/settings" className="text-small">
            Settings
          </TextLink>
        </nav>
      }
      footer={
        <Suspense fallback={<Eyebrow as="span">{total} concepts</Eyebrow>}>
          <Mastered total={total} />
        </Suspense>
      }
    >
      <Suspense fallback={null}>
        <SessionCheck />
      </Suspense>
      {/* One screen: the page is centred in the space between the bar and the
          footer, and keeps only a little padding of its own, so it never needs
          a scrollbar (tests/e2e/home.spec.ts). */}
      <main id="main" className="flex flex-1 flex-col justify-center py-8 short:py-4">
        <Eyebrow>{first ? batchTitle(first.batch) : "Foundations 1 · Opens soon"}</Eyebrow>
        <BurnHeadline
          text="From counting to the frontier."
          className="mt-4 max-w-[12em] text-h3-large sm:text-h2-small lg:text-display"
        />
        <p
          className="follow-in mt-6 max-w-measure text-lead text-fg-secondary short:mt-4"
          style={delay(420)}
        >
          Mathematics and philosophy, taught from first principles, one connected idea at a time.
        </p>
        {first ? <LearnRow /> : <NothingYet />}
      </main>
    </Frame>
  );
}
