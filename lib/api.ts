import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Api, Item, Member } from "./api-types";

export const api: Api = JSON.parse(readFileSync(join(process.cwd(), "content/generated/api.json"), "utf8"));

export const itemHref = (item: Item) => `/reference/${item.crate}/${item.slug}`;
export const itemTitle = (item: Item) =>
  item.kind !== "module" ? item.name : item.path.includes("::") ? item.path : `Functions of ${item.name}`;

const byName = new Map(api.items.map((it) => [it.name, it]));

/** The page of a type, for its name in a piece of code. */
export function typeHref(name: string): string | undefined {
  const item = byName.get(name);
  return item && item.kind !== "module" ? itemHref(item) : undefined;
}

const memberHref = (type: string, name: string) => {
  const item = byName.get(type);
  return item?.members.some((it) => it.name === name) ? `${itemHref(item)}#${name}` : undefined;
};

/** What the documents call a value of each type. */
const receivers: Record<string, string[]> = {
  client: ["Client"],
  rest: ["Rest"],
  "context.rest": ["Rest"],
  "context.cache": ["Cache"],
  cache: ["Cache"],
  context: ["Context"],
  call: ["Call", "VoiceCall"],
  voice: ["Voice"],
  interaction: ["Interaction"],
  framework: ["Framework"],
};

/** The page for a name in running text, such as `Client`, `Rest::reply` or `context.permissions(..)`. */
export function referenceHref(text: string): string | undefined {
  const name = text.replace(/\(.*$/s, "").replace(/^\./, "");
  if (/^[A-Z]\w*$/.test(name)) return typeHref(name);
  const path = name.match(/^(\w+)::(\w+)$/);
  if (path) return memberHref(path[1], path[2]) ?? (/^[A-Z]/.test(path[1]) ? typeHref(path[1]) : undefined);
  const call = name.match(/^([a-z.]+)\.(\w+)$/);
  if (!call) return undefined;
  const found = (receivers[call[1]] ?? []).map((it) => memberHref(it, call[2])).filter((it) => it !== undefined);
  return found.length === 1 ? found[0] : undefined;
}

// ---- Groups of functions, for types that have very many

const areas: [RegExp, string][] = [
  [/^\/(lobbies|partner-sdk)/, "Lobbies and players"],
  [/^\/applications.*(emojis)/, "Emojis and stickers"],
  [/^\/applications.*(entitlements|skus)|^\/skus/, "Purchases"],
  [/^\/applications.*commands/, "Commands"],
  [/^\/(applications|oauth2)/, "The application"],
  [/auto-moderation/, "AutoMod"],
  [/scheduled-events/, "Planned events"],
  [/emojis|sticker/, "Emojis and stickers"],
  [/soundboard/, "Sounds"],
  [/webhooks/, "Webhooks"],
  [/invites/, "Invites"],
  [/threads|thread-members/, "Threads"],
  [/roles|role-/, "Roles"],
  [/\/(members|bans|bulk-ban|prune|voice-states)/, "Members"],
  [/stage-instances/, "Stages"],
  [/polls|messages|pins|typing/, "Messages"],
  [/^\/channels|\/channels/, "Channels"],
  [/^\/users/, "Users"],
  [/^\/(guilds|voice)/, "Servers"],
];
const files: Record<string, string> = {
  rest: "Any endpoint",
  linked_account: "Users",
  channels: "Channels",
  commands: "Commands",
  compare: "Commands",
  games: "Lobbies and players",
  guilds: "Servers",
  interactions: "Interactions",
  invites: "Invites",
  members: "Members",
  messages: "Messages",
  pages: "Long lists",
  reactions: "Reactions",
  stickers: "Emojis and stickers",
  users: "Users",
  webhooks: "Webhooks",
};
const order = [
  "Any endpoint", "Messages", "Reactions", "Interactions", "Commands", "Channels", "Threads", "Servers", "Members",
  "Roles", "Long lists", "Users", "Webhooks", "Invites", "Emojis and stickers", "Sounds", "Planned events", "Stages",
  "AutoMod", "Purchases", "Lobbies and players", "The application", "More",
];

export type MemberGroup = { title?: string; members: Member[] };

export function membersOf(item: Item): MemberGroup[] {
  if (item.name !== "Rest") return [{ members: item.members }];
  const groups = new Map<string, Member[]>();
  for (const member of item.members) {
    const path = member.route?.split(" ")[1];
    const title = files[member.file] ?? (path && areas.find(([it]) => it.test(path))?.[1]) ?? "More";
    groups.set(title, [...(groups.get(title) ?? []), member]);
  }
  return [...groups]
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    .map(([title, members]) => ({ title, members }));
}

const uses = new Map<string, number>();
for (const { comment } of api.items.flatMap((it) => it.members)) uses.set(comment.split("\n")[0], (uses.get(comment.split("\n")[0]) ?? 0) + 1);
/** Whether many types have a function with these same words, such as `from_json`. */
export const isRepeated = ({ comment }: Member) => comment !== "" && uses.get(comment.split("\n")[0])! > 20;

/** The first sentence of a comment, without its formatting. */
export function firstSentence(comment: string): string {
  const paragraph = comment.split("\n\n")[0].replaceAll("\n", " ");
  const end = paragraph.search(/\.(\s|$)/);
  return (end < 0 ? paragraph : paragraph.slice(0, end + 1)).trim();
}
