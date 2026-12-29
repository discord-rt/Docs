import type { Metadata } from "next";
import { Article } from "@/components/docs/shell";
import { Toc } from "@/components/docs/toc";
import { Breadcrumbs } from "@/components/structured-data";
import { api, firstSentence, itemHref, itemTitle } from "@/lib/api";
import { commentHtml } from "@/lib/mdx";
import { pageMetadata } from "@/lib/metadata";
import { BASE_PATH, TAG } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "API reference: Discord bots in Rattle",
  description: "Every public type and function of discord.rt, a Discord bot library for Rattle: the client, messages, slash commands, voice and tests.",
  path: "/reference",
});

/** Their comments only say what Discord calls them, so the names are enough. */
const namesOnly = new Set(["models", "requests", "enums"]);

export default async function ReferencePage() {
  const about = new Map(await Promise.all(api.items.map(async (it) => [it, await commentHtml(firstSentence(it.comment), it.name)] as const)));
  return (
    <Article aside={<Toc headings={api.topics.map((it) => ({ id: it.id, text: it.title, depth: 2 }))} />}>
      <Breadcrumbs steps={[{ name: "API reference", path: "/reference" }]} />
      <h1 className="type-wide text-[clamp(2rem,1.4rem+2.6vw,3rem)]">API reference</h1>
      <p className="mb-12 mt-4 max-w-[42rem] text-xl leading-normal text-soft">
        Every public type and function, made from the comments in the code of {TAG}. A bot finds nearly all of it directly in <code className="type-code text-[0.85em]!">discord_rt</code>.
      </p>
      {api.topics.map((topic) => {
        const items = api.items.filter((it) => it.topic === topic.id);
        return (
          <section key={topic.id} className="mb-14" aria-labelledby={topic.id}>
            <h2 id={topic.id} className="type-heading text-[1.625rem]">{topic.title}</h2>
            <p className="mb-4 mt-1.5 text-soft">{topic.about}</p>
            {namesOnly.has(topic.id) ? (
              <ul className="gap-x-6 border-t-2 border-ink pt-3 sm:columns-2 md:columns-3">
                {items.map((it) => (
                  <li key={it.slug} className="break-inside-avoid py-0.5">
                    <a href={BASE_PATH + itemHref(it)} className="type-code break-words text-accent hover:underline">{it.name}</a>
                  </li>
                ))}
              </ul>
            ) : (
              <dl className="border-t-2 border-ink">
                {items.map((it) => (
                  <div key={it.crate + it.slug} className="gap-6 border-b border-line py-2.5 sm:grid sm:grid-cols-[15rem_1fr]">
                    <dt className="min-w-0">
                      <a href={BASE_PATH + itemHref(it)} className="type-code break-words font-semibold text-accent hover:underline">{itemTitle(it)}</a>
                    </dt>
                    <dd className="prose text-[0.9688rem] leading-normal [&_p]:m-0" dangerouslySetInnerHTML={{ __html: about.get(it) ?? "" }} />
                  </div>
                ))}
              </dl>
            )}
          </section>
        );
      })}
    </Article>
  );
}
