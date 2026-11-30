import { connection } from "next/server";

/**
 * Liveness check. Runs at request time, so a 200 here proves the deployment's
 * server functions are up, not just its static files.
 */
export async function GET() {
  await connection();
  return Response.json(
    {
      status: "ok",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
      environment: process.env.VERCEL_ENV ?? "development",
    },
    { headers: { "cache-control": "no-store" } },
  );
}
