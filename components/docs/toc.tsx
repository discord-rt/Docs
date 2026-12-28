"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Entry = { id: string; text: string; depth: 2 | 3 };

/** A rattlesnake's rattle gets a segment more as it grows. This one gets one for each section you have reached. */
export function Toc({ headings }: { headings: Entry[] }) {
  const [reached, setReached] = useState(-1);

  useEffect(() => {
    const elements = headings.map((it) => document.getElementById(it.id));
    let frame = 0;
    const look = () => {
      frame = 0;
      const isAtEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const last = elements.findLastIndex((it) => it && it.getBoundingClientRect().top < 140);
      setReached(isAtEnd && scrollY > 0 ? elements.length - 1 : last);
    };
    const later = () => (frame ||= requestAnimationFrame(look));
    look();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
    };
  }, [headings]);

  if (headings.length < 2) return null;
  return (
    <nav aria-labelledby="toc-title">
      <h2 id="toc-title" className="mb-2.5 text-[0.9375rem] font-bold">On this page</h2>
      <ol className="relative">
        {headings.map((it, at) => {
          // Each segment is a bit smaller than the one above it, and turned a bit more, as in the logo.
          const share = headings.length > 1 ? at / (headings.length - 1) : 0;
          return (
            <li key={it.id} className="flex gap-3">
              <span aria-hidden="true" className="flex h-7 w-9 shrink-0 justify-center py-[1.5px]">
                <span
                  className={cn("w-full rounded-[0.7rem]", at <= reached ? "segment-on bg-maize" : "bg-(--segment)")}
                  style={{ width: `${100 - share * 45}%`, rotate: `${-share * 14}deg` }}
                />
              </span>
              <a
                href={`#${it.id}`}
                aria-current={at === reached ? "location" : undefined}
                className={cn(
                  "block min-w-0 py-[0.2rem] text-[0.9063rem] leading-snug [overflow-wrap:anywhere] hover:text-ink",
                  it.depth === 3 && "pl-3",
                  at === reached ? "font-semibold text-ink" : "text-soft",
                )}
              >
                {it.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
