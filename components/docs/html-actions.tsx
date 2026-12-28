"use client";

import { useRouter } from "next/navigation";
import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { BASE_PATH } from "@/lib/site";

/** The address of a link to another page of this site, if `target` is in one. */
function pageOf(target: EventTarget): string | undefined {
  const link = target instanceof Element ? target.closest("a") : null;
  const href = link?.getAttribute("href");
  if (!href?.startsWith(`${BASE_PATH}/`) || link?.target) return undefined;
  return href.slice(BASE_PATH.length);
}

async function copy(button: HTMLElement) {
  const code = button.parentElement!.querySelector("pre")!;
  const text = code.textContent ?? "";
  try {
    // The remarks beside a command would do no harm, but nobody wants them in their shell.
    await navigator.clipboard.writeText(code.dataset.lang === "sh" ? text.replace(/ {2,}#.*$/gm, "") : text);
    button.dataset.copy = "done";
    button.setAttribute("aria-label", "Copied");
    setTimeout(() => {
      button.dataset.copy = "";
      button.setAttribute("aria-label", "Copy the code");
    }, 1500);
  } catch {
    getSelection()?.selectAllChildren(code);
  }
}

/** Makes the links and buttons work that are plain HTML. One listener does it for thousands of them. */
export function HtmlActions({ children }: { children: ReactNode }) {
  const router = useRouter();
  const click = (event: MouseEvent) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-copy]") : null;
    if (button) return void copy(button);
    // `Link` has handled its own clicks already, and new tabs are the browser's business.
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const page = pageOf(event.target);
    if (page) {
      event.preventDefault();
      router.push(page);
    }
  };
  const point = (event: PointerEvent) => {
    const page = pageOf(event.target);
    if (page) router.prefetch(page.split("#")[0]);
  };
  return (
    <div className="contents" onClick={click} onPointerOver={point}>
      {children}
    </div>
  );
}
