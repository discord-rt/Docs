import "server-only";
import { api, firstSentence, itemHref, itemTitle } from "./api";
import { readGuide } from "./content";
import { hrefOf, pages } from "./navigation";
import GithubSlugger from "github-slugger";

export type SearchEntry = { id: number; kind: "guide" | "api"; title: string; page: string; text: string; href: string };

const plain = (text: string) =>
  text
    .replace(/^```[\s\S]*?^```/gm, " ")
    .replace(/<\/?[A-Z][^>]*>/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\|?[\s|:-]+\|$/gm, " ")
    .replace(/[`*|]|^#+ /gm, " ")
    .replace(/\s+/g, " ")
    .trim();

export function searchEntries(): SearchEntry[] {
  const entries: Omit<SearchEntry, "id">[] = [];
  for (const { slug } of pages) {
    const guide = readGuide(slug);
    const slugger = new GithubSlugger();
    // Lines that start with # in a piece of code are no headings.
    const body = guide.body.replace(/^```[\s\S]*?^```/gm, "");
    const [start, ...sections] = body.split(/^(?=#{2,3} )/m);
    entries.push({ kind: "guide", title: guide.title, page: guide.title, text: plain(`${guide.description} ${start}`).slice(0, 600), href: hrefOf(slug) });
    for (const section of sections) {
      const [heading, ...rest] = section.split("\n");
      const title = plain(heading);
      entries.push({ kind: "guide", title, page: guide.title, text: plain(rest.join("\n")).slice(0, 600), href: `${hrefOf(slug)}#${slugger.slug(title)}` });
    }
  }
  for (const item of api.items) {
    entries.push({ kind: "api", title: itemTitle(item), page: "", text: plain(firstSentence(item.comment)), href: itemHref(item) });
    for (const member of item.members) {
      // The reference has hundreds of functions that only set a field with the same name.
      if (member.sets) continue;
      const owner = item.kind === "module" ? item.path : item.name;
      entries.push({ kind: "api", title: `${owner}::${member.name}`, page: "", text: plain(firstSentence(member.comment)), href: `${itemHref(item)}#${member.name}` });
    }
  }
  return entries.map((it, id) => ({ id, ...it }));
}
