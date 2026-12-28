import Link from "next/link";
import { Article, Shell } from "@/components/docs/shell";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Shell>
      <Article>
        <h1 className="type-wide text-[clamp(2rem,1.4rem+2.6vw,3rem)]">This page doesn&apos;t exist</h1>
        <div className="prose mt-6">
          <p>It may have had another name in an older version. Press ⌘K or / to search, or go to the <Link href="/">introduction</Link> or the <Link href="/reference">API reference</Link>.</p>
        </div>
      </Article>
    </Shell>
  );
}
