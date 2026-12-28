import { REPOSITORY, TAG } from "./site";

const KEPT = "newest-release";
const HOUR = 3_600_000;

/** Asks GitHub for the newest release, at most once an hour in each browser, since it only allows 60 questions an hour. */
async function ask(): Promise<string> {
  try {
    const kept = JSON.parse(localStorage.getItem(KEPT) ?? "null");
    if (kept && Date.now() - kept.at < HOUR) return kept.tag;
  } catch {
    // Without storage, it asks on each visit.
  }
  const answer = await fetch(`${REPOSITORY.replace("github.com", "api.github.com/repos")}/releases/latest`);
  const { tag_name: tag } = await answer.json();
  // It ends up in a command that people run, so it has to look like a version.
  if (!answer.ok || !/^v\d+\.\d+\.\d+$/.test(tag)) return TAG;
  try {
    localStorage.setItem(KEPT, JSON.stringify({ tag, at: Date.now() }));
  } catch {}
  return tag;
}

let newest: Promise<string> | undefined;

/** The tag of the newest release, or the one of this build if GitHub doesn't answer. */
export const newestTag = () => (newest ??= ask().catch(() => TAG));
