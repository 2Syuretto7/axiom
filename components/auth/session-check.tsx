import { requireLearnerId } from "@/lib/auth/session";

/**
 * Sends anyone without a valid session to sign in. Renders nothing, so a page
 * can keep its static shell and put this inside a Suspense boundary.
 */
export async function SessionCheck() {
  await requireLearnerId();
  return null;
}
