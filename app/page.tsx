import type { CSSProperties } from "react";
import { cache, Suspense } from "react";
import { learn } from "@/app/actions/learn";
import { SessionCheck } from "@/components/auth/session-check";
import { AppShell } from "@/components/layout/app-shell";
import { TimeZoneField } from "@/components/learn/time-zone-field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/ui/submit-button";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { batchTitle, findLesson } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { learning } from "@/lib/learn/app";
import { decide } from "@/lib/learn/engine";
import { loadStanding } from "@/lib/learn/standing";
import { loadSnapshot } from "@/lib/learn/store";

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

/** The footer's count: ideas, those mastered, and lessons complete. */
async function Standing({ total }: { total: number }) {
  const learnerId = await getCurrentLearnerId();
  if (!learnerId) return <Eyebrow as="span">{total} ideas</Eyebrow>;
  const { graph } = learning();
  const snapshot = await loadSnapshot(db(), learnerId);
  const standing = await loadStanding(db(), learnerId, graph, snapshot);
  const mastered = [...standing.ideas.values()].filter((i) => i.mastered).length;
  const complete = [...standing.lessons.values()].filter((s) => s !== "incomplete").length;
  return (
    <Eyebrow as="span">
      {total} ideas · {mastered} mastered · {complete} {complete === 1 ? "lesson" : "lessons"}{" "}
      complete
    </Eyebrow>
  );
}

export default function Home() {
  const { graph } = learning();
  const total = graph.concepts.size;
  const first = graph.lessons[0] ? findLesson(graph.lessons[0].id) : undefined;

  return (
    <AppShell
      footer={
        <Suspense fallback={<Eyebrow as="span">{total} ideas</Eyebrow>}>
          <Standing total={total} />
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
    </AppShell>
  );
}
