import { refuse, signedIn } from "@/lib/tutor/http";
import { loadPhotos } from "@/lib/tutor/store";

/** A photo of the learner's working, only to the signed-in learner. */
export async function GET(request: Request, ctx: RouteContext<"/api/tutor/photo/[id]">) {
  if (!(await signedIn(request))) return refuse(401, "Sign in to talk to the tutor.");
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return refuse(404, "No such photo.");
  const [photo] = await loadPhotos([id]);
  if (!photo) return refuse(404, "No such photo.");
  return new Response(Buffer.from(photo.data, "base64"), {
    headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff" },
  });
}
