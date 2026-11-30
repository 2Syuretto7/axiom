/**
 * A stand-in for the Message Batches API, behind the real Anthropic SDK, so
 * the SDK's own request building and its results (JSON Lines) parsing run.
 * The test decides when a batch has ended and what each request returns.
 */
import Anthropic from "@anthropic-ai/sdk";

export type SentRequest = {
  custom_id: string;
  params: {
    model: string;
    max_tokens: number;
    system: string;
    messages: Array<{ role: string; content: string }>;
    output_config: { effort: string; format: { type: string; schema: Record<string, unknown> } };
  };
};

/** What one request comes back as: JSON for the model to have written, or a failure. */
export type Outcome = { json: Record<string, unknown> } | { error: string };

type Batch = { id: string; requests: SentRequest[]; ended: boolean };

const RESULTS_HOST = "https://api.anthropic.com";

export class FakeBatches {
  readonly batches: Batch[] = [];
  /** Every call made, as "METHOD path". */
  readonly calls: string[] = [];
  respond: (request: SentRequest) => Outcome = () => ({ error: "No answer set" });

  readonly client = new Anthropic({
    apiKey: "test-key-not-real",
    baseURL: RESULTS_HOST,
    maxRetries: 0,
    fetch: (input, init) => this.fetch(input, init),
  });

  end(id: string) {
    const b = this.batches.find((x) => x.id === id);
    if (!b) throw new Error(`No batch ${id}`);
    b.ended = true;
  }

  private batchObject(b: Batch) {
    return {
      id: b.id,
      type: "message_batch",
      processing_status: b.ended ? "ended" : "in_progress",
      request_counts: {
        processing: b.ended ? 0 : b.requests.length,
        succeeded: b.ended ? b.requests.length : 0,
        errored: 0,
        canceled: 0,
        expired: 0,
      },
      created_at: "2026-12-01T21:30:00Z",
      expires_at: "2026-12-02T21:30:00Z",
      ended_at: b.ended ? "2026-12-01T22:00:00Z" : null,
      archived_at: null,
      cancel_initiated_at: null,
      results_url: b.ended ? `${RESULTS_HOST}/v1/messages/batches/${b.id}/results` : null,
    };
  }

  private line(request: SentRequest) {
    const outcome = this.respond(request);
    if ("error" in outcome) {
      return {
        custom_id: request.custom_id,
        result: {
          type: "errored",
          error: { type: "error", error: { type: "api_error", message: outcome.error } },
        },
      };
    }
    return {
      custom_id: request.custom_id,
      result: {
        type: "succeeded",
        message: {
          id: `msg_${request.custom_id.replace(/[^a-z0-9]/gi, "").slice(0, 20)}`,
          type: "message",
          role: "assistant",
          model: request.params.model,
          content: [{ type: "text", text: JSON.stringify(outcome.json) }],
          stop_reason: "end_turn",
          stop_sequence: null,
          usage: {
            input_tokens: 1_200,
            output_tokens: 400,
            cache_creation_input_tokens: 0,
            cache_read_input_tokens: 0,
          },
        },
      },
    };
  }

  private async fetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
    const url = new URL(
      typeof input === "string" ? input : input instanceof URL ? input : input.url,
    );
    const method = init?.method ?? "GET";
    this.calls.push(`${method} ${url.pathname}`);
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

    if (method === "POST" && url.pathname === "/v1/messages/batches") {
      const body = JSON.parse(String(init?.body)) as { requests: SentRequest[] };
      const batch = {
        id: `msgbatch_${this.batches.length + 1}`,
        requests: body.requests,
        ended: false,
      };
      this.batches.push(batch);
      return json(this.batchObject(batch));
    }
    const m = /^\/v1\/messages\/batches\/([^/]+)(\/results)?$/.exec(url.pathname);
    const batch = m && this.batches.find((b) => b.id === m[1]);
    if (method === "GET" && batch && !m[2]) return json(this.batchObject(batch));
    if (method === "GET" && batch && m[2] && batch.ended) {
      const body = batch.requests.map((r) => JSON.stringify(this.line(r))).join("\n");
      return new Response(body, { headers: { "content-type": "application/binary" } });
    }
    return new Response(JSON.stringify({ type: "error", error: { type: "not_found_error" } }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
}
