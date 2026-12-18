import "server-only";
import { originAllowed, refuse, signedIn } from "@/lib/tutor/http";

export { json, refuse } from "@/lib/tutor/http";

/** Every assessment request: this site, signed in. A refusal to send, or null to go on. */
export async function guard(request: Request): Promise<Response | null> {
  if (!originAllowed(request)) return refuse(403, "Not allowed.");
  if (!(await signedIn(request))) return refuse(401, "Sign in first.");
  if (!process.env.DATABASE_URL) return refuse(503, "Study records are not set up on this deployment.");
  return null;
}

export async function body(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value = await request.json();
    return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
