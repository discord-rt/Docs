import type { ReactNode } from "react";
import { SiteHeader } from "../site-header";
import { HtmlActions } from "./html-actions";
import { ReleaseTags } from "./release-tag";
import { NavList } from "./sidebar";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="mx-auto flex max-w-[90rem] px-4 sm:px-6 lg:px-8">
        <nav aria-label="Pages" className="sticky top-16 -ml-3 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto overscroll-contain py-8 pr-3 lg:block">
          <NavList />
        </nav>
        <HtmlActions>{children}</HtmlActions>
        <ReleaseTags />
      </div>
    </>
  );
}

/** The text of a page, with the list of its sections beside it. */
export function Article({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <>
      <main id="content" className="min-w-0 flex-1 py-10 lg:pl-14 lg:pt-12">
        <div className="max-w-[48rem]">{children}</div>
      </main>
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 overflow-y-auto py-12 pl-6 xl:block">{aside}</aside>
    </>
  );
}
