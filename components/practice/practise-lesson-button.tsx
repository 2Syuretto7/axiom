"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { practiseLesson } from "@/app/actions/learn";
import { Button } from "@/components/ui/button";

/**
 * Starts a lesson's questions where the reader is: the page refreshes in
 * place and the questions appear among its sections. When spaced review
 * questions open them, or from the end of a lesson, the page then goes up to
 * the first question.
 */
export function PractiseLessonButton({
  lessonId,
  children,
  busy,
  goToFirst = false,
  variant = "primary",
}: {
  lessonId: string;
  children: string;
  busy: string;
  goToFirst?: boolean;
  variant?: "primary" | "secondary";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);

  const start = () =>
    startTransition(async () => {
      setNotice(null);
      const r = await practiseLesson(lessonId);
      if (!r.ok) {
        setNotice(r.message);
        return;
      }
      router.refresh();
      if ((goToFirst || r.review) && r.first) whenShown(`question-${r.first}`);
    });

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="button" variant={variant} onClick={start} disabled={pending}>
        {pending ? busy : children}
      </Button>
      {notice ? (
        <p role="status" className="text-small text-fg-secondary">
          {notice}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Goes to a question once the refreshed page shows it. This button is gone by
 * then, replaced by the count of questions done, so the page is watched instead.
 */
function whenShown(id: string) {
  const go = () => {
    const el = document.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ block: "start" });
    el.querySelector<HTMLElement>("h2, h3")?.focus({ preventScroll: true });
    return true;
  };
  if (go()) return;
  const observer = new MutationObserver(() => {
    if (go()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 15_000);
}
