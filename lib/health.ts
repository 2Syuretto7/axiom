/**
 * Health report for /api/health, as Bedrock's.
 *
 * The report holds booleans and public deployment metadata only. It never
 * includes a secret, a connection string or an error message, so it is safe
 * to serve without sign-in.
 */

/** Every setting Axiom needs, grouped by what it is for. */
export const REQUIRED_CONFIG = {
  database: ["DATABASE_URL"],
  anthropic: ["ANTHROPIC_API_KEY"],
  auth: ["AUTH_SECRET", "SETUP_TOKEN"],
  cron: ["CRON_SECRET"],
} as const satisfies Record<string, readonly string[]>;

export type ConfigKey = keyof typeof REQUIRED_CONFIG;

export type Env = Readonly<Record<string, string | undefined>>;

export type HealthReport = {
  ok: boolean;
  database: boolean;
  /** Every migration this build ships has been applied. */
  schema: boolean;
  /** The passphrase hashing library loads and runs in this deployment. */
  hashing: boolean;
  /** The AI key works: the Anthropic API accepts it for every model Axiom uses. */
  ai: boolean;
  config: Record<ConfigKey, boolean>;
  environment: string;
  commit: string | null;
};

export function configPresence(env: Env): Record<ConfigKey, boolean> {
  const entries = Object.entries(REQUIRED_CONFIG).map(([key, names]) => [
    key,
    names.every((name) => (env[name] ?? "").trim().length > 0),
  ]);
  return Object.fromEntries(entries) as Record<ConfigKey, boolean>;
}

/**
 * Runs the probe and reports whether it succeeded within the time limit.
 * Any error or timeout counts as unhealthy; the error itself is discarded.
 */
export async function probeWithin(
  probe: () => Promise<unknown>,
  timeoutMs: number,
): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs);
  });
  try {
    return await Promise.race([
      probe().then(
        () => true,
        () => false,
      ),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function buildHealthReport({
  env,
  probeDatabase,
  probeSchema,
  probeHashing,
  probeAi,
  timeoutMs = 5000,
}: {
  env: Env;
  probeDatabase: () => Promise<unknown>;
  /** Resolves when the schema is current; rejects when it is behind. */
  probeSchema: () => Promise<unknown>;
  /** Resolves when the passphrase hashing library works here. */
  probeHashing: () => Promise<unknown>;
  /** Resolves when the Anthropic API accepts the key and knows every model in use. */
  probeAi: () => Promise<unknown>;
  timeoutMs?: number;
}): Promise<HealthReport> {
  const config = configPresence(env);
  const database = config.database ? await probeWithin(probeDatabase, timeoutMs) : false;
  const schema = database ? await probeWithin(probeSchema, timeoutMs) : false;
  const hashing = await probeWithin(probeHashing, timeoutMs);
  const ai = config.anthropic ? await probeWithin(probeAi, timeoutMs) : false;
  const ok = database && schema && hashing && ai && Object.values(config).every(Boolean);
  const sha = env.VERCEL_GIT_COMMIT_SHA ?? env.GITHUB_SHA;

  return {
    ok,
    database,
    schema,
    hashing,
    ai,
    config,
    environment: env.VERCEL_ENV ?? "local",
    commit: sha ? sha.slice(0, 12) : null,
  };
}
