import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

import { readChanges, releaseAction } from "./planning.mjs";
import { prepareDraft } from "./prepare-draft.mjs";
import { resolveRelease } from "./release.mjs";

const product = process.argv[2];
const current = resolveRelease(product);
const {
  GITHUB_OUTPUT,
  GITHUB_REPOSITORY,
  GITHUB_SHA,
  INITIAL_PRODUCT,
  RUNNER_TEMP,
  GITHUB_RUN_ID,
  GITHUB_SERVER_URL,
} = process.env;
if (!GITHUB_OUTPUT || !GITHUB_REPOSITORY || !GITHUB_SHA)
  throw new Error("Run release planning from the Releases workflow.");
const branch = `release/${product}`;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const tags = git("tag", "--merged", "HEAD", "--list", product + "-v*")
  .split("\n")
  .filter((tag) => /^(library|plugin)-v\d+\.\d+\.\d+$/.test(tag));
const tagged = tags.includes(current.tag);
const requested = INITIAL_PRODUCT === product;
const initial = tags.length === 0;
const merged = !initial && !tagged ? mergedDraft() : undefined;
const action = releaseAction({ initial, requested, tagged, merged });

if (requested && action !== "publish")
  throw new Error("Initial release requires no previous tags for " + product);
if (action === "publish") {
  const notes = initial
    ? firstReleaseNotes()
    : (await uppt()).stripPrNotes(merged.body ?? "").trim();
  if (!notes) throw new Error("Add release notes to the merged PR before retrying.");
  mkdirSync(current.directory, { recursive: true });
  writeFileSync(join(current.directory, "notes.md"), notes + "\n");
  output("publish", current.tag);
}
if (action === "plan") await planDraft();
if (action === "wait" && !initial && !tagged)
  throw new Error("Expected a merged release PR for " + current.tag);

function output(action, tag) {
  appendFileSync(GITHUB_OUTPUT, "action=" + action + "\ntag=" + tag + "\n");
}

function firstReleaseNotes() {
  const setup =
    product === "library"
      ? "Add `design/nuxt-ui.figcraft` in **Assets → Libraries**. The plugin is optional."
      : "Import `plugin/figcraft-plugin.json` in **Plugins → Development**.";
  return `Download \`${current.archive}\` and extract it. ${setup}`;
}

function uppt() {
  return import(pathToFileURL(resolve(".uppt/scripts/update-changelog.ts")).href);
}

function github(path) {
  return JSON.parse(
    execFileSync("gh", ["api", `repos/${GITHUB_REPOSITORY}/${path}`], { encoding: "utf8" }),
  );
}

function mergedDraft() {
  const pulls = github(`commits/${GITHUB_SHA}/pulls`);
  return pulls.find(
    (pr) =>
      pr.merged_at &&
      pr.merge_commit_sha === GITHUB_SHA &&
      pr.base.ref === "main" &&
      pr.head.repo?.full_name === GITHUB_REPOSITORY &&
      pr.head.ref === branch &&
      pr.user.login === "github-actions[bot]",
  );
}

async function planDraft() {
  const log = git("log", "--no-merges", "-z", "--format=%H%x00%s%x00%b", current.tag + "..HEAD");
  const changes = readChanges(log, product);
  if (!changes.length) return;
  const {
    dropRevertedCommits,
    determineBump,
    incVersion,
    formatChangelog,
    extractPreamble,
    setPrNotes,
  } = await uppt();
  const commits = dropRevertedCommits(changes);
  if (!commits.length) return;
  const bump = determineBump(commits);
  // Keep minor releases for features during 0.x. Breaking changes also advance the minor.
  const version = incVersion(
    current.version,
    current.version.startsWith("0.") && bump === "minor" ? "major" : bump,
  );
  const { tag } = resolveRelease(product, { version });
  const [owner, repo] = GITHUB_REPOSITORY.split("/");
  const notes = formatChangelog(commits, {
    owner,
    repo,
    fromRef: { name: current.tag, ref: current.tag },
    toRef: tag,
    packageScopes: [product],
  });
  prepareDraft(product, { version });
  const [pr] = github(`pulls?state=open&base=main&head=${owner}:${branch}`);
  const preview = `[Download the verified preview](${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}) from the workflow artifacts.`;
  const intro = setPrNotes(extractPreamble(pr?.body) ?? "", preview, true).trim();
  writeFileSync(
    join(RUNNER_TEMP, product + ".md"),
    [intro, `## 👉 ${tag}`, notes].join("\n\n") + "\n",
  );
  if (pr) appendFileSync(GITHUB_OUTPUT, `number=${pr.number}\n`);
  output("draft", tag);
}
