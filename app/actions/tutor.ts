"use server";

import { z } from "zod";
import { requireLearnerId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { learning } from "@/lib/learn/app";
import { NotAllowed, NotFound } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/math/markdown";
import type { TutorScope } from "@/lib/tutor/events";
import { loadThread, workedExample, type StoredMessage } from "@/lib/tutor/store";

export type ThreadMessage = {
  id: string;
  role: "learner" | "tutor";
  kind: "message" | "worked_example";
  /** Typeset on the server; raw HTML in the source is escaped. */
  html: string;
};

type Refused = { ok: false; message: string };

const scopeSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("question"), instanceId: z.uuid() }),
  z.object({ kind: z.literal("lesson"), lessonId: z.string().min(1).max(200) }),
  z.object({
    kind: z.literal("capstone"),
    capstoneId: z.string().min(1).max(200),
    partId: z.string().min(1).max(200),
  }),
]);

const toThread = (m: StoredMessage): ThreadMessage => ({
  id: m.id,
  role: m.role,
  kind: m.kind,
  html: renderMarkdown(m.content),
});

/** The conversation so far in this place, for when the tutor opens. */
export async function loadTutorThread(
  raw: TutorScope,
): Promise<{ ok: true; messages: ThreadMessage[] } | Refused> {
  const learnerId = await requireLearnerId();
  const scope = scopeSchema.safeParse(raw);
  if (!scope.success) return { ok: false, message: "No such conversation." };
  const messages = await loadThread(db(), learnerId, scope.data);
  return { ok: true, messages: messages.map(toThread) };
}

/** After three genuine attempts: the full solution to a question like this one. */
export async function showWorkedExample(
  instanceId: string,
): Promise<{ ok: true; message: ThreadMessage } | Refused> {
  const learnerId = await requireLearnerId();
  if (!z.uuid().safeParse(instanceId).success) return { ok: false, message: "No such question." };
  try {
    const example = await workedExample(db(), learnerId, instanceId, {
      itemsByConcept: learning().itemsByConcept,
    });
    return {
      ok: true,
      message: {
        id: example.id,
        role: "tutor",
        kind: "worked_example",
        html: renderMarkdown(example.content),
      },
    };
  } catch (e) {
    if (e instanceof NotAllowed || e instanceof NotFound) return { ok: false, message: e.message };
    throw e;
  }
}
