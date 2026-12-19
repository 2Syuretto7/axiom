import { body, guard, json, refuse } from "@/lib/assess/http";
import { answerFast } from "@/lib/review/session";

/** Marks a fast answer at once, as it stands. */
export async function POST(request: Request) {
  const refused = await guard(request);
  if (refused) return refused;
  const b = await body(request);
  const id = typeof b?.id === "string" ? b.id : "";
  const out = await answerFast(id, b?.response ?? null);
  if ("error" in out) return refuse(409, out.error ?? "This answer could not be marked.");
  return json(200, { ok: true, result: out.result });
}
