"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Frame";
import { recordPlan, usePlan } from "./plan";

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** The one tap the plan needs: this lesson's exercises are worked. Also closes a day's stretch problems. */
export function FinishLesson({ lesson }: { lesson: string }) {
  const router = useRouter();
  const [plan, setPlan] = usePlan(lesson);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!plan) return null;

  const problems = plan.today.steps.find((s) => s.kind === "problems" && s.ref === lesson && !s.done);
  const record = async (body: Parameters<typeof recordPlan>[0], thenLearn: boolean) => {
    setBusy(true);
    setError("");
    try {
      const reply = await recordPlan(body);
      setPlan(reply);
      if (thenLearn) router.push("/learn");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-10">
      <Eyebrow>Your plan</Eyebrow>
      {plan.finishedAt ? (
        <>
          <p className="mt-3 text-ink-secondary">Finished on {when(plan.finishedAt)}.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {problems ? (
              <Button variant="primary" disabled={busy} onClick={() => record({ action: "problems", lesson }, true)}>
                Done with the stretch problems
              </Button>
            ) : null}
            <Button variant="tertiary" disabled={busy} onClick={() => record({ action: "finish", lesson, finished: false }, false)}>
              Mark as not finished
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-ink-secondary">When you have worked the exercises, tap Finished. Learn then opens what comes next.</p>
          <div className="mt-4">
            <Button variant="primary" disabled={busy} onClick={() => record({ action: "finish", lesson, finished: true }, true)}>
              Finished
            </Button>
          </div>
        </>
      )}
      {error ? (
        <p className="mt-3 text-small text-error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
