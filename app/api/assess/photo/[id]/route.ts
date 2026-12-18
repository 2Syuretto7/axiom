import { refuse, signedIn } from "@/lib/tutor/http";
import { loadPhoto } from "@/lib/assess/store";

/** A photo of exam working, only to the signed-in learner. */
export async function GET(request: Request, ctx: RouteContext<"/api/assess/photo/[id]">) {
  if (!(await signedIn(request))) return refuse(401, "Sign in first.");
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return refuse(404, "No such photo.");
  const data = await loadPhoto(id);
  if (!data) return refuse(404, "No such photo.");
  return new Response(Buffer.from(data, "base64"), {
    headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff" },
  });
}
