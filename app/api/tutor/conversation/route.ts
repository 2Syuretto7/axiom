import { isSolutionId } from "@/lib/tutor/lesson";
import { hasApiKey, json, MISSING_KEY, parseScope, refuse, resolvePlace, signedIn } from "@/lib/tutor/http";
import { renderMarkdown, renderTranscript } from "@/lib/tutor/render";
import { findConversation, loadMessages } from "@/lib/tutor/store";

/** Loads a conversation: its last 40 messages, typeset, and the question's state. */
export async function GET(request: Request) {
  if (!(await signedIn(request))) return refuse(401, "Sign in to talk to the tutor.");
  const url = new URL(request.url);
  const questionId = url.searchParams.get("questionId");
  const scope = parseScope({
    kind: questionId ? "question" : "lesson",
    lessonId: url.searchParams.get("lessonId"),
    questionId,
  });
  const resolved = scope ? resolvePlace(scope) : null;
  if (!resolved) return refuse(404, "No such conversation.");

  const [conversation, messages] = await Promise.all([findConversation(resolved.place), loadMessages(resolved.place, 40)]);
  return json(200, {
    ok: true,
    messages: messages.map((m) => ({
      id: m.id,
      role: m.role,
      kind: m.kind,
      html:
        (m.kind === "solution_request" ? "<p>Solution</p>" : m.content ? renderMarkdown(m.content) : "") +
        (m.transcript ? renderTranscript(m.transcript) : ""),
      photoIds: m.photoIds,
      hintLevel: m.hintLevel,
    })),
    solved: Boolean(conversation?.solved) || isSolutionId(resolved.place.questionId),
    notice: hasApiKey() ? null : MISSING_KEY,
  });
}
