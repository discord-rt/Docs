import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { TAG } from "./site";

export type Guide = { slug: string; title: string; description: string; source?: string; body: string; format: "md" | "mdx" };

export function readGuide(slug: string): Guide {
  const written = join(process.cwd(), "content/guides", `${slug}.mdx`);
  const isWritten = existsSync(written);
  const path = isWritten ? written : join(process.cwd(), "content/generated", `${slug}.md`);
  const { data, content } = matter(readFileSync(path, "utf8"));
  return {
    slug,
    title: data.title,
    description: data.description,
    source: data.source,
    // lib/highlight.ts replaces {{NEWEST}}, which is for commands.
    body: content.replaceAll("{{TAG}}", TAG),
    format: isWritten ? "mdx" : "md",
  };
}
