import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { ConceptList } from "@/components/map/concept-list";
import { ConceptMap } from "@/components/map/concept-map";
import { StatusKey } from "@/components/map/status";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Check } from "@/components/ui/icons";
import { requireLearnerId } from "@/lib/auth/session";
import { loadMap } from "@/lib/map/app";

export const metadata: Metadata = { title: "Concept map" };

async function Maps() {
  const learnerId = await requireLearnerId();
  const batches = await loadMap(learnerId);
  const all = batches.flatMap((b) => b.concepts);
  const mastered = all.filter((c) => c.status === "mastered" || c.status === "review").length;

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
        <section
          key={b.id}
          aria-labelledby={`batch-${b.id}`}
          className="mt-12 border-t border-line pt-8"
        >
          <Eyebrow>
            {b.concepts.length} ideas · {b.steps} steps
          </Eyebrow>
          <h2 id={`batch-${b.id}`} className="mt-2 text-section-title">
            {b.title}
          </h2>
          <p className="mt-2 max-w-measure text-small text-fg-secondary">{b.summary}</p>
          <div className="mt-8">
            <ConceptMap batch={b} />
          </div>
          <div className="mt-6">
            <StatusKey />
          </div>
          <h3 className="mt-12 font-mono text-mono-section uppercase text-fg-faint">
            As a list
          </h3>
          <div className="mt-3">
            <ConceptList batch={b} />
          </div>
        </section>
      ))}
    </>
  );
}

export default function MapPage() {
  return (
    <AppShell crumbs={[{ label: "Concept map" }]}>
      <Eyebrow>Your progress</Eyebrow>
      <h1 className="mt-3 text-page-title">Concept map</h1>
      <p className="mt-3 max-w-measure text-body text-fg-secondary">
        Every idea in the course, what each one builds on, and where you stand with it. Open any
        idea to see what it needs and what it opens up.
      </p>
      <Suspense fallback={<p className="mt-10 text-body text-fg-faint">Drawing your map…</p>}>
        <Maps />
      </Suspense>
    </AppShell>
  );
}
