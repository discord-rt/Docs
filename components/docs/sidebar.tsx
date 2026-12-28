"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { Collapsible } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import reference from "@/content/generated/reference-nav.json";
import { groups, hrefOf } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { HoverLink } from "../hover-link";
import { IconButton } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "../ui/dialog";

type NavGroup = { title: string; links: { href: string; title: string }[] };

const guides: NavGroup[] = groups.map((group) => ({
  title: group.title,
  links: group.pages.map((it) => ({ href: hrefOf(it.slug), title: it.title })),
}));

function Links({ group, path, isCode }: { group: NavGroup; path: string; isCode?: boolean }) {
  const current = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest" });
  }, [path]);
  return (
    <ul className={cn("space-y-px", isCode && "mb-4 mt-1")}>
      {group.links.map((it) => {
        const isCurrent = path === it.href;
        return (
          <li key={it.href}>
            <HoverLink
              ref={isCurrent ? current : undefined}
              href={it.href}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "block rounded-md px-3 py-1.5",
                isCode ? "type-code truncate leading-normal!" : "text-[0.9688rem] leading-snug",
                isCurrent ? "bg-coral font-semibold text-aubergine" : "text-soft hover:bg-panel hover:text-ink",
              )}
            >
              {it.title}
            </HoverLink>
          </li>
        );
      })}
    </ul>
  );
}

/** The reference has hundreds of pages, so its groups are closed at first, and only the open ones are in the page. */
function ReferenceGroup({ group, path }: { group: NavGroup; path: string }) {
  const hasCurrent = group.links.some((it) => it.href === path);
  const [isOpen, setIsOpen] = useState(hasCurrent);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    if (hasCurrent) setIsOpen(true);
  }
  return (
    <Collapsible.Root open={isOpen} onOpenChange={setIsOpen}>
      <Collapsible.Trigger className="group flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-[0.9688rem] font-semibold hover:bg-panel">
        {group.title}
        <ChevronDown aria-hidden="true" className="ml-auto size-4 shrink-0 text-soft transition-transform group-data-[state=closed]:-rotate-90" />
      </Collapsible.Trigger>
      <Collapsible.Content>
        <Links group={group} path={path} isCode />
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

export function NavList() {
  const path = usePathname();
  if (path.startsWith("/reference")) {
    return (
      <div className="space-y-0.5">
        {reference.map((group) => <ReferenceGroup key={group.title} group={group} path={path} />)}
      </div>
    );
  }
  return (
    <div className="space-y-7">
      {guides.map((group) => (
        <section key={group.title}>
          <h2 className="mb-1.5 px-3 text-[0.9688rem] font-bold">{group.title}</h2>
          <Links group={group} path={path} />
        </section>
      ))}
    </div>
  );
}

export function MobileMenu() {
  const path = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    setIsOpen(false);
  }, [path]);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <IconButton className="-ml-2 lg:hidden" aria-label="Open the menu">
          <Menu className="size-5" />
        </IconButton>
      </DialogTrigger>
      <DialogContent className="inset-y-0 left-0 w-[min(20rem,88vw)] overflow-y-auto overscroll-contain p-4 pb-12">
        <div className="mb-4 flex items-center justify-between pl-3">
          <DialogTitle className="type-heading text-lg">All pages</DialogTitle>
          <DialogClose asChild>
            <IconButton aria-label="Close the menu">
              <X className="size-5" />
            </IconButton>
          </DialogClose>
        </div>
        <ul className="mb-6 space-y-px border-b border-line pb-4 text-[0.9688rem] sm:hidden">
          {[["/", "Guides"], ["/reference", "API reference"]].map(([href, title]) => (
            <li key={href}>
              <HoverLink href={href} className="block rounded-md px-3 py-1.5 font-bold hover:bg-panel">{title}</HoverLink>
            </li>
          ))}
        </ul>
        <NavList />
      </DialogContent>
    </Dialog>
  );
}
