import Link from "next/link";
import type { MapBatch } from "@/lib/map/app";
import { StatusLabel } from "./status";

const subject = (s: string) => (s === "mathematics" ? "Mathematics" : "Philosophy");

/**
 * The map in words: every concept, its subject, where the learner stands and
 * what it needs. A table on a wide screen; below 1024px each row becomes a
 * block of labelled lines.
 */
export function ConceptList({ batch }: { batch: MapBatch }) {
  const title = new Map(batch.concepts.map((c) => [c.id, c.title]));
  const needs = (id: string) => {
    const pre = batch.edges.filter((e) => e.to === id).map((e) => title.get(e.from)!);
    return pre.length ? pre.join(", ") : "Nothing before it";
  };
  const rows = [...batch.concepts].sort((a, b) => a.step - b.step || a.start - b.start);

  return (
    <div data-testid="concept-list">
      <table className="hidden w-full border-collapse text-small lg:table">
        <caption className="sr-only">{batch.title}, as a list</caption>
        <thead>
          <tr className="border-b border-line">
            {["Concept", "Subject", "Where you are", "Needs"].map((h) => (
              <th
                key={h}
                scope="col"
                className="py-2 pr-4 text-left font-mono text-mono-label font-normal uppercase text-fg-faint"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} className="border-b border-line">
              <th scope="row" className="py-3 pr-4 text-left font-normal">
                <Link
                  href={`/map/${c.id}`}
                  className="text-fg underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {c.title}
                </Link>
              </th>
              <td className="py-3 pr-4 text-fg-secondary">
                {subject(c.subject)} · <span className="font-mono">{c.course}</span>
              </td>
              <td className="py-3 pr-4">
                <StatusLabel status={c.status} />
              </td>
              <td className="py-3 text-fg-secondary">{needs(c.id)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="lg:hidden">
        {rows.map((c) => (
          <li key={c.id} className="border-b border-line py-4">
            <Link
              href={`/map/${c.id}`}
              className="text-body font-medium text-fg underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-focus"
            >
              {c.title}
            </Link>
            <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-small">
              <dt className="font-mono text-mono-label uppercase leading-5 text-fg-faint">
                Subject
              </dt>
              <dd className="text-right text-fg-secondary">
                {subject(c.subject)} · <span className="font-mono">{c.course}</span>
              </dd>
              <dt className="font-mono text-mono-label uppercase leading-5 text-fg-faint">
                Status
              </dt>
              <dd className="text-right">
                <StatusLabel status={c.status} />
              </dd>
              <dt className="font-mono text-mono-label uppercase leading-5 text-fg-faint">Needs</dt>
              <dd className="text-right text-fg-secondary">{needs(c.id)}</dd>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
