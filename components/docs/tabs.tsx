"use client";

import { Tabs as Radix } from "radix-ui";
import { Children, type ReactElement, type ReactNode } from "react";

export function Tabs({ children }: { children: ReactNode }) {
  const tabs = Children.toArray(children).filter((it): it is ReactElement<{ title: string }> => typeof it === "object" && "props" in it);
  return (
    <Radix.Root defaultValue={tabs[0].props.title} className="my-6">
      <Radix.List className="not-prose flex gap-6 overflow-x-auto border-b border-line">
        {tabs.map((it) => (
          <Radix.Trigger
            key={it.props.title}
            value={it.props.title}
            className="-mb-px whitespace-nowrap border-b-3 border-transparent pb-2 font-semibold text-soft hover:text-ink data-[state=active]:border-coral data-[state=active]:text-ink"
          >
            {it.props.title}
          </Radix.Trigger>
        ))}
      </Radix.List>
      {children}
    </Radix.Root>
  );
}

export function Tab({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Radix.Content value={title} className="pt-1">
      {children}
    </Radix.Content>
  );
}
