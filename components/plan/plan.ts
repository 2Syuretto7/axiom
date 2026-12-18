"use client";

import { useEffect, useState } from "react";
import { call } from "@/components/assess/api";
import type { Today } from "@/lib/plan/schedule";

export type { Today };
export type PlanReply = { today: Today; finishedAt: string | null };

/** Today's plan, fetched fresh. undefined while loading; null when it cannot be read. */
export function usePlan(lesson?: string): [PlanReply | null | undefined, (reply: PlanReply) => void] {
  const [state, setState] = useState<PlanReply | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    call<PlanReply>(`/api/plan${lesson ? `?lesson=${encodeURIComponent(lesson)}` : ""}`)
      .then((reply) => live && setState(reply))
      .catch(() => live && setState(null));
    return () => {
      live = false;
    };
  }, [lesson]);
  return [state, setState];
}

export function recordPlan(body: { action: "finish" | "problems"; lesson: string; finished?: boolean }) {
  return call<PlanReply>("/api/plan", { body });
}
