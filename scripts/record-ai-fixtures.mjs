#!/usr/bin/env node
/**
 * Records real Messages API responses as test fixtures, so the AI layer's
 * tests replay what the API actually sends. Costs well under one US cent.
 *
 *   ANTHROPIC_API_KEY=... node scripts/record-ai-fixtures.mjs
 *
 * Refusals and the runaway-spending fixture cannot be produced on demand and
 * stay hand-written to the documented shape.
 */
import { writeFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Set ANTHROPIC_API_KEY to record fixtures.");
  process.exit(1);
}
const client = new Anthropic();
const FALLBACK = { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" };

// Long enough to pass the minimum cacheable prefix, so the second call reads the cache.
const tutor = [
  "You are Axiom's tutor. You give hints, never answers or worked solutions.",
  "Keep every reply to two sentences. Ask a question that points the learner at the next step.",
  ...Array.from(
    { length: 120 },
    (_, i) => `Rule ${i + 1}: never state the final number or the final choice.`,
  ),
].join("\n");

const jobs = [
  {
    name: "tutor-hint",
    params: {
      model: "claude-sonnet-5-5",
      max_tokens: 4000,
      system: [{ type: "text", text: tutor, cache_control: { type: "ephemeral" } }],
      output_config: { effort: "low" },
      messages: [
        {
          role: "user",
          content:
            "A 20 m fence has a post every 2 m, both ends included. How many posts? I said 10.",
        },
      ],
      ...FALLBACK,
    },
  },
  { name: "tutor-hint-cached", same: "tutor-hint" },
  {
    name: "grading-structured",
    params: {
      model: "claude-opus-5-5",
      max_tokens: 16000,
      system: [
        {
          type: "text",
          text: "Grade the learner's argument against the rubric. Be strict and brief.",
          cache_control: { type: "ephemeral" },
        },
      ],
      output_config: {
        effort: "high",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              score: { type: "number" },
              criteria: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    met: { type: "boolean" },
                    note: { type: "string" },
                  },
                  required: ["id", "met", "note"],
                  additionalProperties: false,
                },
              },
            },
            required: ["score", "criteria"],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: "user",
          content:
            "Rubric: (pairing) the argument pairs the two collections one to one; (conclusion) it says why the counts must agree.\n\nArgument: I paired each cup with a saucer and none were left over, so there are as many cups as saucers.",
        },
      ],
      ...FALLBACK,
    },
  },
  {
    name: "intent",
    params: {
      model: "claude-haiku-5-5",
      max_tokens: 1000,
      system: [
        {
          type: "text",
          text: "Classify the learner's message as current_question, lesson_theory, future_concept or other.",
          cache_control: { type: "ephemeral" },
        },
      ],
      output_config: {
        effort: "low",
        format: {
          type: "json_schema",
          schema: {
            type: "object",
            properties: {
              intent: {
                type: "string",
                enum: ["current_question", "lesson_theory", "future_concept", "other"],
              },
            },
            required: ["intent"],
            additionalProperties: false,
          },
        },
      },
      messages: [
        { role: "user", content: "Why does counting in a different order give the same answer?" },
      ],
    },
  },
  {
    name: "truncated",
    params: {
      model: "claude-sonnet-5-5",
      max_tokens: 60,
      output_config: { effort: "low" },
      messages: [{ role: "user", content: "Write three paragraphs on why zero is a number." }],
      ...FALLBACK,
    },
  },
];

const recorded = new Map();
for (const job of jobs) {
  const params = job.same ? recorded.get(job.same) : job.params;
  recorded.set(job.name, params);
  const m = await client.beta.messages.stream(params).finalMessage();
  const message = {
    id: m.id,
    model: m.model,
    content: m.content,
    stop_reason: m.stop_reason,
    stop_details: m.stop_details ?? null,
    usage: m.usage,
  };
  writeFileSync(
    `tests/fixtures/anthropic/${job.name}.json`,
    JSON.stringify(
      {
        recorded: new Date().toISOString().slice(0, 10),
        source: "Recorded from the Messages API with scripts/record-ai-fixtures.mjs.",
        message,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    `${job.name}: ${m.stop_reason}, ${m.usage.input_tokens} in, ${m.usage.output_tokens} out`,
  );
}
