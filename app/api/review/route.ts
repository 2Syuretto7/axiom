import { after } from "next/server";
import { guard, json } from "@/lib/assess/http";
import { callClaude, hasApiKey } from "@/lib/tutor/claude";
import { loadSession, topUp } from "@/lib/review/session";

// Writing and checking questions for the buffer runs after the reply, and can take minutes.
export const maxDuration = 300;

/** Today's review session. Questions still to be written are written after the reply. */
export async function GET(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const { view, needs } = await loadSession();
  const writing = hasApiKey() && needs.length > 0;
  if (writing) after(() => topUp(callClaude, needs));
  return json(200, { ok: true, ...view, writing, canWrite: hasApiKey() });
}
