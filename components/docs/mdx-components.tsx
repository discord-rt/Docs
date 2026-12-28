import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { HoverLink } from "../hover-link";
import { Callout } from "./callout";
import { Chat, Message, Pressable } from "./chat";
import { Files } from "./files";
import { Step, Steps } from "./steps";
import { Tab, Tabs } from "./tabs";
import { WelcomeCard } from "./welcome-card";

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  return href.startsWith("/") ? <HoverLink href={href} {...props} /> : <a href={href} {...props} />;
}

/** The code comes as finished HTML from lib/highlight.ts. */
function Code({ "data-html": html = "" }: ComponentProps<"pre"> & { "data-html"?: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

const heading = (Tag: "h2" | "h3") =>
  function Heading({ id, children, ...props }: ComponentProps<"h2">) {
    return (
      <Tag id={id} {...props}>
        <a href={`#${id}`} className="decoration-coral decoration-3 hover:underline!">
          {children}
        </a>
      </Tag>
    );
  };

export const components: MDXComponents = {
  a: Anchor,
  h2: heading("h2"),
  h3: heading("h3"),
  pre: Code,
  table: ({ className, ...props }: ComponentProps<"table">) => (
    <div className="my-6 max-w-[48rem] overflow-x-auto">
      <table className={cn("w-full max-w-none! border-collapse text-[0.9688rem] leading-normal", className)} {...props} />
    </div>
  ),
  th: (props) => <th className="border-b-2 border-ink py-2 pr-6 text-left align-bottom font-bold last:pr-0 empty:hidden" {...props} />,
  td: (props) => <td className="border-b border-line py-2.5 pr-6 align-top last:pr-0 max-sm:pr-4 max-sm:[&_code]:[overflow-wrap:anywhere]" {...props} />,
  Callout,
  Chat,
  Files,
  Message,
  Pressable,
  Step,
  Steps,
  Tab,
  Tabs,
  WelcomeCard,
};
