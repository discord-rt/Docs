import { Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Callout({ kind = "note", children }: { kind?: "note" | "warning"; children: ReactNode }) {
  const Icon = kind === "warning" ? TriangleAlert : Info;
  return (
    <aside
      className={cn(
        "my-6 flex max-w-[42rem] gap-3.5 rounded-lg px-5 py-4 text-[1rem] leading-relaxed",
        kind === "warning" ? "bg-maize text-aubergine [&_a]:text-aubergine! [&_code]:bg-aubergine/10!" : "bg-panel",
      )}
    >
      <Icon className={cn("mt-[0.2rem] size-5 shrink-0", kind === "note" && "text-accent")} aria-label={kind === "warning" ? "Warning" : "Note"} />
      <div className="min-w-0 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0 [&>p]:my-2">{children}</div>
    </aside>
  );
}
