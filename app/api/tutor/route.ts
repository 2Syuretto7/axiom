import { z } from "zod";
import { aiClient } from "@/lib/ai/client";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { NotFound } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/math/markdown";
import { MESSAGE_LIMIT, type TutorEvent } from "@/lib/tutor/events";
import {
  MESSAGES_PER_HOUR,
  placeTutor,
  tutorAvailable,
  tutorRefusal,
  TutorNotFound,
} from "@/lib/tutor/app";
import { learnerMessagesSince, loadThread, saveTurn } from "@/lib/tutor/store";
import { tutorTurn } from "@/lib/tutor/tutor";

/** A hint is drafted, checked and sometimes redrafted before it is sent. */
export const maxDuration = 120;

const bodySchema = z.object({
  scope: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("question"), instanceId: z.uuid() }),
    z.object({ kind: z.literal("lesson"), lessonId: z.string().min(1).max(200) }),
    z.object({
      kind: z.literal("capstone"),
      capstoneId: z.string().min(1).max(200),
      partId: z.string().min(1).max(200),
    }),
  ]),
  message: z.string().trim().min(1).max(MESSAGE_LIMIT),
});

const refuse = (status: number, message: string) => Response.json({ message }, { status });

/**
 * One turn with the tutor, streamed as newline-delimited JSON: the mode,
 * then the reply's text, then the reply as typeset HTML once it is saved.
 */
export async function POST(request: Request) {
  // Only this site's pages may talk to the tutor.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return refuse(403, "Not allowed.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return refuse(415, "Send JSON.");
  }

  const learnerId = await getCurrentLearnerId();
  if (!learnerId) return refuse(401, "Sign in to talk to the tutor.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return refuse(400, `Keep a message under ${MESSAGE_LIMIT} characters.`);
  const { scope, message } = parsed.data;

  const now = new Date();
  if (!(await tutorAvailable(now))) {
    return refuse(503, "The tutor is not available just now.");
  }
  const lastHour = await learnerMessagesSince(db(), learnerId, new Date(now.getTime() - 3_600_000));
  if (lastHour >= MESSAGES_PER_HOUR) {
    return refuse(
      429,
      "That is a lot of questions for one hour. Give it a few minutes, then ask again.",
    );
  }

  let placed;
  try {
    placed = await placeTutor(learnerId, scope, now);
  } catch (e) {
    if (e instanceof NotFound || e instanceof TutorNotFound)
      return refuse(404, "No such question.");
    throw e;
  }
  const history = await loadThread(db(), learnerId, scope);

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let open = true;
      const send = (event: TutorEvent) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The page went away; the turn is still saved.
          open = false;
        }
      };
      try {
        const result = await tutorTurn(
          { client: aiClient(), db: db() },
          {
            learnerId,
            context: placed.context,
            history: history.map((m) => ({ role: m.role, content: m.content })),
            message,
            taught: placed.taught,
          },
          {
            onMode: (mode) => send({ type: "mode", mode }),
            onText: (text) => send({ type: "text", text }),
          },
        );
        const saved = await saveTurn(
          db(),
          learnerId,
          scope.kind === "question" ? { ...scope, lessonId: placed.lessonId } : scope,
          { content: message, intent: result.intent },
          { content: result.reply, hintLevel: result.hintLevel, leakCheck: result.leakCheck },
          now,
        );
        send({
          type: "done",
          id: saved.id,
          html: renderMarkdown(result.reply),
          learnerHtml: renderMarkdown(message),
          hintLevel: result.hintLevel,
        });
      } catch (e) {
        let text: string;
        try {
          text = tutorRefusal(e);
        } catch {
          console.error("Tutor turn failed", e);
          text = "Something went wrong with the tutor. Try again in a moment.";
        }
        send({ type: "error", message: text });
      } finally {
        if (open) controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
