import "server-only";
import { evaluate } from "@mdx-js/mdx";
import type { Element, Root, RootContent } from "hast";
import { toHtml } from "hast-util-to-html";
import type { ReactElement } from "react";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { components } from "@/components/docs/mdx-components";
import { referenceHref } from "./api";
import { highlight } from "./highlight";
import { BASE_PATH } from "./site";

export type Heading = { id: string; text: string; depth: 2 | 3 };

const textOf = (node: RootContent | Root): string =>
  node.type === "text" ? node.value : "children" in node ? node.children.map((it) => textOf(it as RootContent)).join("") : "";

type Options = { self?: string; headings?: Heading[]; isHtml?: boolean };

/** Colors the code, links the names of the library, and notes the headings. */
function rehypeDocs({ self, headings, isHtml }: Options) {
  return async (tree: Root) => {
    const work: Promise<void>[] = [];
    const visit = (node: Root | Element, isLinked: boolean) => {
      node.children.forEach((child, at) => {
        if (!("children" in child)) return;
        const element = child as Element;
        if (element.tagName === "pre") {
          const code = element.children[0] as Element;
          const lang = String((code.properties.className as string[] | undefined)?.[0] ?? "").replace("language-", "");
          const title = String((code.data as { meta?: string } | undefined)?.meta ?? "").match(/title="([^"]*)"/)?.[1];
          work.push(
            highlight(textOf(element), lang, { title, self }).then((html) => {
              // React gets the finished HTML as one property, see `Code` in the components.
              node.children[at] = isHtml
                ? ({ type: "raw", value: html } as unknown as Element)
                : { type: "element", tagName: "pre", properties: { "data-html": html }, children: [] };
            }),
          );
          return;
        }
        if (element.tagName === "code" && !isLinked) {
          const text = textOf(element);
          const href = text === self ? undefined : referenceHref(text);
          if (href) node.children[at] = { type: "element", tagName: "a", properties: { href: isHtml ? BASE_PATH + href : href }, children: [element] };
          return;
        }
        if (headings && (element.tagName === "h2" || element.tagName === "h3")) {
          headings.push({ id: String(element.properties.id), text: textOf(element), depth: element.tagName === "h2" ? 2 : 3 });
        }
        visit(element, isLinked || /^(a|h[1-6])$/.test(element.tagName));
      });
    };
    visit(tree, false);
    await Promise.all(work);
  };
}

export async function renderPage(source: string, format: "md" | "mdx"): Promise<{ content: ReactElement; headings: Heading[] }> {
  const headings: Heading[] = [];
  const { default: Content } = await evaluate(source, {
    ...runtime,
    format,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypeDocs, { headings }]],
  });
  return { content: <Content components={components} />, headings };
}

// `next dev` renders a page again for each visit, and a comment never changes in between.
const done = new Map<string, Promise<string>>();

/** A comment of the library's code, as HTML. It is Markdown without components, so it needs no compiler. */
export function commentHtml(source: string, self?: string): Promise<string> {
  const key = `${self}\n${source}`;
  let html = done.get(key);
  if (!html) {
    const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeDocs, { self, isHtml: true });
    html = processor.run(processor.parse(source)).then((tree) => toHtml(tree, { allowDangerousHtml: true }));
    done.set(key, html);
  }
  return html;
}
