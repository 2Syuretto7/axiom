/**
 * The rules behind the reading visualisations of Foundations 4: which
 * claims of an argument map still stand when premises are withdrawn, and
 * how many independent sources lie behind a set of reports.
 */

/** A claim in an argument map. A basic premise has no reasons; a derived claim has groups of linked claims. */
export type Claim = { id: number; text: string; reasons: number[][] };

const byId = (claims: readonly Claim[], id: number) => {
  const claim = claims.find((c) => c.id === id);
  if (!claim) throw new Error(`No claim ${id}`);
  return claim;
};

/**
 * Whether a claim still stands: a basic premise stands unless it is
 * withdrawn; a derived claim stands when at least one of its reasons has
 * every linked member standing.
 */
export function stands(
  claims: readonly Claim[],
  withdrawn: ReadonlySet<number>,
  id: number,
): boolean {
  const claim = byId(claims, id);
  if (claim.reasons.length === 0) return !withdrawn.has(id);
  return claim.reasons.some((group) => group.every((m) => stands(claims, withdrawn, m)));
}

/** The reasons for a claim that still stand: each a group of linked claims, all standing. */
export function liveReasons(
  claims: readonly Claim[],
  withdrawn: ReadonlySet<number>,
  id: number,
): number[][] {
  return byId(claims, id).reasons.filter((group) =>
    group.every((m) => stands(claims, withdrawn, m)),
  );
}

/** "linked" when a reason has two or more members, "convergent" when a claim has two or more reasons. */
export function supportKind(claim: Claim): "basic" | "linked" | "convergent" | "single" {
  if (claim.reasons.length === 0) return "basic";
  if (claim.reasons.length > 1) return "convergent";
  return claim.reasons[0].length > 1 ? "linked" : "single";
}

/** A report or an origin. An origin has no source; a report names the one it got its information from. */
export type Source = { id: string; label: string; from: string | null };

const sourceById = (sources: readonly Source[], id: string) => {
  const s = sources.find((x) => x.id === id);
  if (!s) throw new Error(`No source ${id}`);
  return s;
};

/** The chain from a source back to where it started, the source first and its origin last. */
export function trace(sources: readonly Source[], id: string): string[] {
  const chain = [id];
  let at = sourceById(sources, id);
  while (at.from !== null) {
    if (chain.includes(at.from)) throw new Error(`A loop of sources at ${at.from}`);
    chain.push(at.from);
    at = sourceById(sources, at.from);
  }
  return chain;
}

/** Where a source's information started. */
export const origin = (sources: readonly Source[], id: string) => trace(sources, id).at(-1)!;

/** The reports: sources nothing else copies. */
export const reports = (sources: readonly Source[]) =>
  sources.filter((s) => !sources.some((t) => t.from === s.id));

/** How many independent sources lie behind the given reports: their distinct origins. */
export function independent(sources: readonly Source[], ids: readonly string[]): number {
  return new Set(ids.map((id) => origin(sources, id))).size;
}

/** Whether a report still stands once some sources are ruled out: nothing on its chain may be. */
export const holds = (sources: readonly Source[], ruledOut: ReadonlySet<string>, id: string) =>
  trace(sources, id).every((s) => !ruledOut.has(s));
