import pg from "pg";

/**
 * Local and CI runs start from an empty learner table, so the setup flow can
 * run for real. Runs against a deployed preview never touch its database.
 */
export default async function globalSetup() {
  if (process.env.BASE_URL) return;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL to a disposable test database for the e2e tests.");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("truncate learner, auth_attempt, auth_throttle cascade");
  } finally {
    await client.end();
  }
}
