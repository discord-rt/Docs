// Checks what a build can't: that every Rattle example is one that the library's own tests compile, and that every
// link of the site leads somewhere. The second needs `pnpm build` first.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BASE_PATH, TAG } from "../lib/site.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const library = resolve(root, process.env.LIBRARY ?? "../discord.rt");
const problems: string[] = [];

// ---- Examples

const flat = (text: string) => text.replace(/\s+/g, " ").trim();
const git = (...args: string[]) => execFileSync("git", ["-C", library, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
const sources = git("ls-tree", "-r", "--name-only", TAG, "README.md", "docs", "examples", "toolchain/template")
  .trim()
  .split("\n")
  .filter((it) => /\.(md|rt)$/.test(it));
const known = sources.map((it) => flat(git("show", `${TAG}:${it}`)));

let examples = 0;
const guides = join(root, "content/guides");
const texts = readdirSync(guides).map((it) => [it, readFileSync(join(guides, it), "utf8")] as const);
const blocks = texts.flatMap(([name, text]) => [...text.matchAll(/^```rattle[^\n]*\n([\s\S]*?)^```/gm)].map((it) => [name, it[1]] as const));
for (const [name, code] of blocks) {
  examples++;
  const wanted = flat(code);
  if (!known.some((it) => it.includes(wanted))) problems.push(`${name}: this example isn't in the library at ${TAG}:\n    ${wanted.slice(0, 110)}`);
}

// ---- Links

const out = join(root, "out");
let links = 0;
if (!existsSync(out)) problems.push("There is no folder `out`. Run `pnpm build` first.");
else {
  const files = readdirSync(out, { recursive: true, encoding: "utf8" });
  const all = new Set(files);
  const pages = new Map(
    files
      .filter((it) => it.endsWith(".html"))
      .map((it) => {
        const html = readFileSync(join(out, it), "utf8").replace(/<script\b[\s\S]*?<\/script>/g, "");
        return [it, { html, ids: new Set([...html.matchAll(/ id="([^"]+)"/g)].map((id) => id[1])) }] as const;
      }),
  );
  const missing = new Set<string>();
  const fileOf = (path: string) => (path === `${BASE_PATH}/` || path === BASE_PATH ? "index.html" : `${path.slice(BASE_PATH.length + 1)}.html`);
  for (const [page, { html }] of pages) {
    for (const [, href] of html.matchAll(/<a\b[^>]*? href="([^"]*)"/g)) {
      if (/^(https?|mailto):/.test(href)) continue;
      links++;
      const [path, place] = href.replaceAll("&amp;", "&").split("#");
      const file = path === "" ? page : fileOf(path);
      const target = pages.get(file);
      if (!target && !all.has(file.replace(/\.html$/, ""))) missing.add(`${page}: ${href} leads nowhere`);
      else if (place && target && !target.ids.has(decodeURIComponent(place))) missing.add(`${page}: ${href} names no part of that page`);
    }
  }
  const entries: { href: string }[] = JSON.parse(readFileSync(join(out, "search.json"), "utf8"));
  for (const { href } of entries) {
    links++;
    const [path, place] = href.split("#");
    const target = pages.get(fileOf(BASE_PATH + path));
    if (!target || (place && !target.ids.has(place))) missing.add(`search: ${href} leads nowhere`);
  }
  problems.push(...missing);
}

if (problems.length > 0) {
  console.error(problems.slice(0, 60).join("\n"));
  console.error(`\n${problems.length} problems`);
  process.exit(1);
}
console.log(`${examples} examples and ${links} links are fine`);
