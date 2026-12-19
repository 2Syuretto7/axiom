import { body, guard, json, refuse } from "@/lib/assess/http";
import { startFast } from "@/lib/review/session";

/** Start: the timer starts on the server, and only now is the question sent. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const id = typeof b?.id === "string" ? b.id : "";
  const view = await startFast(id);
  if (!view) return refuse(409, "This question has already been answered.");
  return json(200, { ok: true, question: view });
}
