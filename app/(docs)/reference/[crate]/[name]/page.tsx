import type { Metadata } from "next";
import { Article } from "@/components/docs/shell";
import { Toc } from "@/components/docs/toc";
import { Breadcrumbs } from "@/components/structured-data";
import type { Item, Member } from "@/lib/api-types";
import { api, isRepeated, itemHref, itemTitle, membersOf } from "@/lib/api";
import { highlight } from "@/lib/highlight";
import { commentHtml } from "@/lib/mdx";
import { itemDescription, itemSearchTitle, pageMetadata } from "@/lib/metadata";
import { REPOSITORY, TAG } from "@/lib/site";

type Props = { params: Promise<{ crate: string; name: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => api.items.map((it) => ({ crate: it.crate, name: it.slug }));

const find = async (params: Props["params"]): Promise<Item> => {
  const { crate, name } = await params;
  return api.items.find((it) => it.crate === crate && it.slug === name)!;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await find(params);
  return pageMetadata({ title: itemSearchTitle(item), description: itemDescription(item), path: itemHref(item) });
}

const sourceUrl = (source: string) => `${REPOSITORY}/blob/${TAG}/${source}`;
const groupId = (title: string) => `group-${title.toLowerCase().replaceAll(" ", "-")}`;
const kinds: Record<Item["kind"], string> = { struct: "Struct", enum: "Enum", trait: "Trait", type: "Type", module: "Module" };

const Html = ({ html, className }: { html: string; className?: string }) => <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;

async function Function({ member, item, level: Heading }: { member: Member; item: Item; level: "h2" | "h3" }) {
  // The signature and the comment are one piece of HTML, so that a page with hundreds of functions stays light.
  const html = (await highlight(member.code, "rattle", { self: item.name })) + (await commentHtml(member.comment, item.name));
  return (
    // Search engines would else describe a hundred pages with the same words.
    <section data-nosnippet={isRepeated(member) || undefined} className="skip-offscreen border-t border-line pt-7" aria-labelledby={member.name}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Heading id={member.name} className="m-0! text-[1.25rem]! font-bold!">
          <a href={`#${member.name}`} className="decoration-coral decoration-3 hover:underline!">{member.name}</a>
        </Heading>
        <a href={sourceUrl(member.source)} className="not-prose text-sm text-soft hover:underline">Source</a>
      </div>
      {member.route && <p className="type-code mb-0! mt-1.5! text-soft [overflow-wrap:anywhere]">{member.route}</p>}
      <Html html={html} className="[&>figure:first-child]:my-4!" />
    </section>
  );
}

/** Functions that only set one field, and constants, need a line and not a section. */
function Rows({ members, head }: { members: Member[]; head: [string, string] }) {
  return (
    <div className="my-6 overflow-x-auto">
      <table className="w-full max-w-none! border-collapse">
        <thead>
          <tr>
            {head.map((it) => <th key={it} className="border-b-2 border-ink py-2 pr-6 text-left font-bold">{it}</th>)}
          </tr>
        </thead>
        <tbody>
          {members.map((it) => (
            <tr key={it.name} id={it.name} className="target:bg-maize target:text-aubergine">
              <td className="type-code border-b border-line py-2 pr-6 align-top">
                {it.kind === "const" ? it.name : it.code.replace(/^pub (const )?fn /, "").replace(/\s+/g, " ").replace(/\(\s?(mut )?self,? ?/, "(").replace(/ -> \w+$/, "").replace(/, \)/, ")")}
              </td>
              <td className="border-b border-line py-2 align-top text-[0.9688rem] leading-normal">
                {it.kind === "fn" ? <code>{it.sets}</code> : it.comment.replaceAll("`", "")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function ItemPage({ params }: Props) {
  const item = await find(params);
  const constants = item.members.filter((it) => it.kind === "const");
  const setters = item.members.filter((it) => it.sets);
  const functions = membersOf({ ...item, members: item.members.filter((it) => it.kind === "fn" && !it.sets) });
  // A type whose inside is private has nothing to show there.
  const hasFields = item.code !== "" && !/^pub struct [^\n]*(\(\.\.\);|\{\n\s*\/\/ Some of it is private\.\n\})$/.test(item.code);
  const hasGroups = functions.some((it) => it.title);

  const headings = [
    ...functions.flatMap((it) => (it.title ? [{ id: groupId(it.title), text: it.title }] : it.members.map(({ name }) => ({ id: name, text: name })))),
    ...(setters.length > 0 ? [{ id: "settings", text: "Settings" }] : []),
    ...(constants.length > 0 ? [{ id: "constants", text: "Constants" }] : []),
  ].map((it) => ({ ...it, depth: 2 as const }));

  return (
    <Article aside={<Toc headings={headings} />}>
      <Breadcrumbs steps={[{ name: "API reference", path: "/reference" }, { name: itemTitle(item), path: itemHref(item) }]} />
      <h1 className="type-heading text-[clamp(1.75rem,1.3rem+2vw,2.5rem)] [overflow-wrap:anywhere]">{itemTitle(item)}</h1>
      <p className="mb-8 mt-3 flex flex-wrap items-baseline gap-x-5 text-soft">
        <span>{kinds[item.kind]}</span>
        <span className="type-code">{item.path}</span>
        <a href={sourceUrl(item.source)} className="ml-auto text-sm hover:underline">Source</a>
      </p>
      <div className="prose">
        <Html html={(await commentHtml(item.comment, item.name)) + (hasFields ? await highlight(item.code, "rattle", { self: item.name }) : "")} />

        {hasGroups && (
          <div className="not-prose my-8 rounded-lg bg-panel p-5">
            {functions.map((it) => (
              <div key={it.title} className="mb-3 gap-4 last:mb-0 sm:grid sm:grid-cols-[10rem_1fr]">
                <h2 className="text-[0.9688rem] font-bold">{it.title}</h2>
                <ul className="flex flex-wrap gap-x-4">
                  {it.members.map(({ name }) => (
                    <li key={name}><a href={`#${name}`} className="type-code text-soft hover:text-ink hover:underline">{name}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {functions.map((group) => (
          <div key={group.title ?? ""}>
            {group.title && <h2 id={groupId(group.title)}>{group.title}</h2>}
            <div className="mt-8 space-y-9">
              {group.members.map((it) => <Function key={it.name} member={it} item={item} level={group.title ? "h3" : "h2"} />)}
            </div>
          </div>
        ))}

        {setters.length > 0 && (
          <>
            <h2 id="settings">Settings</h2>
            <p>Each of these sets one field and gives the settings back, so that you can chain them.</p>
            <Rows members={setters} head={["Function", "Discord's name for the field"]} />
          </>
        )}
        {constants.length > 0 && (
          <>
            <h2 id="constants">Constants</h2>
            <Rows members={constants} head={["Name", "Note"]} />
          </>
        )}
      </div>
    </Article>
  );
}
