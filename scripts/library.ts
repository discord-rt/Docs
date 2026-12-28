// The library's code at one release. It comes from GitHub and goes in `.library`, so no other clone is needed.
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REPOSITORY } from "../lib/site.ts";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const folder = resolve(root, ".library");

const run = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });

/** The tag of the newest release. GitHub leaves out drafts, pre-releases, and tags without a release. */
export async function newestTag(): Promise<string> {
  // This address leads to the release's page. Unlike GitHub's API, it has no limit that Vercel's builds would share.
  const answer = await fetch(`${REPOSITORY}/releases/latest`, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(15_000) });
  const tag = answer.headers.get("location")?.match(/\/releases\/tag\/(v\d+\.\d+\.\d+)$/)?.[1];
  if (!tag) throw new Error(`GitHub named no release (status ${answer.status})`);
  return tag;
}

/** Gets a release, if it isn't there yet, and gives a function that runs git in it. */
export function library(tag: string) {
  const git = (...args: string[]) => run("-C", folder, ...args);
  run("init", "--quiet", "--bare", folder);
  if (git("tag", "--list", tag).trim() === "") git("fetch", "--quiet", "--depth", "1", `${REPOSITORY}.git`, `refs/tags/${tag}:refs/tags/${tag}`);
  return git;
}
