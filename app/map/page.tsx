import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ConceptList } from "@/components/map/concept-list";
import { StatusLabel } from "@/components/map/status";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Check } from "@/components/ui/icons";
import { requireLearnerId } from "@/lib/auth/session";
import { loadMap, type MapBatch } from "@/lib/map/app";

export const metadata: Metadata = { title: "Map" };

/**
 * How a batch's lessons stand, in Bedrock's words, for its eyebrow:
 * "13 lessons · 2 complete · 1 mastered". A count of none is left out.
 */
function lessonsLine(lessons: MapBatch["lessons"]): string {
  const complete = lessons.filter((l) => l.state === "complete").length;
  const mastered = lessons.filter((l) => l.state === "mastered").length;
  return [
    `${lessons.length} ${lessons.length === 1 ? "lesson" : "lessons"}`,
    ...(complete > 0 ? [`${complete} complete`] : []),
    ...(mastered > 0 ? [`${mastered} mastered`] : []),
  ].join(" · ");
}

async function Batches() {
  const learnerId = await requireLearnerId();
  const batches = await loadMap(learnerId);
  const all = batches.flatMap((b) => b.concepts);
  const mastered = all.filter((c) => c.mastered).length;

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2" data-testid="map-totals">
        <Badge tone={mastered > 0 ? "strong" : "neutral"} icon={<Check />}>
          {mastered} of {all.length} mastered
        </Badge>
        <Badge>
          {batches.length} {batches.length === 1 ? "batch" : "batches"}
        </Badge>
      </div>
      {batches.length === 0 ? (
        <p className="mt-10 max-w-measure text-body text-fg-secondary">
          The first ideas are still being written. The map fills in as they arrive.
        </p>
      ) : null}
      {batches.map((b) => (
        <section key={b.id} aria-labelledby={`batch-${b.id}`} className="mt-12">
          <Eyebrow>
            {b.concepts.length} {b.concepts.length === 1 ? "idea" : "ideas"}
            {b.lessons.length > 0 ? (
              <>
                {" · "}
                <span data-testid="batch-lessons">{lessonsLine(b.lessons)}</span>
              </>
            ) : null}
          </Eyebrow>
          <h2 id={`batch-${b.id}`} className="mt-2 text-section-title">
            {b.title}
          </h2>
          {b.mastered ? (
            <div className="mt-3" data-testid="batch-mastered">
              <StatusLabel status="mastered" />
            </div>
          ) : null}
          <p className="mt-2 max-w-measure text-small text-fg-secondary">{b.summary}</p>
          <div className="mt-6 max-w-reading">
            <ConceptList batch={b} />
          </div>
        </section>
      ))}
    </>
  );
}

export default function MapPage() {
  return (
    <AppShell>
      <main id="main" className="flex-1 pt-8 pb-20">
        <Eyebrow>Your progress</Eyebrow>
        <h1 className="mt-3 text-page-title">Map</h1>
        <p className="mt-3 max-w-measure text-body text-fg-secondary">
          Every idea, in the order it is taught, and where you stand with it. Open one to see what
          it needs and what it opens up.
        </p>
        <Suspense fallback={<p className="mt-10 text-body text-fg-faint">Loading your map…</p>}>
          <Batches />
        </Suspense>
      </main>
    </AppShell>
  );
}
