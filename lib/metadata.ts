import type { Metadata } from "next";
import type { Item } from "./api-types";
import { firstSentence, itemTitle } from "./api";
import { BASE_PATH, SITE_URL } from "./site";

export const urlOf = (path: string) => new URL(BASE_PATH + path, SITE_URL).href;

type Search = { title: string; description: string; path: string; isWhole?: boolean };

/** What search engines show of a page. Next.js makes what chats show from the same. `isWhole` leaves out the name of the library after the title. */
export function pageMetadata({ title, description, path, isWhole }: Search): Metadata {
  return {
    title: isWhole ? { absolute: title } : title,
    description,
    alternates: { canonical: urlOf(path) },
  };
}

/** Titles for search results. There, nobody sees the menu that says what "Cache" is about. */
const guideTitles: Record<string, string> = {
  introduction: "discord.rt docs: write Discord bots in Rattle",
  "first-bot": "Make your first Discord bot in Rattle",
  "existing-project": "Add a Discord library to a Rattle project",
  "claude-code": "Build a Discord bot with Claude Code",
  examples: "Example Discord bots in Rattle",
  events: "Discord events and intents in Rattle",
  messages: "Send and answer Discord messages in Rattle",
  commands: "Discord slash commands in Rattle",
  errors: "Handle Discord API errors in Rattle",
  running: "Discord bot token, log and shutdown",
  framework: "Command framework for Discord bots",
  collectors: "Collect Discord messages and clicks",
  components: "Discord Components V2 in Rattle",
  forms: "Discord modals and forms in Rattle",
  servers: "Manage Discord servers with a bot",
  cache: "Cache for Discord bots in Rattle",
  permissions: "Check Discord permissions in Rattle",
  presence: "Discord bot status and presence",
  voice: "Play sound in Discord voice channels",
  listening: "Listen in Discord voice channels",
  testing: "Test a Discord bot without Discord",
  hosting: "Host a Discord bot with Docker or systemd",
  tunnel: "Encrypt a Discord bot with stunnel",
  "large-bots": "Sharding for large Discord bots",
  http: "Discord interactions over HTTP",
  "sign-in": "Sign in with Discord, and linked roles",
  games: "Discord Social SDK: games and lobbies",
  coverage: "Discord API coverage, next to discord.js",
  stability: "What can change between versions",
  encryption: "TLS encryption for Discord bots in Rattle",
  proofs: "Proofs in a Discord library for Rattle",
  changelog: "Changelog of the Discord library for Rattle",
};

export const guideTitle = (slug: string, title: string) => guideTitles[slug] ?? `${title}, for Discord bots in Rattle`;

const areas: Record<string, string> = { discord_rt: "Discord API", discord_voice: "Discord voice", discord_mock: "Discord bot testing" };

export const itemSearchTitle = (item: Item) => `${itemTitle(item)}: ${areas[item.crate] ?? "Discord"} ${item.kind} in Rattle`;

/** The names of what is in a type: its fields or variants, or else its functions. */
function partsOf(item: Item): string[] {
  const pattern = item.kind === "enum" ? /^ {4}([A-Z]\w*)/gm : /^ {4}pub (\w+):/gm;
  const inside = [...item.code.matchAll(pattern)].map((it) => it[1]);
  return inside.length > 0 ? inside : item.members.map((it) => it.name);
}

const LONGEST = 160;

/** Many types only have a comment with Discord's name for them, so this adds what they are and what is in them. */
export function itemDescription(item: Item): string {
  const about = firstSentence(item.comment).replaceAll("`", "");
  const article = item.kind === "enum" ? "An" : "A";
  const start = `${about || `${itemTitle(item)}.`} ${article} ${item.kind} of discord.rt, a Discord bot library for Rattle`;
  if (start.length >= LONGEST) return about;
  const names: string[] = [];
  for (const name of partsOf(item)) {
    if (`${start}, with ${[...names, name].join(", ")}.`.length > LONGEST) break;
    names.push(name);
  }
  return names.length > 0 ? `${start}, with ${names.join(", ")}.` : `${start}.`;
}
