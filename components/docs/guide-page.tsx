import { readGuide } from "@/lib/content";
import { renderPage } from "@/lib/mdx";
import { hrefOf, pages } from "@/lib/navigation";
import { REPOSITORY, TAG } from "@/lib/site";
import { HoverLink } from "../hover-link";
import { Article } from "./shell";
import { Toc } from "./toc";

export async function GuidePage({ slug }: { slug: string }) {
  const guide = readGuide(slug);
  const { content, headings } = await renderPage(guide.body, guide.format);
  const at = pages.findIndex((it) => it.slug === slug);
  const [before, after] = [pages[at - 1], pages[at + 1]];

  return (
    <Article aside={<Toc headings={slug === "changelog" ? headings.filter((it) => it.depth === 2) : headings} />}>
      <h1 className="type-wide text-[clamp(2rem,1.4rem+2.6vw,3rem)]">{guide.title}</h1>
      <p className="mb-9 mt-4 max-w-[42rem] text-xl leading-normal text-soft">{guide.description}</p>
      <div className="prose">{content}</div>
      <footer className="mt-16 max-w-[42rem] border-t border-line pt-6">
        <nav aria-label="Next pages" className="flex justify-between gap-6">
          {before ? (
            <HoverLink href={hrefOf(before.slug)} className="group">
              <span className="block text-sm text-soft">Before</span>
              <span className="font-bold group-hover:underline">{before.title}</span>
            </HoverLink>
          ) : <span />}
          {after && (
            <HoverLink href={hrefOf(after.slug)} className="group text-right">
              <span className="block text-sm text-soft">Next</span>
              <span className="font-bold group-hover:underline">{after.title}</span>
            </HoverLink>
          )}
        </nav>
        {guide.source && (
          <p className="mt-8 text-sm text-soft">
            This page is <a className="underline" href={`${REPOSITORY}/blob/${TAG}/${guide.source}`}>{guide.source}</a> from the library&apos;s repository, as of {TAG}.
          </p>
        )}
      </footer>
    </Article>
  );
}
