import { EyeOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Mark } from "../logo";

/** What people see in Discord while the code beside it runs. It is only a drawing. */
export function Chat({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("not-prose my-6 max-w-[42rem] space-y-5 rounded-lg border border-line p-5 text-[1rem] leading-snug", className)}>{children}</div>;
}

type MessageProps = {
  /** Who writes. Without a name, it is the bot. */
  from?: string;
  /** The command that the bot answers. */
  to?: string;
  isHidden?: boolean;
  children: ReactNode;
  className?: string;
};

export function Message({ from, to, isHidden, children, className }: MessageProps) {
  return (
    <div className={cn("flex gap-3", className)}>
      {from ? (
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-maize text-lg font-bold text-aubergine">
          {from[0].toUpperCase()}
        </span>
      ) : (
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-code text-coral ring-1 ring-shell/20">
          <Mark className="w-5.5" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="mb-1 flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold">{from ?? "my_bot"}</span>
          {to && <span className="text-sm text-soft">answers {to}</span>}
        </p>
        <div className="[&>p]:my-0">{children}</div>
        {isHidden && (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-soft">
            <EyeOff className="size-3.5" aria-hidden="true" /> Only the person who used the command sees this
          </p>
        )}
      </div>
    </div>
  );
}

export function Pressable({ children, look = "plain" }: { children: ReactNode; look?: "plain" | "success" }) {
  return (
    <span className={cn("inline-flex h-9 items-center rounded-md px-4 text-[0.9375rem] font-semibold", look === "success" ? "bg-[#1f7a45] text-white" : "bg-line text-ink")}>
      {children}
    </span>
  );
}
