#!/usr/bin/env node
/**
 * Was this commit on main already tested, exactly as it is? As Bedrock's.
 *
 * A pull request merges by squashing. When its branch already held main,
 * the squashed commit's code (its tree) is exactly the branch's last commit,
 * whose CI passed before the merge gate let it in, so running CI again on
 * main checks nothing new. Prints `skip=true` for GitHub Actions only then;
 * anything else, including any error, prints `skip=false` and CI runs.
 *
 * Usage: node scripts/already-tested.mjs <owner/repo> <sha>
 * Needs GH_TOKEN with read access to contents, pull requests and checks.
 */

export const REQUIRED_CHECKS = ["Lint, types and unit tests", "Build and end-to-end"];

/**
 * @param {object} input
 * @param {string} input.sha The commit on main.
 * @param {string} input.tree Its tree.
 * @param {{ number: number, merge_commit_sha: string | null, head: { sha: string } }[]} input.pulls Pull requests GitHub links to the commit.
 * @param {(sha: string) => string} input.treeOf The tree of another commit.
 * @param {(sha: string) => { name: string, id: number, status: string, conclusion: string | null }[]} input.checksOf Check runs on a commit.
 * @returns {{ skip: boolean, reason: string }}
 */
export function decide({ sha, tree, pulls, treeOf, checksOf }) {
  const pull = pulls.find((p) => p.merge_commit_sha === sha);
  if (!pull) return { skip: false, reason: "No pull request merged as this commit." };
  const head = pull.head.sha;
  if (treeOf(head) !== tree) {
    return {
      skip: false,
      reason: `#${pull.number} merged with code its branch never had (main moved on), so CI runs.`,
    };
  }
  const runs = checksOf(head);
  for (const name of REQUIRED_CHECKS) {
    const latest = runs.filter((run) => run.name === name).sort((a, b) => b.id - a.id)[0];
    if (!latest || latest.status !== "completed" || latest.conclusion !== "success") {
      return {
        skip: false,
        reason: `#${pull.number}'s "${name}" did not pass on ${head.slice(0, 12)}, so CI runs.`,
      };
    }
  }
  return {
    skip: true,
    reason: `Same code as #${pull.number} at ${head.slice(0, 12)}, which passed every check.`,
  };
}

async function main() {
  const [repo, sha] = process.argv.slice(2);
  if (!repo || !sha) throw new Error("Give the repository and the commit.");
  const token = process.env.GH_TOKEN;
  const api = async (path) => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        "x-github-api-version": "2022-11-28",
      },
    });
    if (!response.ok)
      throw new Error(`GitHub answered ${response.status} for ${path.split("?")[0]}`);
    return response.json();
  };

  const [commit, pulls] = await Promise.all([
    api(`git/commits/${sha}`),
    api(`commits/${sha}/pulls`),
  ]);
  const pull = pulls.find((p) => p.merge_commit_sha === sha);
  const headTree = pull ? (await api(`git/commits/${pull.head.sha}`)).tree.sha : null;
  const checks = pull
    ? (await api(`commits/${pull.head.sha}/check-runs?per_page=100`)).check_runs
    : [];
  const { skip, reason } = decide({
    sha,
    tree: commit.tree.sha,
    pulls,
    treeOf: () => headTree,
    checksOf: () => checks,
  });
  console.error(reason);
  console.log(`skip=${skip}`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main().catch((error) => {
    console.error(`Could not tell, so CI runs: ${error instanceof Error ? error.message : error}`);
    console.log("skip=false");
  });
}
