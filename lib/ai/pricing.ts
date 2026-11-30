/**
 * What a call costs, from its token counts. List prices in US dollars per
 * million tokens, as of November 2026. Cache writes cost 1.25 times the
 * input price for five minutes and twice it for an hour; batch requests cost
 * half of everything.
 */
export type Price = {
  input: number;
  output: number;
  cacheRead: number;
  /** Haiku charges more once a prompt passes 100,000 tokens. */
  longContext?: { above: number; input: number; output: number; cacheRead: number };
};

export const PRICES: Record<string, Price> = {
  "claude-opus-5-5": { input: 4, output: 20, cacheRead: 0.2 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1 },
  "claude-haiku-5-5": {
    input: 0.1,
    output: 0.5,
    cacheRead: 0.01,
    longContext: { above: 100_000, input: 0.5, output: 2.5, cacheRead: 0.05 },
  },
  // Models a declined request can fall back to.
  "claude-opus-5": { input: 5, output: 25, cacheRead: 0.5 },
  "claude-opus-4-8": { input: 5, output: 25, cacheRead: 0.5 },
  "claude-sonnet-5": { input: 2, output: 10, cacheRead: 0.2 },
  "claude-fable-5-2": { input: 8, output: 40, cacheRead: 0.2 },
};

/** For a model not listed: the dearest known price, so the meter never under-counts. */
export const UNKNOWN_PRICE: Price = { input: 10, output: 50, cacheRead: 1 };

export type TokenCounts = {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite5m: number;
  cacheWrite1h: number;
};

export function priceOf(model: string | null | undefined): Price {
  return (model && PRICES[model]) || UNKNOWN_PRICE;
}

export function costOf(model: string | null | undefined, t: TokenCounts, batch = false): number {
  const base = priceOf(model);
  const prompt = t.input + t.cacheRead + t.cacheWrite5m + t.cacheWrite1h;
  const p =
    base.longContext && prompt > base.longContext.above ? { ...base, ...base.longContext } : base;
  const usd =
    (t.input * p.input +
      t.output * p.output +
      t.cacheRead * p.cacheRead +
      t.cacheWrite5m * p.input * 1.25 +
      t.cacheWrite1h * p.input * 2) /
    1_000_000;
  return batch ? usd / 2 : usd;
}

type UsageLike = {
  input_tokens: number;
  output_tokens: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_creation?: { ephemeral_5m_input_tokens: number; ephemeral_1h_input_tokens: number } | null;
  iterations?: Array<{
    type: string;
    model?: string | null;
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
    cache_creation?: {
      ephemeral_5m_input_tokens: number;
      ephemeral_1h_input_tokens: number;
    } | null;
  }> | null;
};

function counts(u: {
  input_tokens?: number;
  output_tokens?: number;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
  cache_creation?: { ephemeral_5m_input_tokens: number; ephemeral_1h_input_tokens: number } | null;
}): TokenCounts {
  const written = u.cache_creation_input_tokens ?? 0;
  const oneHour = u.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  return {
    input: u.input_tokens ?? 0,
    output: u.output_tokens ?? 0,
    cacheRead: u.cache_read_input_tokens ?? 0,
    cacheWrite1h: oneHour,
    cacheWrite5m: Math.max(0, written - oneHour),
  };
}

/**
 * The cost of one response. When the API reports iterations (a fallback
 * model took over, say), each is priced at the model that ran it.
 */
export function costOfUsage(
  requestedModel: string,
  usage: UsageLike,
  batch = false,
): { usd: number; tokens: TokenCounts } {
  const total = counts(usage);
  const priced = (usage.iterations ?? []).filter(
    (i) => i.type === "message" || i.type === "fallback_message",
  );
  if (priced.length === 0) return { usd: costOf(requestedModel, total, batch), tokens: total };
  const usd = priced.reduce(
    (sum, i) => sum + costOf(i.model ?? requestedModel, counts(i), batch),
    0,
  );
  const tokens = priced.map(counts).reduce(
    (a, b) => ({
      input: a.input + b.input,
      output: a.output + b.output,
      cacheRead: a.cacheRead + b.cacheRead,
      cacheWrite5m: a.cacheWrite5m + b.cacheWrite5m,
      cacheWrite1h: a.cacheWrite1h + b.cacheWrite1h,
    }),
    { input: 0, output: 0, cacheRead: 0, cacheWrite5m: 0, cacheWrite1h: 0 },
  );
  return { usd, tokens };
}
