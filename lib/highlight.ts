import "server-only";
import { type HighlighterGeneric, type LanguageRegistration, type ThemeRegistration, createHighlighter } from "shiki";
import { typeHref } from "./api";
import grammar from "./rattle.tmLanguage.json";
import { BASE_PATH, TAG } from "./site";

/** The colors of the logo. The site is dark only, so there is one theme. */
const theme: ThemeRegistration = {
  name: "aubergine",
  type: "dark",
  colors: { "editor.background": "#160d0e", "editor.foreground": "#f4e7e4" },
  settings: [
    { settings: { foreground: "#f4e7e4", background: "#160d0e" } },
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#a8908f" } },
    { scope: ["string", "constant.character", "punctuation.definition.string"], settings: { foreground: "#ffc857" } },
    { scope: ["constant.numeric", "constant.language", "constant.other"], settings: { foreground: "#ffb199" } },
    { scope: ["keyword", "storage", "keyword.control", "variable.language"], settings: { foreground: "#ff8278" } },
    { scope: ["keyword.operator", "punctuation"], settings: { foreground: "#cbb5b3" } },
    { scope: ["entity.name.type", "support.type", "support.class", "entity.name.namespace", "storage.type.numeric", "storage.type.string", "storage.type.boolean", "storage.type.never"], settings: { foreground: "#a5d6cf" } },
    { scope: ["entity.name.function", "support.function"], settings: { foreground: "#ffffff" } },
    { scope: ["entity.name.function.macro", "entity.name.macro", "support.macro", "support.function.macro"], settings: { foreground: "#ffb199" } },
    { scope: ["entity.other.attribute-name", "meta.attribute", "entity.name.tag", "variable.parameter"], settings: { foreground: "#e3c1bb" } },
  ],
};

let highlighter: Promise<HighlighterGeneric<string, string>> | undefined;

function getHighlighter() {
  highlighter ??= createHighlighter({
    themes: [theme],
    langs: [
      { ...(grammar as unknown as LanguageRegistration), name: "rattle" },
      "bash",
      "bat",
      "docker",
      "ini",
      "python",
    ],
  }) as Promise<HighlighterGeneric<string, string>>;
  return highlighter;
}

const languages: Record<string, string> = { sh: "bash", bash: "bash", bat: "bat", dockerfile: "docker", ini: "ini", python: "python", rattle: "rattle" };

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One letter for each color of the theme. globals.css has the colors. Plain text needs none. */
const classes: Record<string, string> = {
  "#a8908f": "c",
  "#ffc857": "s",
  "#ffb199": "n",
  "#ff8278": "k",
  "#cbb5b3": "o",
  "#a5d6cf": "t",
  "#ffffff": "f",
  "#e3c1bb": "a",
};

/** Where the names of the library's types are in a line, and the pages that they lead to. */
function linksOf(text: string, self?: string) {
  const found = new Map<number, { end: number; href: string }>();
  const comment = text.indexOf("//");
  for (const match of text.matchAll(/\b[A-Z]\w+/g)) {
    const start = match.index;
    if (comment >= 0 && start > comment) break;
    // In `Event::Message`, the second word is a variant and not the type `Message`.
    if (/[A-Z]\w*::$/.test(text.slice(0, start))) continue;
    // The same goes for the first word of `Message(Message)` in the list of an enum's variants.
    if (/^\s*$/.test(text.slice(0, start)) && /^\s*\w+(\(| \{|,$)/.test(text.slice(start)) && !text.includes("::")) continue;
    const href = match[0] === self ? undefined : typeHref(match[0]);
    if (href) found.set(start, { end: start + match[0].length, href });
  }
  return found;
}

const copy =
  '<button type="button" data-copy aria-label="Copy the code"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a2 2 0 0 1 2-2h11"/></svg></button>';

/**
 * A block of code as HTML. The reference has thousands of these, so they are text and not React elements, and words
 * of the same color share a tag. `self` is the type whose page this is, which needs no link to itself.
 */
export async function highlight(code: string, lang = "", { title, self }: { title?: string; self?: string } = {}): Promise<string> {
  const shiki = await getHighlighter();
  const known = languages[lang] ?? "text";
  // A plain version gets the right colors. It becomes the element from components/docs/release-tag.tsx afterwards.
  const isInstall = code.includes("{{NEWEST}}");
  const lines = shiki.codeToTokensBase(code.replace(/\n$/, "").replaceAll("{{NEWEST}}", TAG), { lang: known, theme: "aubergine" }).map((tokens) => {
    const links = known === "rattle" ? linksOf(tokens.map((it) => it.content).join(""), self) : new Map();
    let html = "";
    let open = "";
    let at = 0;
    for (const { content, color } of tokens) {
      const kind = classes[color?.toLowerCase() ?? ""] ?? "";
      // Spaces have no color, so they needn't end a tag.
      if (kind !== open && content.trim() !== "") {
        html += (open && "</i>") + (kind && `<i class="${kind}">`);
        open = kind;
      }
      let done = 0;
      for (const [start, { end, href }] of links) {
        if (start < at || end > at + content.length || kind === "s") continue;
        html += `${escape(content.slice(done, start - at))}<a href="${BASE_PATH}${href}">${escape(content.slice(start - at, end - at))}</a>`;
        done = end - at;
      }
      html += escape(content.slice(done));
      at += content.length;
    }
    html += open && "</i>";
    return isInstall ? html.replaceAll(TAG, `<release-tag>${TAG}</release-tag>`) : html;
  });
  const caption = title ? `<figcaption>${escape(title)}</figcaption>` : "";
  return `<figure class="code">${caption}<pre tabindex="0" data-lang="${escape(lang)}">${lines.join("\n")}</pre>${copy}</figure>`;
}
