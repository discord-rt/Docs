"use client";

import { Command } from "cmdk";
import { Search as Glass } from "lucide-react";
import type MiniSearch from "minisearch";
import type { SearchResult } from "minisearch";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/site";
import type { SearchEntry } from "@/lib/search";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";

type Found = SearchResult & SearchEntry;

async function load(): Promise<MiniSearch<SearchEntry>> {
  const [{ default: Index }, answer] = await Promise.all([import("minisearch"), fetch(`${BASE_PATH}/search.json`)]);
  if (!answer.ok) throw new Error(`search.json: ${answer.status}`);
  const index = new Index<SearchEntry>({
    fields: ["title", "page", "text"],
    storeFields: ["title", "page", "text", "href", "kind"],
    // `create_channel` is found by "channel", and `CommandOption` by "option".
    tokenize: (text) => text.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).concat(text.match(/\w*[_A-Z]\w*/g) ?? []).filter(Boolean),
    searchOptions: {
      boost: { title: 4, page: 1.5 },
      prefix: true,
      fuzzy: (term) => (term.length > 4 ? 0.2 : false),
      combineWith: "AND",
      // A guide explains more than the page of a function does.
      boostDocument: (_id, _term, stored) => (stored?.kind === "guide" ? 1.6 : 1),
    },
  });
  index.addAll(await answer.json());
  return index;
}

export function Search() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<MiniSearch<SearchEntry>>();
  const [hasFailed, setHasFailed] = useState(false);
  const [selected, setSelected] = useState("");
  const isLoading = useRef(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName);
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !isTyping)) {
        event.preventDefault();
        setIsOpen(true);
      }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  useEffect(() => {
    if (!isOpen || index || isLoading.current) return;
    isLoading.current = true;
    setHasFailed(false);
    load()
      .then((it) => setIndex(it))
      .catch(() => setHasFailed(true))
      .finally(() => (isLoading.current = false));
  }, [isOpen, index]);

  const found = useMemo(() => (index && query.trim() ? (index.search(query) as Found[]) : []), [index, query]);
  const groups = [
    { title: "Guides", all: found.filter((it) => it.kind === "guide").slice(0, 6) },
    { title: "API", all: found.filter((it) => it.kind === "api").slice(0, 10) },
  ].filter((it) => it.all.length > 0);
  // The better match goes first.
  groups.sort((a, b) => b.all[0].score - a.all[0].score);

  // Each new search starts at its best match, and not where the one before was.
  const first = groups[0]?.all[0].id;
  useEffect(() => {
    setSelected(first === undefined ? "" : String(first));
    list.current?.scrollTo({ top: 0 });
  }, [query, first]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        className="flex h-10 shrink-0 items-center gap-2.5 rounded-md bg-panel text-[0.9375rem] text-soft hover:text-ink max-md:w-10 max-md:justify-center md:w-56 md:px-3"
      >
        <Glass className="size-[1.125rem]" aria-hidden="true" />
        <span className="max-md:sr-only">Search</span>
        <kbd className="ml-auto font-sans text-sm opacity-80 max-md:hidden">⌘K</kbd>
      </DialogTrigger>
      <DialogContent className="inset-x-3 top-3 mx-auto max-h-[min(38rem,calc(100dvh-1.5rem))] max-w-2xl overflow-hidden rounded-xl sm:top-[12vh] sm:max-h-[70vh]">
        <DialogTitle className="sr-only">Search the docs</DialogTitle>
        <Command shouldFilter={false} loop value={selected} onValueChange={setSelected} className="flex max-h-[inherit] flex-col">
          <div className="flex items-center gap-3 border-b-2 border-coral px-5">
            <Glass className="size-5 shrink-0 text-soft" aria-hidden="true" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="A type, a function or a topic"
              className="h-14 w-full bg-transparent text-lg outline-none placeholder:text-soft"
            />
          </div>
          <Command.List ref={list} className="overflow-y-auto overscroll-contain p-2 [&:empty]:hidden">
            {hasFailed && <p className="px-3 py-6 text-soft">The search index didn&apos;t load. Close this and open it again.</p>}
            {index && query.trim() && found.length === 0 && (
              <p className="px-3 py-6 text-soft">Nothing here is called “{query.trim()}”. Try a shorter word, such as “role” or “button”.</p>
            )}
            {groups.map((group) => (
              <Command.Group
                key={group.title}
                heading={group.title}
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-soft"
              >
                {group.all.map((it) => (
                  <Command.Item
                    key={it.id}
                    value={String(it.id)}
                    onSelect={() => {
                      setIsOpen(false);
                      router.push(it.href);
                    }}
                    className="cursor-pointer rounded-md px-3 py-2 data-[selected=true]:bg-panel"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className={it.kind === "api" ? "type-code font-semibold" : "font-semibold"}>{it.title}</span>
                      {it.kind === "guide" && it.page !== it.title && <span className="text-sm text-soft">in {it.page}</span>}
                    </span>
                    {it.text && <span className="line-clamp-1 text-sm text-soft">{it.text}</span>}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
