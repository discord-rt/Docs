// Finds the library's newest release on GitHub, and writes content/generated from it: the version, the API reference
// as JSON, and the few documents that are shown as they are. `pnpm build` starts with this.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import GithubSlugger from "github-slugger";
import type { Api, Item, Member, Topic } from "../lib/api-types.ts";
import { REPOSITORY, TAG as LAST } from "../lib/site.ts";
import { library, newestTag, root } from "./library.ts";

const out = resolve(root, "content/generated");

let TAG: string;
let git: ReturnType<typeof library>;
try {
  TAG = await newestTag();
  git = library(TAG);
} catch (problem) {
  // The files of the last sync are in the repository, so the site can be built without GitHub.
  console.warn(`Can't get the newest release, so the docs stay at ${LAST}. ${problem}`);
  process.exit(0);
}
const show = (path: string) => git("show", `${TAG}:${path}`);

const topics: Topic[] = [
  { id: "client", title: "Client", about: "Starting a bot, and what its handlers get." },
  { id: "rest", title: "Rest", about: "Everything a bot does on Discord." },
  { id: "event", title: "Events", about: "What happened on Discord." },
  { id: "model", title: "Models", about: "Users, servers, channels and messages, as they come from Discord." },
  { id: "message", title: "Messages", about: "What a bot sends: messages, embeds and polls." },
  { id: "component", title: "Components", about: "Buttons, menus, blocks and forms." },
  { id: "interaction", title: "Interactions", about: "Commands, clicks and the answers to them." },
  { id: "framework", title: "Framework", about: "Commands with options, checks and cooldowns." },
  { id: "collector", title: "Collectors", about: "Waiting for the next messages, clicks or reactions." },
  { id: "cache", title: "Cache", about: "What a bot knows without asking." },
  { id: "endpoint", title: "HTTP and sign-in", about: "Interactions over HTTP, web pages and signing in with Discord." },
  { id: "helpers", title: "Helpers", about: "Tokens, errors, times, text, permissions and limits." },
  { id: "models", title: "Server types", about: "Discord's types for everything about a server, in discord_rt::types." },
  { id: "requests", title: "Settings and queries", about: "What functions of Rest send, in discord_rt::types." },
  { id: "enums", title: "Kinds and choices", about: "Discord's enums, in discord_rt::types." },
  { id: "voice", title: "discord_voice", about: "Playing and hearing sound in voice channels." },
  { id: "mock", title: "discord_mock", about: "A pretend Discord for tests." },
];

function topicOf(crate: string, path: string): string {
  if (crate === "discord_voice") return "voice";
  if (crate === "discord_mock") return "mock";
  const inside = path.split("/src/")[1].replace(/\.rt$/, "").split("/");
  if (inside[0] === "generated") return inside[1];
  if (inside[0] === "login") return "endpoint";
  return topics.some((it) => it.id === inside[0]) ? inside[0] : "helpers";
}

// ---- Which names a crate gives to others

function exportsOf(text: string) {
  const names = new Set<string>();
  const modules = new Set<string>();
  for (const [, what] of text.matchAll(/^pub use ([^;]+);/gm)) {
    const list = what.includes("{") ? what.slice(what.indexOf("{")) : what.split("::").at(-1)!;
    for (const [name] of list.matchAll(/\w+/g)) names.add(name);
  }
  for (const [, name] of text.matchAll(/^pub mod (\w+);/gm)) modules.add(name);
  return { names, modules };
}

// ---- Reading the code. It is written in one style, so lines are enough.

const DECLARED = /^pub (struct|enum|trait|const fn|fn|const|type) (\w+)/;
const HIDDEN = "    // Some of it is private.";

/** The lines of a function up to its body, or of a constant up to its end. */
function signature(lines: string[]): string {
  const isInside = lines[0].startsWith(" ");
  const code: string[] = [];
  for (const full of lines) {
    const line = isInside ? full.replace(/^ {4}/, "") : full;
    if (line.trim() === "{") break;
    if (/^\s*(ensures|requires) /.test(line)) continue;
    if (line.endsWith(" {")) {
      code.push(line.slice(0, -2));
      break;
    }
    code.push(line);
    if (line.endsWith(";") || line.endsWith("}")) break;
  }
  return code.join("\n");
}

/**
 * The endpoint that a function of `Rest` calls, for those whose comment doesn't name it. If the code has more than one
 * method or address, or makes the address from parts, there is none, since a wrong one would be worse.
 */
function endpoint(lines: string[]): string | undefined {
  const code = lines.slice(0, lines.indexOf("    }")).join("\n");
  const methods = new Set([...code.matchAll(/"(GET|POST|PUT|PATCH|DELETE)"/g)].map((it) => it[1]));
  const paths = new Set([...code.matchAll(/"(\/[^"]*)"/g)].map((it) => it[1].split("?")[0]));
  const [path] = paths;
  return methods.size === 1 && paths.size === 1 && /^\/[a-z]/.test(path) && !path.includes("{}") ? `${[...methods][0]} ${path}` : undefined;
}

/** A type with those of its fields that a program can use. */
function body(lines: string[], isStruct: boolean): string {
  const first = lines[0];
  if (first.endsWith(";") || first.endsWith("}")) {
    const [name, inside] = first.split(/\((.*)/s);
    return inside && !inside.startsWith("pub ") ? `${name}(..);` : first;
  }
  const code = [first];
  let comment: string[] = [];
  let isHidden = false;
  for (const line of lines.slice(1)) {
    if (line === "}") break;
    const text = line.trimStart();
    if (text.startsWith("///")) comment.push(line);
    else if (text.startsWith("//") || text.startsWith("#[") || text === "") continue;
    else if ((isStruct && !text.startsWith("pub ")) || text.startsWith("pub(crate)")) {
      comment = [];
      isHidden = true;
    } else {
      code.push(...comment, line);
      comment = [];
    }
  }
  if (isHidden) code.push(HIDDEN);
  return [...code, "}"].join("\n");
}

const items: Item[] = [];
const loose: { owner: string; member: Member }[] = [];

function read(crate: string, path: string, exported: ReturnType<typeof exportsOf>) {
  const text = show(path);
  const lines = text.split("\n");
  const file = path.split("/").at(-1)!.replace(/\.rt$/, "");
  const isGenerated = /\/generated\/(models|enums|requests)\.rt$/.test(path);
  const isModule = exported.modules.has(file);
  // The arithmetic of permissions is a crate of its own, which a bot sees as discord_rt::permissions.
  const publicCrate = crate === "permissions" || crate === "json" ? "discord_rt" : crate;
  const module = crate === "permissions" ? "permissions" : isModule ? file : undefined;
  const home = module ?? publicCrate;
  const isPublic = (name: string) =>
    crate === "json"
      ? name === "Value"
      : file === "lib" || isGenerated || isModule || exported.names.has(name);
  const prefix = isGenerated ? `${publicCrate}::types` : module ? `${publicCrate}::${module}` : publicCrate;

  if ((module || file === "lib") && crate !== "json" && !items.some((it) => it.name === home)) {
    const about = lines.slice(0, lines.findIndex((it) => !it.startsWith("//!"))).map((it) => it.replace(/^\/\/! ?/, ""));
    items.push({
      name: home,
      slug: module ? `${module}-module` : "functions",
      kind: "module",
      crate: publicCrate,
      path: module ? prefix : publicCrate,
      topic: module ? "helpers" : topicOf(publicCrate, "/src/lib.rt"),
      code: "",
      comment: about.join("\n"),
      source: `${path}#L1`,
      members: [],
    });
  }

  let comment: string[] = [];
  let owner: string | undefined;
  lines.forEach((line, at) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("///")) return void comment.push(trimmed.replace(/^\/\/\/ ?/, ""));
    if (trimmed.startsWith("#[")) return;
    if (line === "}") owner = undefined;
    // `impl Trait for Type` adds nothing that a page would show.
    if (line.startsWith("impl") && !line.includes(" for ")) owner = line.match(/^impl(?:<.*?>)? (\w+)/)?.[1];

    const source = `${path}#L${at + 1}`;
    const outer = line.match(DECLARED);
    const inner = owner && line.startsWith("    ") ? line.slice(4).match(DECLARED) : null;
    const toMember = (kind: string, name: string): Member => {
      const words = comment.join("\n");
      const named = words.match(/^`((?:GET|POST|PUT|PATCH|DELETE) \/\S*)`$/m)?.[1];
      const found = owner === "Rest" && kind !== "const" ? endpoint(lines.slice(at)) : undefined;
      const route = named ?? found;
      const sets = words.match(/^Sets Discord's `(\w+)`\.\n\n```/)?.[1];
      return {
        name,
        kind: kind === "const" ? "const" : "fn",
        code: signature(lines.slice(at)),
        comment: (named ? words.replace(`\`${named}\`\n\n`, "").replace(`\`${named}\``, "") : words).trim(),
        source,
        file,
        ...(route && { route }),
        ...(sets && { sets }),
      };
    };
    if (outer && isPublic(outer[2])) {
      const [, kind, name] = outer;
      if (/fn|const/.test(kind)) loose.push({ owner: home, member: toMember(kind, name) });
      else
        items.push({
          name,
          slug: name,
          kind: kind as Item["kind"],
          crate: publicCrate,
          path: `${prefix}::${name}`,
          topic: crate === "json" || module ? "helpers" : topicOf(publicCrate, path),
          code: kind === "type" ? signature(lines.slice(at)) : body(lines.slice(at), kind === "struct"),
          comment: comment.join("\n"),
          source,
          members: [],
        });
    } else if (inner) loose.push({ owner: owner!, member: toMember(inner[1], inner[2]) });
    comment = [];
  });
}

for (const crate of ["discord_rt", "discord_voice", "discord_mock", "json", "permissions"]) {
  const base = `library/${crate}/src`;
  const exported = exportsOf(show(`${base}/lib.rt`));
  const paths = git("ls-tree", "-r", "--name-only", TAG, base).trim().split("\n");
  for (const path of paths) {
    if (path.endsWith(".rt") && !path.includes("/tests")) read(crate, path, exported);
  }
}
for (const { owner, member } of loose) items.find((it) => it.name === owner)?.members.push(member);

const wanted = items.filter((it) => it.kind !== "module" || it.members.length > 0);
wanted.sort((a, b) => a.name.localeCompare(b.name, "en"));

const seen = new Set<string>();
for (const it of wanted) {
  // Not every disk tells `A` from `a`, and each of these is a file.
  const key = `${it.crate}/${it.slug}`.toLowerCase();
  if (seen.has(key)) throw new Error(`Two pages would be called ${key}`);
  seen.add(key);
  if (!topics.some((topic) => topic.id === it.topic)) throw new Error(`${it.name} has the unknown topic ${it.topic}`);
}

mkdirSync(out, { recursive: true });
const api: Api = { version: TAG.slice(1), topics, items: wanted };
writeFileSync(`${out}/api.json`, JSON.stringify(api, null, 1) + "\n");

writeFileSync(`${out}/release.json`, JSON.stringify({ version: api.version }) + "\n");

// The sidebar of the reference. It is a file of its own, so that not every page has to bring the whole list.
const sidebar = topics.map(({ title, id }) => ({
  title,
  links: wanted
    .filter((it) => it.topic === id)
    .map((it) => ({ href: `/reference/${it.crate}/${it.slug}`, title: it.kind !== "module" ? it.name : it.path.includes("::") ? it.path : `Functions of ${it.name}` })),
}));
writeFileSync(`${out}/reference-nav.json`, JSON.stringify(sidebar) + "\n");

// ---- Documents that are shown as they are

const pages: Record<string, string> = {
  "docs/SETUP.md": "/docs/first-bot",
  "docs/GUIDE.md": "/docs/events",
  "docs/FRAMEWORK.md": "/docs/framework",
  "docs/COMPONENTS.md": "/docs/components",
  "docs/CACHE.md": "/docs/cache",
  "docs/TESTING.md": "/docs/testing",
  "docs/HTTP.md": "/docs/http",
  "docs/LARGE_BOTS.md": "/docs/large-bots",
  "docs/HOSTING.md": "/docs/hosting",
  "docs/TUNNEL.md": "/docs/tunnel",
  "docs/TLS.md": "/docs/encryption",
  "docs/API.md": "/docs/servers",
  "docs/PARITY.md": "/docs/coverage",
  "docs/STABILITY.md": "/docs/stability",
  "docs/PROOFS.md": "/docs/proofs",
  "docs/VOICE.md": "/docs/voice",
  "CHANGELOG.md": "/docs/changelog",
};

/** `[TLS.md](..)` reads badly on a website, so such links get the name of the page. */
const titles: Record<string, string> = {
  "docs/SETUP.md": "Your first bot",
  "docs/GUIDE.md": "Events",
  "docs/FRAMEWORK.md": "The framework",
  "docs/COMPONENTS.md": "Components",
  "docs/CACHE.md": "Cache",
  "docs/TESTING.md": "Testing",
  "docs/HTTP.md": "Interactions over HTTP",
  "docs/LARGE_BOTS.md": "Large bots",
  "docs/HOSTING.md": "Hosting",
  "docs/TLS.md": "Encryption",
  "docs/PARITY.md": "What is covered",
  "docs/STABILITY.md": "Stability",
  "docs/VOICE.md": "Voice",
};

/** `#place`, unless it is a heading of the library's document that the guide on this site doesn't have. */
function placeIn(page: string, place: string): string {
  const guide = resolve(root, `content/guides/${page.split("/").at(-1)}.mdx`);
  if (!place || !existsSync(guide)) return place;
  const slugger = new GithubSlugger();
  const headings = [...readFileSync(guide, "utf8").matchAll(/^#{2,6} (.+)$/gm)].map((it) => `#${slugger.slug(it[1].replaceAll("`", ""))}`);
  return headings.includes(place) ? place : "";
}

function document(path: string, name: string, title: string, description: string) {
  const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
  const text = show(path)
    .replace(/^# .*\n+/, "")
    .replace(/\[([^\]]*)\]\((?!https?:|#)([^)#]*)(#[^)]*)?\)/g, (_, label: string, target: string, place = "") => {
      const full = resolve("/", folder, target).slice(1);
      const name = /^[\w/]+\.md$/.test(label) ? (titles[full] ?? label) : label;
      return `[${name}](${pages[full] ? pages[full] + placeIn(pages[full], place) : `${REPOSITORY}/blob/${TAG}/${full}${place}`})`;
    })
    .replaceAll("https://github.com/24-ghost-the-killer/discord.rt", REPOSITORY);
  const head = [`title: ${title}`, `description: ${description}`, `source: ${path}`].join("\n");
  writeFileSync(`${out}/${name}.md`, `---\n${head}\n---\n\n${text}`);
}

document("docs/PARITY.md", "coverage", "What is covered", "How the library compares with Discord's API and with discord.js.");
document("docs/STABILITY.md", "stability", "Stability", "What can change between versions, and how to write code that keeps compiling.");
document("docs/TLS.md", "encryption", "Encryption", "What the library's own TLS client checks, what it leaves out, and how it is tested.");
document("docs/PROOFS.md", "proofs", "What is proved", "Which parts Rattle's prover accepts, and what that does not promise.");
document("CHANGELOG.md", "changelog", "Changelog", "What changed in each version of discord.rt.");

const members = wanted.reduce((sum, it) => sum + it.members.length, 0);
console.log(`${TAG}: ${wanted.length} pages with ${members} functions and constants`);
for (const topic of topics) console.log(`  ${topic.title}: ${wanted.filter((it) => it.topic === topic.id).length}`);
