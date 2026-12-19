import { body, guard, json, refuse } from "@/lib/assess/http";
import { finishSlowProblem } from "@/lib/review/session";

/** A slow problem: "check" records it once the tutor has found it solved; "give_up" ends it and shows the solution. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const id = typeof b?.id === "string" ? b.id : "";
  const action = b?.action === "give_up" ? "give_up" : b?.action === "check" ? "check" : null;
  if (!action) return refuse(400, "Say what to do.");
  const view = await finishSlowProblem(id, action);
  if (!view) return refuse(404, "No such problem.");
  return json(200, { ok: true, problem: view });
}
