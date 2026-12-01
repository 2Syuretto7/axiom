/**
 * Reads the content folder: batch graphs (YAML) and lesson front matter (MDX).
 * Pure Node, no Next.js, so the validator and the app share one loader.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { parse as parseYaml } from "yaml";
import { lessonSections } from "./sections";
import {
  batchFileSchema,
  capstoneFileSchema,
  itemFileSchema,
  lessonFrontMatterSchema,
  type BatchFile,
  type CapstoneFile,
  type Concept,
  type Edge,
  type Item,
  type LessonFrontMatter,
} from "./schema";

export type BatchInfo = BatchFile["batch"];
export type ConceptInfo = Concept & { batch: string };
export type LessonInfo = LessonFrontMatter & {
  file: string;
  /** Its section headings, in order: practice questions sit after them. */
  sections: string[];
};
export type ItemInfo = Item & { file: string };
export type CapstoneInfo = CapstoneFile["capstone"] & {
  parts: CapstoneFile["parts"];
  file: string;
};

export type Content = {
  batches: BatchInfo[];
  concepts: Map<string, ConceptInfo>;
  edges: Edge[];
  lessons: LessonInfo[];
  items: ItemInfo[];
  capstones: CapstoneInfo[];
  /** Problems found while reading: parse and schema errors. */
  problems: string[];
};

function filesUnder(dir: string, ext: string): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries
    .flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory()
        ? filesUnder(full, ext)
        : full.endsWith(ext)
          ? [full]
          : [];
    })
    .sort();
}

/** Splits `---\nyaml\n---\nbody` into its parts. */
export function splitFrontMatter(source: string): { data: unknown; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: null, body: source };
  return { data: parseYaml(match[1]), body: match[2] };
}

export function loadContent(root = process.cwd()): Content {
  const problems: string[] = [];
  const batches: BatchInfo[] = [];
  const concepts = new Map<string, ConceptInfo>();
  const edges: Edge[] = [];
  const lessons: LessonInfo[] = [];
  const items: ItemInfo[] = [];
  const capstones: CapstoneInfo[] = [];

  for (const file of filesUnder(join(root, "content/graph"), ".yaml")) {
    const where = relative(root, file);
    let raw: unknown;
    try {
      raw = parseYaml(readFileSync(file, "utf8"));
    } catch (e) {
      problems.push(`${where}: not valid YAML (${(e as Error).message})`);
      continue;
    }
    const parsed = batchFileSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        problems.push(`${where}: ${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }
    batches.push(parsed.data.batch);
    for (const c of parsed.data.concepts) {
      if (concepts.has(c.id)) problems.push(`${where}: concept ${c.id} is defined twice`);
      concepts.set(c.id, { ...c, batch: parsed.data.batch.id });
    }
    edges.push(...parsed.data.edges);
  }

  for (const file of filesUnder(join(root, "content/lessons"), ".mdx")) {
    const where = relative(root, file);
    const { data, body } = splitFrontMatter(readFileSync(file, "utf8"));
    const parsed = lessonFrontMatterSchema.safeParse(data);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        problems.push(`${where}: front matter ${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }
    lessons.push({ ...parsed.data, file: where, sections: lessonSections(body) });
  }

  for (const file of filesUnder(join(root, "content/items"), ".yaml")) {
    const where = relative(root, file);
    let raw: unknown;
    try {
      raw = parseYaml(readFileSync(file, "utf8"));
    } catch (e) {
      problems.push(`${where}: not valid YAML (${(e as Error).message})`);
      continue;
    }
    const parsed = itemFileSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        problems.push(`${where}: ${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }
    items.push(...parsed.data.items.map((item) => ({ ...item, file: where })));
  }

  for (const file of filesUnder(join(root, "content/capstones"), ".yaml")) {
    const where = relative(root, file);
    let raw: unknown;
    try {
      raw = parseYaml(readFileSync(file, "utf8"));
    } catch (e) {
      problems.push(`${where}: not valid YAML (${(e as Error).message})`);
      continue;
    }
    const parsed = capstoneFileSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        problems.push(`${where}: ${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }
    capstones.push({ ...parsed.data.capstone, parts: parsed.data.parts, file: where });
  }

  batches.sort((a, b) => a.order - b.order);
  return { batches, concepts, edges, lessons, items, capstones, problems };
}
